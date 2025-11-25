import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';
import { EventType } from '../common/interfaces/event.interface';
import { FollowDto, FollowQueryDto } from './dto';

/**
 * Follow Service - 关注服务
 * Follow Service - Follow service
 *
 * 功能 (Features):
 * 1. 关注用户 (Follow user)
 * 2. 取消关注 (Unfollow user)
 * 3. 获取关注列表 (Get following list)
 * 4. 获取粉丝列表 (Get followers list)
 * 5. 检查关注状态 (Check follow status)
 * 6. 获取互关列表 (Get mutual following list)
 */
@Injectable()
export class FollowService {
  private readonly logger: ReturnType<LogFactory['createChild']>;
  private readonly CACHE_TTL = 10 * 60; // 10分钟缓存 (10 minutes cache)

  constructor(
    private readonly prisma: PrismaService,
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly eventFactory: EventFactory,
  ) {
    this.logger = this.logFactory.createChild('FollowService');
    this.logger.log('FollowService initialized');
  }

  /**
   * 关注用户
   * Follow user
   *
   * @param followerId - 关注者ID (Follower ID)
   * @param dto - 关注DTO (Follow DTO)
   * @returns 关注记录 (Follow record)
   */
  async follow(followerId: string, dto: FollowDto) {
    const startTime = Date.now();

    // DTO验证 (DTO validation)
    await this.validatorFactory.validateDto(dto);

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(dto.userId, 'userId');

    // 不能关注自己 (Cannot follow self)
    if (followerId === dto.userId) {
      throw this.exceptionFactory.cannotFollowSelf();
    }

    try {
      // 验证被关注用户是否存在 (Verify target user exists)
      const targetUser = await this.prisma.user.findUnique({
        where: { id: dto.userId },
        select: { id: true, isBanned: true },
      });

      if (!targetUser) {
        throw this.exceptionFactory.userNotFound(dto.userId);
      }

      if (targetUser.isBanned) {
        throw this.exceptionFactory.userBanned(dto.userId);
      }

      // 检查是否已关注 (Check if already following)
      const existing = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId,
            followingId: dto.userId,
          },
        },
      });

      if (existing) {
        throw this.exceptionFactory.alreadyFollowed(dto.userId);
      }

      // 创建关注记录 (Create follow record)
      const follow = await this.prisma.follow.create({
        data: {
          followerId,
          followingId: dto.userId,
        },
      });

      // 清除缓存 (Clear cache)
      await this.clearFollowCache(followerId, dto.userId);

      // 记录性能和业务日志 (Log performance and business)
      this.logger.performance('follow', Date.now() - startTime, {
        followId: follow.id,
        followerId,
        followingId: dto.userId,
      });
      this.logger.business('user_followed', followerId, {
        followingId: dto.userId,
      });

      // 发射事件 (Emit event)
      await this.eventFactory.emit(
        EventType.USER_FOLLOWED,
        {
          followerId,
          followingId: dto.userId,
        },
        { userId: followerId },
      );

      return follow;
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('USER_NOT_FOUND') ||
          error.message.includes('USER_BANNED') ||
          error.message.includes('CANNOT_FOLLOW_SELF') ||
          error.message.includes('ALREADY_FOLLOWED'))
      ) {
        throw error;
      }

      this.logger.error('Failed to follow user', (error as Error).stack, {
        followerId,
        followingId: dto.userId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 取消关注
   * Unfollow user
   *
   * @param followerId - 关注者ID (Follower ID)
   * @param followingId - 被关注者ID (Following ID)
   */
  async unfollow(followerId: string, followingId: string) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(followingId, 'followingId');

    try {
      // 查找关注记录 (Find follow record)
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId,
            followingId,
          },
        },
      });

      if (!follow) {
        throw this.exceptionFactory.notFollowing(followingId);
      }

      // 删除关注记录 (Delete follow record)
      await this.prisma.follow.delete({
        where: { id: follow.id },
      });

      // 清除缓存 (Clear cache)
      await this.clearFollowCache(followerId, followingId);

      // 记录日志 (Log)
      this.logger.performance('unfollow', Date.now() - startTime, {
        followerId,
        followingId,
      });
      this.logger.business('user_unfollowed', followerId, { followingId });

      // 发射事件 (Emit event)
      await this.eventFactory.emit(
        EventType.USER_UNFOLLOWED,
        {
          followerId,
          followingId,
        },
        { userId: followerId },
      );

      return { success: true, message: '取消关注成功 (Unfollow successful)' };
    } catch (error) {
      if (error instanceof Error && error.message.includes('NOT_FOLLOWING')) {
        throw error;
      }

      this.logger.error('Failed to unfollow user', (error as Error).stack, {
        followerId,
        followingId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取关注列表
   * Get following list
   *
   * @param userId - 用户ID (User ID)
   * @param query - 查询参数 (Query parameters)
   * @returns 关注列表 (Following list)
   */
  async getFollowing(userId: string, query: FollowQueryDto) {
    const startTime = Date.now();
    const { page, limit } = query;

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(userId, 'userId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `follow:following:${userId}:${page}:${limit}`;

    try {
      // 使用缓存 (Use cache)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const skip = ((page || 1) - 1) * (limit || 20);

          const [following, total] = await Promise.all([
            this.prisma.follow.findMany({
              where: { followerId: userId },
              skip,
              take: limit,
              orderBy: { createdAt: 'desc' },
              include: {
                following: {
                  select: {
                    id: true,
                    nickname: true,
                    avatar: true,
                    vipLevel: true,
                    spiritLevel: true,
                    bio: true,
                  },
                },
              },
            }),
            this.prisma.follow.count({
              where: { followerId: userId },
            }),
          ]);

          return {
            following: following.map((f) => f.following),
            total,
            page: page || 1,
            limit: limit || 20,
            totalPages: Math.ceil(total / (limit || 20)),
          };
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getFollowing', Date.now() - startTime, {
        userId,
        resultCount: result.following.length,
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to get following', (error as Error).stack, {
        userId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取粉丝列表
   * Get followers list
   *
   * @param userId - 用户ID (User ID)
   * @param query - 查询参数 (Query parameters)
   * @returns 粉丝列表 (Followers list)
   */
  async getFollowers(userId: string, query: FollowQueryDto) {
    const startTime = Date.now();
    const { page, limit } = query;

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(userId, 'userId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `follow:followers:${userId}:${page}:${limit}`;

    try {
      // 使用缓存 (Use cache)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const skip = ((page || 1) - 1) * (limit || 20);

          const [followers, total] = await Promise.all([
            this.prisma.follow.findMany({
              where: { followingId: userId },
              skip,
              take: limit,
              orderBy: { createdAt: 'desc' },
              include: {
                follower: {
                  select: {
                    id: true,
                    nickname: true,
                    avatar: true,
                    vipLevel: true,
                    spiritLevel: true,
                    bio: true,
                  },
                },
              },
            }),
            this.prisma.follow.count({
              where: { followingId: userId },
            }),
          ]);

          return {
            followers: followers.map((f) => f.follower),
            total,
            page: page || 1,
            limit: limit || 20,
            totalPages: Math.ceil(total / (limit || 20)),
          };
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getFollowers', Date.now() - startTime, {
        userId,
        resultCount: result.followers.length,
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to get followers', (error as Error).stack, {
        userId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取互相关注列表
   * Get mutual following list
   *
   * @param userId - 用户ID (User ID)
   * @param query - 查询参数 (Query parameters)
   * @returns 互关列表 (Mutual following list)
   */
  async getMutualFollowing(userId: string, query: FollowQueryDto) {
    const startTime = Date.now();
    const { page, limit } = query;

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(userId, 'userId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `follow:mutual:${userId}:${page}:${limit}`;

    try {
      // 使用缓存 (Use cache)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const skip = ((page || 1) - 1) * (limit || 20);

          // 查询我关注的人 (Get users I follow)
          const following = await this.prisma.follow.findMany({
            where: { followerId: userId },
            select: { followingId: true },
          });

          const followingIds = following.map((f) => f.followingId);

          // 查询互相关注的用户 (Get mutual following users)
          const [mutualFollows, total] = await Promise.all([
            this.prisma.follow.findMany({
              where: {
                followerId: { in: followingIds },
                followingId: userId,
              },
              skip,
              take: limit,
              orderBy: { createdAt: 'desc' },
              include: {
                follower: {
                  select: {
                    id: true,
                    nickname: true,
                    avatar: true,
                    vipLevel: true,
                    spiritLevel: true,
                    bio: true,
                  },
                },
              },
            }),
            this.prisma.follow.count({
              where: {
                followerId: { in: followingIds },
                followingId: userId,
              },
            }),
          ]);

          return {
            mutualFollowing: mutualFollows.map((f) => f.follower),
            total,
            page: page || 1,
            limit: limit || 20,
            totalPages: Math.ceil(total / (limit || 20)),
          };
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getMutualFollowing', Date.now() - startTime, {
        userId,
        resultCount: result.mutualFollowing.length,
      });

      return result;
    } catch (error) {
      this.logger.error(
        'Failed to get mutual following',
        (error as Error).stack,
        { userId },
      );
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 检查是否关注
   * Check if following
   *
   * @param followerId - 关注者ID (Follower ID)
   * @param followingId - 被关注者ID (Following ID)
   * @returns 是否关注 (Is following)
   */
  async checkFollow(followerId: string, followingId: string): Promise<boolean> {
    try {
      const follow = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId,
            followingId,
          },
        },
      });

      return !!follow;
    } catch (error) {
      this.logger.error('Failed to check follow', (error as Error).stack, {
        followerId,
        followingId,
      });
      return false;
    }
  }

  /**
   * 检查互相关注
   * Check if mutual following
   *
   * @param userId1 - 用户1 ID (User 1 ID)
   * @param userId2 - 用户2 ID (User 2 ID)
   * @returns 是否互关 (Is mutual following)
   */
  async checkMutualFollow(userId1: string, userId2: string): Promise<boolean> {
    try {
      const [follow1, follow2] = await Promise.all([
        this.prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: userId1,
              followingId: userId2,
            },
          },
        }),
        this.prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: userId2,
              followingId: userId1,
            },
          },
        }),
      ]);

      return !!(follow1 && follow2);
    } catch (error) {
      this.logger.error(
        'Failed to check mutual follow',
        (error as Error).stack,
        {
          userId1,
          userId2,
        },
      );
      return false;
    }
  }

  /**
   * 清除关注缓存
   * Clear follow cache
   */
  private async clearFollowCache(followerId: string, followingId: string) {
    try {
      await Promise.all([
        this.cacheFactory.delPattern(`follow:following:${followerId}*`),
        this.cacheFactory.delPattern(`follow:followers:${followingId}*`),
        this.cacheFactory.delPattern(`follow:mutual:${followerId}*`),
        this.cacheFactory.delPattern(`follow:mutual:${followingId}*`),
      ]);
    } catch (error) {
      this.logger.warn('Failed to clear follow cache', {
        followerId,
        followingId,
      });
    }
  }
}
