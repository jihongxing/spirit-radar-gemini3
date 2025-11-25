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

    this.logger.log(
      'Radar Service initialized with CacheFactory and Redis Geo',
    );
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
      // 根据环境变量决定是否使用缓存 (Use cache based on environment variable)
      // RADAR_CACHE_ENABLED=true 启用缓存（生产环境推荐）
      // RADAR_CACHE_ENABLED=false 禁用缓存（开发环境推荐）
      const cacheEnabled = process.env.RADAR_CACHE_ENABLED !== 'false';

      let result: NearbyUser[];

      if (cacheEnabled) {
        // 使用缓存 (Use cache)
        result = await this.cacheFactory.getOrSet<NearbyUser[]>(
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
      } else {
        // 禁用缓存，直接查询 (Disable cache, query directly)
        result = await this.fetchNearbyUsersFromRedis(
          userId,
          lat,
          lng,
          radius,
          limit,
          minMatchScore,
        );
      }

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
      this.logger.error('Failed to find nearby users', (error as Error).stack, {
        userId,
        dto,
      });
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
    let nearbyUserKeys: any[] = [];

    try {
      this.logger.debug(
        `[Redis] Querying georadius: key=${this.REDIS_KEY_PREFIX}, lng=${lng}, lat=${lat}, radius=${radius}km`,
      );

      // 1. 地理查询（Redis Geo，耗时 ~20ms）(Geo query - Redis Geo, ~20ms)
      nearbyUserKeys = await this.redis.georadius(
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

      this.logger.debug(
        `[Redis] Georadius returned ${nearbyUserKeys.length} results`,
      );
    } catch (error) {
      this.logger.error(
        `[Redis] Geo query failed: ${(error as Error).message}`,
        (error as Error).stack,
        {
          lat,
          lng,
          radius,
        },
      );
      // Redis 查询失败时返回空列表，而不是抛出异常
      return [];
    }

    if (!nearbyUserKeys || nearbyUserKeys.length === 0) {
      this.logger.debug(
        `[Redis] No nearby users found in Redis, falling back to database query`,
      );
      // 回退到数据库查询（当 Redis 为空时）
      return await this.findNearbyUsersFromDatabase(
        userId,
        lat,
        lng,
        radius,
        limit,
        minMatchScore,
      );
    }

    this.logger.debug(
      `Found ${nearbyUserKeys.length} nearby user keys in Redis`,
    );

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
      this.logger.warn(`Current user ${userId} not found`);
      return [];
    }

    // 确保 persona 存在，如果不存在则使用默认值 (Ensure persona exists, use defaults if not)
    if (!currentUser.persona) {
      currentUser.persona = {
        socialActivityLevel: 'medium',
        contentInterests: [],
      };
    }

    // 5. 计算匹配度并构造返回数据 (Calculate match scores and construct response)
    const nearbyUsers: NearbyUser[] = users.map((user) => {
      const distance = userDistances.get(user.id) || 0;

      // 确保 user.persona 存在，如果不存在则使用默认值 (Ensure user.persona exists)
      if (!user.persona) {
        (user as any).persona = {
          socialActivityLevel: 'medium',
          contentInterests: [],
          emotionalTone: null,
          platformSafetyIndex: 0,
        };
      }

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
        spiritTags: user.spiritTags || [],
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
   * 从数据库查询附近用户（回退方案）
   * Find nearby users from database (fallback method)
   * 
   * 当 Redis 为空时使用此方法
   * Used when Redis is empty
   */
  private async findNearbyUsersFromDatabase(
    userId: string,
    lat: number,
    lng: number,
    radius: number,
    limit: number,
    minMatchScore: number,
  ): Promise<NearbyUser[]> {
    try {
      this.logger.debug(
        `[DB] Finding nearby users for ${userId} at (${lat}, ${lng}) within ${radius}km`,
      );

      // 从数据库查询有位置数据的用户
      // 注意：为了找到附近的用户，我们需要查询所有用户，然后在内存中计算距离
      // 这不是最优方案，但在开发环境下可以接受
      // 生产环境应该使用 PostGIS 或其他地理查询库
      const users = await this.prisma.user.findMany({
        where: {
          id: { not: userId }, // 排除自己
          lastLat: { not: null },
          lastLng: { not: null },
          isBanned: false,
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
          lastLat: true,
          lastLng: true,
          persona: {
            select: {
              socialActivityLevel: true,
              contentInterests: true,
              emotionalTone: true,
              platformSafetyIndex: true,
            },
          },
        },
        // 不限制数量，查询所有用户（开发环境）
        // In production, use pagination or geographic queries
      });

      this.logger.debug(`[DB] Found ${users.length} users with location data`);

      if (!users || users.length === 0) {
        this.logger.debug('No users with location data in database');
        return [];
      }

      // 获取当前用户信息
      const currentUser = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          spiritTags: true,
          persona: {
            select: {
              socialActivityLevel: true,
              contentInterests: true,
            },
          },
        },
      });

      this.logger.debug(`[DB] Current user found: ${currentUser ? 'yes' : 'no'}`);

      if (!currentUser) {
        this.logger.warn(`[DB] Current user ${userId} not found, creating default`);
        // 如果当前用户不存在，使用虚拟用户继续查询
        const virtualUser = {
          spiritTags: [],
          persona: {
            socialActivityLevel: 'medium' as const,
            contentInterests: [],
          },
        };

        this.logger.debug(
          `[DB] Processing ${users.length} users, query location: (${lat}, ${lng}), radius: ${radius}km`,
        );

        // 直接计算距离并返回
        const nearbyUsers: NearbyUser[] = users
          .map((user) => {
            const distance = this.calculateDistance(
              lat,
              lng,
              user.lastLat!,
              user.lastLng!,
            );

            this.logger.debug(
              `[DB] User ${user.id}: distance=${distance.toFixed(2)}km, within_radius=${distance <= radius}`,
            );

            if (distance > radius) {
              return null;
            }

            if (!user.persona) {
              (user as any).persona = {
                socialActivityLevel: 'medium',
                contentInterests: [],
                emotionalTone: null,
                platformSafetyIndex: 0,
              };
            }

            const matchDetails = this.calculateMatchScore(
              virtualUser as any,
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
              spiritTags: user.spiritTags || [],
              distance: parseFloat(distance.toFixed(2)),
              matchScore: matchDetails.totalScore,
              geoScore: matchDetails.geoScore,
              spiritScore: matchDetails.spiritScore,
              activeScore: matchDetails.activeScore,
              status: user.status,
              spiritLevel: user.spiritLevel,
              isOnline: this.isUserOnline(user.lastLocatedAt),
            };
          })
          .filter((u) => u !== null) as NearbyUser[];

        const filteredUsers = nearbyUsers
          .filter((u) => u.matchScore >= minMatchScore)
          .sort((a, b) => b.matchScore - a.matchScore)
          .slice(0, limit);

        this.logger.debug(
          `[DB] Returning ${filteredUsers.length} nearby users (virtual user)`,
        );
        return filteredUsers;
      }

      // 确保 persona 存在
      if (!currentUser.persona) {
        currentUser.persona = {
          socialActivityLevel: 'medium',
          contentInterests: [],
        };
      }

      // 计算距离并构造返回数据
      const nearbyUsers: NearbyUser[] = users
        .map((user) => {
          // 计算两点之间的距离（Haversine 公式）
          const distance = this.calculateDistance(
            lat,
            lng,
            user.lastLat!,
            user.lastLng!,
          );

          // 过滤超出范围的用户
          if (distance > radius) {
            return null;
          }

          // 确保 persona 存在
          if (!user.persona) {
            (user as any).persona = {
              socialActivityLevel: 'medium',
              contentInterests: [],
              emotionalTone: null,
              platformSafetyIndex: 0,
            };
          }

          // 计算匹配得分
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
            spiritTags: user.spiritTags || [],
            distance: parseFloat(distance.toFixed(2)),
            matchScore: matchDetails.totalScore,
            geoScore: matchDetails.geoScore,
            spiritScore: matchDetails.spiritScore,
            activeScore: matchDetails.activeScore,
            status: user.status,
            spiritLevel: user.spiritLevel,
            isOnline: this.isUserOnline(user.lastLocatedAt),
          };
        })
        .filter((u) => u !== null) as NearbyUser[];

      // 按匹配度排序并过滤
      const filteredUsers = nearbyUsers
        .filter((u) => u.matchScore >= minMatchScore)
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, limit);

      this.logger.debug(`Returning ${filteredUsers.length} nearby users from database`);
      return filteredUsers;
    } catch (error) {
      this.logger.error(
        'Failed to find nearby users from database',
        (error as Error).stack,
      );
      return [];
    }
  }

  /**
   * 计算两点之间的距离（Haversine 公式）
   * Calculate distance between two points (Haversine formula)
   */
  private calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number {
    const R = 6371; // 地球半径（公里）
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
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
   * 获取用户雷达等级
   * Get user radar tier
   * 
   * 根据用户的会员等级返回允许的最大搜索范围
   * Returns allowed max search radius based on user's membership tier
   */
  async getUserTier(userId: string): Promise<{
    tier: 'free' | 'member' | 'vip';
    maxRadius: number;
    availableRadii: number[];
  }> {
    try {
      // TODO: 从数据库查询用户的会员等级
      // 现在默认返回免费等级
      // Query user's membership tier from database
      // For now, return default free tier

      const tier = 'free'; // 默认免费用户 (Default to free tier)

      let maxRadius = 10;
      let availableRadii = [3, 5, 10];

      // 根据等级返回不同的范围 (Return different radii based on tier)
      switch (tier) {
        case 'member':
          maxRadius = 20;
          availableRadii = [3, 5, 10, 20];
          break;
        case 'vip':
          maxRadius = 50;
          availableRadii = [3, 5, 10, 20, 50];
          break;
        case 'free':
        default:
          maxRadius = 10;
          availableRadii = [3, 5, 10];
      }

      this.logger.debug(`[Tier] User ${userId}: tier=${tier}, maxRadius=${maxRadius}km`);

      return {
        tier: tier as 'free' | 'member' | 'vip',
        maxRadius,
        availableRadii,
      };
    } catch (error) {
      this.logger.error('Failed to get user tier:', (error as Error).stack);
      // 出错时返回免费等级 (Return free tier on error)
      return {
        tier: 'free',
        maxRadius: 10,
        availableRadii: [3, 5, 10],
      };
    }
  }

  /**
   * 获取所有有位置数据的用户
   * Get all users with location data
   */
  async getAllUsersWithLocation(): Promise<any[]> {
    try {
      const users = await this.prisma.user.findMany({
        where: {
          lastLat: { not: null },
          lastLng: { not: null },
          isBanned: false,
        },
        select: {
          id: true,
          nickname: true,
          lastLat: true,
          lastLng: true,
        },
      });

      return users;
    } catch (error) {
      this.logger.error('Failed to get all users with location:', (error as Error).stack);
      return [];
    }
  }

  /**
   * 获取用户位置统计信息
   * Get users with location statistics
   */
  async getUsersWithLocationStats(): Promise<any> {
    try {
      // 获取有位置数据的用户总数
      const totalUsersWithLocation = await this.prisma.user.count({
        where: {
          lastLat: { not: null },
          lastLng: { not: null },
        },
      });

      // 获取位置范围
      const locationStats = await this.prisma.user.findMany({
        where: {
          lastLat: { not: null },
          lastLng: { not: null },
        },
        select: {
          lastLat: true,
          lastLng: true,
        },
        take: 1000, // 取前1000个用户计算范围
      });

      if (locationStats.length === 0) {
        return {
          usersWithLocation: 0,
          locationRange: null,
        };
      }

      // 计算位置范围
      const lats = locationStats.map((u) => u.lastLat!);
      const lngs = locationStats.map((u) => u.lastLng!);

      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      return {
        usersWithLocation: totalUsersWithLocation,
        locationRange: {
          latitude: { min: minLat, max: maxLat },
          longitude: { min: minLng, max: maxLng },
        },
      };
    } catch (error) {
      this.logger.error('Failed to get location stats:', (error as Error).stack);
      return {
        usersWithLocation: 0,
        locationRange: null,
      };
    }
  }

  /**
   * 发送信号
   * Send signal to nearby user
   *
   * 用户向附近的用户发送信号（SOS/HELLO/INTERESTED/GIFT）
   */
  async sendSignal(
    userId: string,
    recipientId: string,
    signalType: string,
    message?: string,
    lat?: number,
    lng?: number,
  ): Promise<{ success: boolean; signalId: string; message: string }> {
    try {
      // 验证接收者存在
      const recipient = await this.prisma.user.findUnique({
        where: { id: recipientId },
      });

      if (!recipient) {
        this.logger.warn(`[Signal] Recipient ${recipientId} not found`);
        return {
          success: false,
          signalId: '',
          message: '接收者不存在',
        };
      }

      // 创建信号记录（存储到数据库或缓存）
      const signalId = `signal_${userId}_${recipientId}_${Date.now()}`;

      // 记录信号到 Redis（24小时过期）
      await this.redis.setex(
        `signal:${signalId}`,
        86400,
        JSON.stringify({
          id: signalId,
          senderId: userId,
          recipientId,
          signalType,
          message: message || '',
          lat: lat || 0,
          lng: lng || 0,
          timestamp: new Date().toISOString(),
          status: 'sent',
        }),
      );

      this.logger.log(
        `[Signal] User ${userId} sent ${signalType} signal to ${recipientId}`,
      );

      return {
        success: true,
        signalId,
        message: '信号已发送',
      };
    } catch (error) {
      this.logger.error(
        `[Signal] Failed to send signal: ${(error as Error).message}`,
      );
      return {
        success: false,
        signalId: '',
        message: '发送信号失败',
      };
    }
  }

  /**
   * 发送礼物
   * Send gift to nearby user
   *
   * 用户向附近的用户发送礼物（使用已定义的礼物系统）
   */
  async sendGift(
    userId: string,
    recipientId: string,
    giftId: string,
    quantity: number,
    message?: string,
    lat?: number,
    lng?: number,
  ): Promise<{ success: boolean; giftId: string; message: string }> {
    try {
      // 验证接收者存在
      const recipient = await this.prisma.user.findUnique({
        where: { id: recipientId },
      });

      if (!recipient) {
        this.logger.warn(`[Gift] Recipient ${recipientId} not found`);
        return {
          success: false,
          giftId: '',
          message: '接收者不存在',
        };
      }

      // 验证礼物存在
      const gift = await this.prisma.gift.findUnique({
        where: { id: giftId },
      });

      if (!gift || !gift.isActive) {
        this.logger.warn(`[Gift] Gift ${giftId} not found or inactive`);
        return {
          success: false,
          giftId: '',
          message: '礼物不存在或已下架',
        };
      }

      // 验证数量
      if (quantity <= 0) {
        return {
          success: false,
          giftId: '',
          message: '礼物数量必须大于0',
        };
      }

      // 计算总价
      const totalPrice = gift.price * quantity;

      // 检查余额
      const sender = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { coinBalance: true },
      });

      if (!sender || sender.coinBalance < totalPrice) {
        this.logger.warn(
          `[Gift] Insufficient balance: ${sender?.coinBalance || 0} < ${totalPrice}`,
        );
        return {
          success: false,
          giftId: '',
          message: '金币余额不足',
        };
      }

      // 执行事务：扣费 + 记录交易
      const transaction = await this.prisma.$transaction(async (prisma) => {
        // 扣除发送者金币
        await prisma.user.update({
          where: { id: userId },
          data: {
            coinBalance: {
              decrement: totalPrice,
            },
          },
        });

        // 创建交易记录
        const giftTransaction = await prisma.giftTransaction.create({
          data: {
            giftId,
            senderId: userId,
            receiverId: recipientId,
            quantity,
            totalPrice,
            message,
          },
        });

        return giftTransaction;
      });

      this.logger.log(
        `[Gift] User ${userId} sent ${gift.name} x${quantity} to ${recipientId}, cost: ${totalPrice} coins`,
      );

      return {
        success: true,
        giftId: transaction.id,
        message: `礼物已发送，消耗 ${totalPrice} 金币`,
      };
    } catch (error) {
      this.logger.error(
        `[Gift] Failed to send gift: ${(error as Error).message}`,
      );
      return {
        success: false,
        giftId: '',
        message: '发送礼物失败',
      };
    }
  }

  /**
   * 获取接收到的信号
   * Get received signals
   */
  async getReceivedSignals(
    userId: string,
    limit: number = 20,
  ): Promise<any[]> {
    try {
      // 从 Redis 获取所有信号
      const keys = await this.redis.keys(`signal:*_${userId}_*`);

      if (keys.length === 0) {
        return [];
      }

      const signals = await Promise.all(
        keys.slice(0, limit).map((key) => this.redis.get(key)),
      );

      return signals
        .filter((s) => s !== null)
        .map((s) => JSON.parse(s as string))
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        );
    } catch (error) {
      this.logger.error(
        `[Signal] Failed to get signals: ${(error as Error).message}`,
      );
      return [];
    }
  }

  /**
   * 获取接收到的物资
   * Get received resources
   */
  async getReceivedResources(
    userId: string,
    limit: number = 20,
  ): Promise<any[]> {
    try {
      // 从 Redis 获取所有物资
      const keys = await this.redis.keys(`resource:*_${userId}_*`);

      if (keys.length === 0) {
        return [];
      }

      const resources = await Promise.all(
        keys.slice(0, limit).map((key) => this.redis.get(key)),
      );

      return resources
        .filter((r) => r !== null)
        .map((r) => JSON.parse(r as string))
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        );
    } catch (error) {
      this.logger.error(
        `[Resource] Failed to get resources: ${(error as Error).message}`,
      );
      return [];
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
