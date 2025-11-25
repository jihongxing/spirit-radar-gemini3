import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';
import { EventType } from '../common/interfaces/event.interface';
import { CreateLikeDto, LikeTargetType, CheckLikesDto } from './dto';

/**
 * Like Service - 点赞服务
 * Like Service - Like service
 *
 * 功能 (Features):
 * 1. 点赞动态/评论 (Like post/comment)
 * 2. 取消点赞 (Unlike)
 * 3. 检查点赞状态 (Check like status)
 * 4. 获取点赞列表 (Get like list)
 * 5. 自动更新点赞计数 (Auto update like count)
 */
@Injectable()
export class LikeService {
  private readonly logger: ReturnType<LogFactory['createChild']>;
  private readonly CACHE_TTL = 1 * 60; // 1分钟缓存 (1 minute cache)

  constructor(
    private readonly prisma: PrismaService,
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly eventFactory: EventFactory,
  ) {
    this.logger = this.logFactory.createChild('LikeService');
    this.logger.log('LikeService initialized');
  }

  /**
   * 点赞
   * Like
   *
   * @param userId - 用户ID (User ID)
   * @param dto - 点赞DTO (Like DTO)
   * @returns 点赞记录 (Like record)
   */
  async like(userId: string, dto: CreateLikeDto) {
    const startTime = Date.now();

    // DTO验证 (DTO validation)
    await this.validatorFactory.validateDto(dto);

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(dto.targetId, 'targetId');

    try {
      // 检查目标是否存在 (Check if target exists)
      await this.verifyTargetExists(dto.targetType, dto.targetId);

      // 检查是否已点赞 (Check if already liked)
      const existing = await this.prisma.like.findUnique({
        where: {
          userId_targetType_targetId: {
            userId,
            targetType: dto.targetType,
            targetId: dto.targetId,
          },
        },
      });

      if (existing) {
        throw this.exceptionFactory.alreadyLiked(dto.targetType, dto.targetId);
      }

      // 使用事务创建点赞并更新计数 (Create like and update count in transaction)
      const like = await this.prisma.$transaction(async (tx) => {
        // 创建点赞 (Create like)
        const newLike = await tx.like.create({
          data: {
            userId,
            targetType: dto.targetType,
            targetId: dto.targetId,
          },
        });

        // 更新目标的点赞数 (Update target like count)
        if (dto.targetType === LikeTargetType.POST) {
          await tx.post.update({
            where: { id: dto.targetId },
            data: { likeCount: { increment: 1 } },
          });
        } else if (dto.targetType === LikeTargetType.COMMENT) {
          await tx.comment.update({
            where: { id: dto.targetId },
            data: { likeCount: { increment: 1 } },
          });
        }

        return newLike;
      });

      // 清除缓存 (Clear cache)
      await this.clearLikeCache(dto.targetType, dto.targetId);

      // 记录性能和业务日志 (Log performance and business)
      this.logger.performance('like', Date.now() - startTime, {
        likeId: like.id,
        userId,
        targetType: dto.targetType,
        targetId: dto.targetId,
      });
      this.logger.business('like_created', userId, {
        targetType: dto.targetType,
        targetId: dto.targetId,
      });

      // 发射事件 (Emit event)
      if (dto.targetType === LikeTargetType.POST) {
        await this.eventFactory.emit(
          EventType.POST_LIKED,
          {
            userId,
            postId: dto.targetId,
          },
          { userId },
        );
      }

      return like;
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('POST_NOT_FOUND') ||
          error.message.includes('COMMENT_NOT_FOUND') ||
          error.message.includes('ALREADY_LIKED'))
      ) {
        throw error;
      }

