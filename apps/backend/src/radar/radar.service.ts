import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import Redis from 'ioredis';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { UpdateLocationDto, NearbyQueryDto } from './dto';
import {
  NearbyUser,
  MatchScoreDetails,
} from './interfaces/nearby-user.interface';

/**
 * Radar 服务 - 精神雷达核心业务逻辑
 * Radar Service - Core business logic for Spirit Radar
 *
 * 基于性能架构方案：Redis Geo + PostgreSQL 双擎
 * Based on performance architecture: Redis Geo + PostgreSQL dual engine
 */
@Injectable()
export class RadarService {
  private readonly logger: ReturnType<LogFactory['createChild']>;
  private readonly redis: Redis;
  private readonly REDIS_KEY_PREFIX = 'spirit:radar:users';
  private readonly LOCATION_TTL = 30 * 60; // 30分钟 TTL (30 minutes TTL)

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
  ) {
    // 创建带上下文的子日志记录器 (Create child logger with context)
    this.logger = this.logFactory.createChild('RadarService');

    // 获取Redis客户端用于Geo操作 (Get Redis client for Geo operations)
    this.redis = this.cacheFactory.getClient();

    this.logger.log('Radar Service initialized with CacheFactory and Redis Geo');
  }

  /**
   * 上报用户位置
   * Update user location
   *
   * 双写策略：Redis Geo (热数据) + PostgreSQL (冷数据)
   * Dual-write strategy: Redis Geo (hot data) + PostgreSQL (cold data)
   */
  async updateLocation(userId: string, dto: UpdateLocationDto): Promise<void> {
    const { lat, lng, city } = dto;
    const startTime = Date.now(); // 记录开始时间 (Record start time)

    try {
      // 1. 写入 Redis Geo (Write to Redis Geo)
      await this.redis.geoadd(
        this.REDIS_KEY_PREFIX,
        lng, // Redis Geo 参数顺序：经度在前 (longitude first)
        lat,
        `user:${userId}`,
      );

      // 设置 TTL（30分钟后自动过期）(Set TTL - auto expire after 30 minutes)
      await this.redis.expire(this.REDIS_KEY_PREFIX, this.LOCATION_TTL);

      // 2. 更新数据库（异步，不阻塞返回）(Update database - async, non-blocking)
      this.prisma.user
        .update({
          where: { id: userId },
          data: {
            lastLat: lat,
            lastLng: lng,
            lastLocatedAt: new Date(),
            city: city || undefined,
          },
        })
        .catch((error) => {
          this.logger.error(
            `Failed to update location in DB for user ${userId}`,
            error.stack,
            { userId, lat, lng, city },
          );
        });

      // 记录性能日志 (Record performance log)
      this.logger.performance('updateLocation', Date.now() - startTime, {
        userId,
        lat,
        lng,
        city,
      });

      // 记录业务日志 (Record business log)
      this.logger.business('location_updated', userId, { lat, lng, city });

      this.logger.debug(
        `Location updated for user ${userId}: (${lat}, ${lng})`,
      );
    } catch (error) {
      this.logger.error('Failed to update location', error.stack, {
        userId,
        dto,
      });
      throw error;
    }
  }

  /**
   * 查询附近用户
   * Query nearby users
   *
   * 性能目标：P95 < 200ms (Performance target: P95 < 200ms)
   */
  async findNearbyUsers(
    userId: string,
    dto: NearbyQueryDto,
  ): Promise<NearbyUser[]> {
    const { lat, lng, radius = 5, limit = 50, minMatchScore = 0.3 } = dto;
    const startTime = Date.now(); // 记录开始时间 (Record start time)

    // 使用缓存提升性能 (Use cache to improve performance)
    // 缓存键格式: nearby:{userId}:{lat}:{lng}:{radius}
    const cacheKey = `nearby:${userId}:${lat.toFixed(4)}:${lng.toFixed(4)}:${radius}`;

    this.logger.debug(
      `Finding nearby users for ${userId} at (${lat}, ${lng}) within ${radius}km`,
    );

    try {
      // 使用缓存穿透保护，60秒TTL (Use cache with 60s TTL)
      const result = await this.cacheFactory.getOrSet<NearbyUser[]>(
        cacheKey,
        async () => {
          return await this.fetchNearbyUsersFromRedis(
            userId,
            lat,
            lng,
            radius,
            limit,
            minMatchScore,
          );
        },
        60, // 缓存1分钟 (Cache for 1 minute)
      );

      // 记录性能日志 (Record performance log)
      this.logger.performance('findNearbyUsers', Date.now() - startTime, {
        userId,
        lat,
        lng,
        radius,
        resultCount: result.length,
      });

      // 记录业务日志 (Record business log)
      this.logger.business('nearby_query', userId, {
        lat,
        lng,
        radius,
        resultCount: result.length,
      });

      return result;
    } catch (error) {
      this.logger.error(
        'Failed to find nearby users',
        (error as Error).stack,
        { userId, dto },
      );
      throw error;
    }
  }

  /**
   * 从Redis获取附近用户（内部方法）
   * Fetch nearby users from Redis (internal method)
   */
  private async fetchNearbyUsersFromRedis(
    userId: string,
    lat: number,
    lng: number,
    radius: number,
    limit: number,
    minMatchScore: number,
  ): Promise<NearbyUser[]> {
    // 1. 地理查询（Redis Geo，耗时 ~20ms）(Geo query - Redis Geo, ~20ms)
    const nearbyUserKeys = await this.redis.georadius(
        this.REDIS_KEY_PREFIX,
        lng,
        lat,
        radius,
        'km',
        'WITHDIST', // 返回距离 (Return distance)
        'ASC', // 按距离升序 (Sort by distance ascending)
        'COUNT',
        limit * 2, // 多查询一些，过滤后取 limit 个 (Query more, filter to limit)
      );

      if (!nearbyUserKeys || nearbyUserKeys.length === 0) {
        this.logger.debug('No nearby users found');
        return [];
      }

      // 2. 提取用户 ID 和距离 (Extract user IDs and distances)
      // Redis georadius WITHDIST 返回格式：[[key1, dist1], [key2, dist2], ...]
      const userDistances = new Map<string, number>();
      const userIds: string[] = [];

      nearbyUserKeys.forEach((item: any) => {
        // item 是一个数组 [userKey, distance]
        const userKey = String(item[0]); // 确保是字符串
        const distance = parseFloat(item[1]);

        // 提取用户 ID (去除 "user:" 前缀)
        const extractedUserId = userKey.replace('user:', '');

        // 排除自己 (Exclude self)
        if (extractedUserId === userId) return;

        userIds.push(extractedUserId);
        userDistances.set(extractedUserId, distance);
      });

      if (userIds.length === 0) {
        return [];
      }

      // 3. 批量查询用户信息（含画像）(Batch query user info with persona)
      const users = await this.prisma.user.findMany({
        where: {
          id: { in: userIds },
          isBanned: false, // 过滤被封禁用户 (Filter banned users)
        },
        select: {
          id: true,
          nickname: true,
          avatar: true,
          gender: true,
          birthYear: true,
          bio: true,
          spiritTags: true,
          status: true,
          spiritLevel: true,
          lastLocatedAt: true,
          persona: {
            select: {
              socialActivityLevel: true,
              contentInterests: true,
              emotionalTone: true,
              platformSafetyIndex: true,
            },
          },
        },
      });

      // 4. 获取当前用户信息用于匹配计算 (Get current user info for matching)
      const currentUser = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          spiritTags: true,
          persona: {
            select: {
              socialActivityLevel: true,
              contentInterests: true,
            },
          },
        },
      });

      if (!currentUser) {
        return [];
      }

      // 5. 计算匹配度并构造返回数据 (Calculate match scores and construct response)
      const nearbyUsers: NearbyUser[] = users.map((user) => {
        const distance = userDistances.get(user.id) || 0;

        // 计算匹配得分 (Calculate match score)
        const matchDetails = this.calculateMatchScore(
          currentUser,
          user,
          distance,
          radius,
        );

        return {
          id: user.id,
          nickname: user.nickname || '神秘用户',
          avatar: user.avatar || '',
          gender: user.gender || 'unknown',
          age: user.birthYear
            ? new Date().getFullYear() - user.birthYear
            : undefined,
          bio: user.bio || '',
          spiritTags: user.spiritTags,
          distance: parseFloat(distance.toFixed(2)),
          matchScore: matchDetails.totalScore,
          geoScore: matchDetails.geoScore,
          spiritScore: matchDetails.spiritScore,
          activeScore: matchDetails.activeScore,
          status: user.status,
          spiritLevel: user.spiritLevel,
          isOnline: this.isUserOnline(user.lastLocatedAt),
        };
      });

      // 6. 过滤低匹配度用户并排序 (Filter low match scores and sort)
      const filteredUsers = nearbyUsers
        .filter((u) => u.matchScore >= minMatchScore)
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, limit);

      this.logger.debug(`Found ${filteredUsers.length} nearby users`);
      return filteredUsers;
    } catch (error) {
      this.logger.error('Failed to find nearby users:', error);
      throw error;
    }
  }

  /**
   * 计算精神匹配得分
   * Calculate spirit match score
   *
   * 公式：MatchScore = (w1 × GeoScore) + (w2 × SpiritScore) + (w3 × ActiveScore)
   * 权重：40% 地理 + 40% 精神 + 20% 活跃
   */
  private calculateMatchScore(
    currentUser: any,
    targetUser: any,
    distance: number,
    maxRadius: number,
  ): MatchScoreDetails {
    // 1. 地理得分（距离越近分数越高）(Geo score - closer = higher)
    const geoScore = this.calculateGeoScore(distance, maxRadius);

    // 2. 精神得分（标签重叠度）(Spirit score - tag overlap)
    const spiritScore = this.calculateSpiritScore(
      currentUser.spiritTags || [],
      targetUser.spiritTags || [],
      currentUser.persona?.contentInterests || [],
      targetUser.persona?.contentInterests || [],
    );

    // 3. 活跃得分（基于社交活跃度）(Active score - based on social activity)
    const activeScore = this.calculateActiveScore(
      targetUser.persona?.socialActivityLevel,
      targetUser.lastLocatedAt,
    );

    // 4. 加权总分 (Weighted total score)
    const totalScore = 0.4 * geoScore + 0.4 * spiritScore + 0.2 * activeScore;

    return {
      geoScore: parseFloat(geoScore.toFixed(3)),
      spiritScore: parseFloat(spiritScore.toFixed(3)),
      activeScore: parseFloat(activeScore.toFixed(3)),
      totalScore: parseFloat(totalScore.toFixed(3)),
    };
  }

  /**
   * 计算地理得分
   * 距离衰减模型：距离越近分数越高
   */
  private calculateGeoScore(distance: number, maxRadius: number): number {
    // 使用反比函数，距离为 0 时得分为 1，达到 maxRadius 时得分趋近于 0
    // 同城加权：如果距离 < 5km，额外加权 10%
    const baseScore = Math.max(0, 1 - distance / maxRadius);
    const sameCityBonus = distance < 5 ? 0.1 : 0;

    return Math.min(1, baseScore + sameCityBonus);
  }

  /**
   * 计算精神得分
   * 基于标签重叠度和内容兴趣相似度
   */
  private calculateSpiritScore(
    currentTags: string[],
    targetTags: string[],
    currentInterests: string[],
    targetInterests: string[],
  ): number {
    // 标签重叠度（权重 70%）(Tag overlap - 70% weight)
    const tagOverlap = this.calculateOverlap(currentTags, targetTags);

    // 兴趣重叠度（权重 30%）(Interest overlap - 30% weight)
    const interestOverlap = this.calculateOverlap(
      currentInterests,
      targetInterests,
    );

    return 0.7 * tagOverlap + 0.3 * interestOverlap;
  }

  /**
   * 计算两个数组的重叠度
   * Calculate overlap between two arrays (Jaccard similarity)
   */
  private calculateOverlap(arr1: string[], arr2: string[]): number {
    if (arr1.length === 0 || arr2.length === 0) return 0;

    const set1 = new Set(arr1);
    const set2 = new Set(arr2);
    const intersection = new Set([...set1].filter((x) => set2.has(x)));

    // Jaccard 相似度：交集 / 并集
    const union = new Set([...set1, ...set2]);
    return intersection.size / union.size;
  }

  /**
   * 计算活跃得分
   * 基于社交活跃度和最后定位时间
   */
  private calculateActiveScore(
    activityLevel?: string,
    lastLocatedAt?: Date | null,
  ): number {
    let score = 0.5; // 默认分数 (Default score)

    // 社交活跃度加权 (Activity level weight)
    if (activityLevel === 'high') score += 0.3;
    else if (activityLevel === 'medium') score += 0.15;

    // 最近活跃时间加权 (Recent activity weight)
    if (lastLocatedAt) {
      const hoursAgo =
        (Date.now() - lastLocatedAt.getTime()) / (1000 * 60 * 60);
      if (hoursAgo < 1)
        score += 0.2; // 1小时内 (Within 1 hour)
      else if (hoursAgo < 24) score += 0.1; // 24小时内 (Within 24 hours)
    }

    return Math.min(1, score);
  }

  /**
   * 判断用户是否在线
   * Check if user is online
   */
  private isUserOnline(lastLocatedAt?: Date | null): boolean {
    if (!lastLocatedAt) return false;

    const minutesAgo = (Date.now() - lastLocatedAt.getTime()) / (1000 * 60);
    return minutesAgo < 30; // 30分钟内活跃视为在线 (Active within 30 minutes = online)
  }

  /**
   * 清理过期位置数据（定时任务）
   * Clean expired location data (scheduled task)
   */
  async cleanExpiredLocations(): Promise<void> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // 清理数据库中30天未活跃的位置数据
      await this.prisma.user.updateMany({
        where: {
          lastLocatedAt: {
            lt: thirtyDaysAgo,
          },
        },
        data: {
          lastLat: null,
          lastLng: null,
        },
      });

      this.logger.log('Cleaned expired location data');
    } catch (error) {
      this.logger.error('Failed to clean expired locations:', error);
    }
  }

  /**
   * 健康检查
   * Health check
   */
  async healthCheck(): Promise<{
    status: string;
    redis: string;
    timestamp: string;
  }> {
    try {
      await this.redis.ping();
      return {
        status: 'ok',
        redis: 'connected',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'error',
        redis: 'disconnected',
        timestamp: new Date().toISOString(),
      };
    }
  }
}