      this.logger.error('Failed to create like', (error as Error).stack, {
        userId,
        targetType: dto.targetType,
        targetId: dto.targetId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 取消点赞
   * Unlike
   *
   * @param userId - 用户ID (User ID)
   * @param targetType - 目标类型 (Target type)
   * @param targetId - 目标ID (Target ID)
   */
  async unlike(userId: string, targetType: string, targetId: string) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(targetId, 'targetId');

    try {
      // 查找点赞记录 (Find like record)
      const like = await this.prisma.like.findUnique({
        where: {
          userId_targetType_targetId: {
            userId,
            targetType,
            targetId,
          },
        },
      });

      if (!like) {
        throw this.exceptionFactory.notLiked(targetType, targetId);
      }

      // 使用事务删除点赞并更新计数 (Delete like and update count in transaction)
      await this.prisma.$transaction(async (tx) => {
        // 删除点赞 (Delete like)
        await tx.like.delete({
          where: { id: like.id },
        });

        // 更新目标的点赞数 (Update target like count)
        if (targetType === LikeTargetType.POST) {
          await tx.post.update({
            where: { id: targetId },
            data: { likeCount: { decrement: 1 } },
          });
        } else if (targetType === LikeTargetType.COMMENT) {
          await tx.comment.update({
            where: { id: targetId },
            data: { likeCount: { decrement: 1 } },
          });
        }
      });

      // 清除缓存 (Clear cache)
      await this.clearLikeCache(targetType, targetId);

      // 记录日志 (Log)
      this.logger.performance('unlike', Date.now() - startTime, {
        userId,
        targetType,
        targetId,
      });
      this.logger.business('like_deleted', userId, { targetType, targetId });

      return { success: true, message: '取消点赞成功 (Unlike successful)' };
    } catch (error) {
      if (error instanceof Error && error.message.includes('NOT_LIKED')) {
        throw error;
      }

      this.logger.error('Failed to unlike', (error as Error).stack, {
        userId,
        targetType,
        targetId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 检查是否已点赞
   * Check if liked
   *
   * @param userId - 用户ID (User ID)
   * @param targetType - 目标类型 (Target type)
   * @param targetId - 目标ID (Target ID)
   * @returns 是否已点赞 (Is liked)
   */
  async checkLike(
    userId: string,
    targetType: string,
    targetId: string,
  ): Promise<boolean> {
    try {
      const like = await this.prisma.like.findUnique({
        where: {
          userId_targetType_targetId: {
            userId,
            targetType,
            targetId,
          },
        },
      });

      return !!like;
    } catch (error) {
      this.logger.error('Failed to check like', (error as Error).stack, {
        userId,
        targetType,
        targetId,
      });
      return false;
    }
  }

  /**
   * 批量检查点赞状态
   * Check likes status in batch
   *
   * @param userId - 用户ID (User ID)
   * @param dto - 检查点赞DTO (Check likes DTO)
   * @returns 点赞状态映射 (Like status map)
   */
  async checkLikes(userId: string, dto: CheckLikesDto) {
    try {
      const likes = await this.prisma.like.findMany({
        where: {
          userId,
          targetType: dto.targetType,
          targetId: { in: dto.targetIds },
        },
        select: { targetId: true },
      });

      const likedIds = new Set(likes.map((like) => like.targetId));

      const result: Record<string, boolean> = {};
      for (const targetId of dto.targetIds) {
        result[targetId] = likedIds.has(targetId);
      }

      return result;
    } catch (error) {
      this.logger.error('Failed to check likes', (error as Error).stack, {
        userId,
        targetType: dto.targetType,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取点赞列表
   * Get like list
   *
   * @param targetType - 目标类型 (Target type)
   * @param targetId - 目标ID (Target ID)
   * @param page - 页码 (Page number)
   * @param limit - 每页数量 (Items per page)
   * @returns 点赞列表 (Like list)
   */
  async getLikes(
    targetType: string,
    targetId: string,
    page: number = 1,
    limit: number = 20,
  ) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(targetId, 'targetId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `likes:${targetType}:${targetId}:${page}:${limit}`;

    try {
      // 使用缓存 (Use cache)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const skip = (page - 1) * limit;

          const [likes, total] = await Promise.all([
            this.prisma.like.findMany({
              where: {
                targetType,
                targetId,
              },
              skip,
              take: limit,
              orderBy: { createdAt: 'desc' },
              include: {
                user: {
                  select: {
                    id: true,
                    nickname: true,
                    avatar: true,
                    vipLevel: true,
                  },
                },
              },
            }),
            this.prisma.like.count({
              where: {
                targetType,
                targetId,
              },
            }),
          ]);

          return {
            likes,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
          };
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getLikes', Date.now() - startTime, {
        targetType,
        targetId,
        resultCount: result.likes.length,
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to get likes', (error as Error).stack, {
        targetType,
        targetId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 验证目标是否存在
   * Verify target exists
   */
  private async verifyTargetExists(targetType: string, targetId: string) {
    if (targetType === LikeTargetType.POST) {
      const post = await this.prisma.post.findUnique({
        where: { id: targetId },
        select: { id: true, isDeleted: true },
      });

      if (!post || post.isDeleted) {
        throw this.exceptionFactory.postNotFound(targetId);
      }
    } else if (targetType === LikeTargetType.COMMENT) {
      const comment = await this.prisma.comment.findUnique({
        where: { id: targetId },
        select: { id: true, isDeleted: true },
      });

      if (!comment || comment.isDeleted) {
        throw this.exceptionFactory.commentNotFound(targetId);
      }
    }
  }

  /**
   * 清除点赞缓存
   * Clear like cache
   */
  private async clearLikeCache(targetType: string, targetId: string) {
    try {
      await Promise.all([
        this.cacheFactory.delPattern(`likes:${targetType}:${targetId}*`),
        this.cacheFactory.del(`${targetType}:${targetId}:*`),
      ]);
    } catch (error) {
      this.logger.warn('Failed to clear like cache', {
        targetType,
        targetId,
      });
    }
  }
}
