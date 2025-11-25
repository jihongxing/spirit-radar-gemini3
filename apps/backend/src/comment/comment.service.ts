import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';
import { EventType } from '../common/interfaces/event.interface';
import { CreateCommentDto, CommentQueryDto } from './dto';

/**
 * Comment Service - 评论服务
 * Comment Service - Comment service
 *
 * 功能 (Features):
 * 1. 创建评论 (Create comment)
 * 2. 创建回复 (Create reply)
 * 3. 获取评论列表 (Get comment list)
 * 4. 获取回复列表 (Get reply list)
 * 5. 删除评论 (Delete comment)
 * 6. 自动更新评论计数 (Auto update comment count)
 */
@Injectable()
export class CommentService {
  private readonly logger: ReturnType<LogFactory['createChild']>;
  private readonly CACHE_TTL = 3 * 60; // 3分钟缓存 (3 minutes cache)

  constructor(
    private readonly prisma: PrismaService,
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly eventFactory: EventFactory,
  ) {
    this.logger = this.logFactory.createChild('CommentService');
    this.logger.log('CommentService initialized');
  }

  /**
   * 创建评论或回复
   * Create comment or reply
   *
   * @param authorId - 作者ID (Author ID)
   * @param dto - 创建评论DTO (Create comment DTO)
   * @returns 创建的评论 (Created comment)
   */
  async createComment(authorId: string, dto: CreateCommentDto) {
    const startTime = Date.now();

    // DTO验证 (DTO validation)
    await this.validatorFactory.validateDto(dto);

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(dto.postId, 'postId');
    if (dto.replyToId) {
      this.validatorFactory.validateUUIDOrThrow(dto.replyToId, 'replyToId');
    }

    try {
      // 验证动态是否存在 (Verify post exists)
      const post = await this.prisma.post.findUnique({
        where: { id: dto.postId },
        select: { id: true, authorId: true, isDeleted: true },
      });

      if (!post || post.isDeleted) {
        throw this.exceptionFactory.postNotFound(dto.postId);
      }

      // 如果是回复，验证被回复的评论是否存在 (Verify replied comment exists if reply)
      if (dto.replyToId) {
        const parentComment = await this.prisma.comment.findUnique({
          where: { id: dto.replyToId },
          select: { id: true, postId: true, isDeleted: true },
        });

        if (!parentComment || parentComment.isDeleted) {
          throw this.exceptionFactory.commentNotFound(dto.replyToId);
        }

        // 验证回复的评论属于同一个动态 (Verify reply belongs to same post)
        if (parentComment.postId !== dto.postId) {
          throw this.exceptionFactory.invalidParameter(
            'replyToId',
            'Reply must belong to the same post',
          );
        }
      }

      // 使用事务创建评论并更新计数 (Create comment and update count in transaction)
      const comment = await this.prisma.$transaction(async (tx) => {
        // 创建评论 (Create comment)
        const newComment = await tx.comment.create({
          data: {
            postId: dto.postId,
            authorId,
            content: dto.content,
            replyToId: dto.replyToId,
          },
          include: {
            author: {
              select: {
                id: true,
                nickname: true,
                avatar: true,
                vipLevel: true,
              },
            },
          },
        });

        // 更新动态的评论数 (Update post comment count)
        await tx.post.update({
          where: { id: dto.postId },
          data: { commentCount: { increment: 1 } },
        });

        return newComment;
      });

      // 清除相关缓存 (Clear related cache)
      await Promise.all([
        this.cacheFactory.delPattern(`comments:post:${dto.postId}*`),
        this.cacheFactory.del(`post:${dto.postId}:*`),
      ]);

      // 记录性能和业务日志 (Log performance and business)
      this.logger.performance('createComment', Date.now() - startTime, {
        commentId: comment.id,
        userId: authorId,
        postId: dto.postId,
        isReply: !!dto.replyToId,
      });
      this.logger.business('comment_created', authorId, {
        commentId: comment.id,
        postId: dto.postId,
        isReply: !!dto.replyToId,
      });

      // 发射事件 (Emit event)
      await this.eventFactory.emit(
        EventType.POST_COMMENTED,
        {
          commentId: comment.id,
          postId: dto.postId,
          authorId,
          content: dto.content,
          replyToId: dto.replyToId,
        },
        { userId: authorId },
      );

      return comment;
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('POST_NOT_FOUND') ||
          error.message.includes('COMMENT_NOT_FOUND') ||
          error.message.includes('INVALID_PARAMETER'))
      ) {
        throw error;
      }

      this.logger.error('Failed to create comment', (error as Error).stack, {
        userId: authorId,
        postId: dto.postId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取动态的评论列表（仅顶级评论）
   * Get post comments list (top-level comments only)
   *
   * @param postId - 动态ID (Post ID)
   * @param query - 查询参数 (Query parameters)
   * @returns 评论列表 (Comment list)
   */
  async getPostComments(postId: string, query: CommentQueryDto) {
    const startTime = Date.now();
    const { page, limit } = query;

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(postId, 'postId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `comments:post:${postId}:${page}:${limit}`;

    try {
      // 使用缓存 (Use cache)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const skip = ((page || 1) - 1) * (limit || 20);

          // 查询顶级评论（replyToId为null）(Query top-level comments)
          const [comments, total] = await Promise.all([
            this.prisma.comment.findMany({
              where: {
                postId,
                replyToId: null,
                isDeleted: false,
              },
              skip,
              take: limit,
              orderBy: { createdAt: 'desc' },
              include: {
                author: {
                  select: {
                    id: true,
                    nickname: true,
                    avatar: true,
                    vipLevel: true,
                  },
                },
              },
            }),
            this.prisma.comment.count({
              where: {
                postId,
                replyToId: null,
                isDeleted: false,
              },
            }),
          ]);

          return {
            comments,
            total,
            page: page || 1,
            limit: limit || 20,
            totalPages: Math.ceil(total / (limit || 20)),
          };
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getPostComments', Date.now() - startTime, {
        postId,
        resultCount: result.comments.length,
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to get post comments', (error as Error).stack, {
        postId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取评论的回复列表
   * Get comment replies list
   *
   * @param commentId - 评论ID (Comment ID)
   * @param query - 查询参数 (Query parameters)
   * @returns 回复列表 (Reply list)
   */
  async getCommentReplies(commentId: string, query: CommentQueryDto) {
    const startTime = Date.now();
    const { page, limit } = query;

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(commentId, 'commentId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `comments:replies:${commentId}:${page}:${limit}`;

    try {
      // 使用缓存 (Use cache)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const skip = ((page || 1) - 1) * (limit || 20);

          // 查询回复评论 (Query replies)
          const [replies, total] = await Promise.all([
            this.prisma.comment.findMany({
              where: {
                replyToId: commentId,
                isDeleted: false,
              },
              skip,
              take: limit,
              orderBy: { createdAt: 'asc' }, // 回复按时间正序 (Replies in chronological order)
              include: {
                author: {
                  select: {
                    id: true,
                    nickname: true,
                    avatar: true,
                    vipLevel: true,
                  },
                },
              },
            }),
            this.prisma.comment.count({
              where: {
                replyToId: commentId,
                isDeleted: false,
              },
            }),
          ]);

          return {
            replies,
            total,
            page: page || 1,
            limit: limit || 20,
            totalPages: Math.ceil(total / (limit || 20)),
          };
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getCommentReplies', Date.now() - startTime, {
        commentId,
        resultCount: result.replies.length,
      });

      return result;
    } catch (error) {
      this.logger.error(
        'Failed to get comment replies',
        (error as Error).stack,
        {
          commentId,
        },
      );
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 删除评论（软删除）
   * Delete comment (soft delete)
   *
   * @param commentId - 评论ID (Comment ID)
   * @param userId - 当前用户ID (Current user ID)
   */
  async deleteComment(commentId: string, userId: string) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(commentId, 'commentId');

    try {
      // 查找评论 (Find comment)
      const comment = await this.prisma.comment.findUnique({
        where: { id: commentId },
        select: {
          id: true,
          authorId: true,
          postId: true,
          replyToId: true,
          isDeleted: true,
        },
      });

      if (!comment || comment.isDeleted) {
        throw this.exceptionFactory.commentNotFound(commentId);
      }

      // 检查权限：只有作者可以删除 (Check permission: only author can delete)
      if (comment.authorId !== userId) {
        throw this.exceptionFactory.forbidden();
      }

      // 使用事务删除评论并更新计数 (Delete comment and update count in transaction)
      await this.prisma.$transaction(async (tx) => {
        // 软删除评论 (Soft delete comment)
        await tx.comment.update({
          where: { id: commentId },
          data: {
            isDeleted: true,
            deletedAt: new Date(),
          },
        });

        // 更新动态的评论数 (Update post comment count)
        await tx.post.update({
          where: { id: comment.postId },
          data: { commentCount: { decrement: 1 } },
        });
      });

      // 清除缓存 (Clear cache)
      await Promise.all([
        this.cacheFactory.delPattern(`comments:post:${comment.postId}*`),
        this.cacheFactory.delPattern(`comments:replies:${commentId}*`),
        this.cacheFactory.del(`post:${comment.postId}:*`),
      ]);

      // 记录日志 (Log)
      this.logger.performance('deleteComment', Date.now() - startTime, {
        commentId,
      });
      this.logger.business('comment_deleted', userId, {
        commentId,
        postId: comment.postId,
      });

      return { success: true, message: '评论已删除 (Comment deleted)' };
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('COMMENT_NOT_FOUND') ||
          error.message.includes('FORBIDDEN'))
      ) {
        throw error;
      }

      this.logger.error('Failed to delete comment', (error as Error).stack, {
        commentId,
        userId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取评论详情
   * Get comment detail
   *
   * @param commentId - 评论ID (Comment ID)
   * @returns 评论详情 (Comment detail)
   */
  async getCommentById(commentId: string) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(commentId, 'commentId');

    try {
      const comment = await this.prisma.comment.findUnique({
        where: { id: commentId },
        include: {
          author: {
            select: {
              id: true,
              nickname: true,
              avatar: true,
              vipLevel: true,
            },
          },
        },
      });

      if (!comment || comment.isDeleted) {
        throw this.exceptionFactory.commentNotFound(commentId);
      }

      // 记录性能日志 (Log performance)
      this.logger.performance('getCommentById', Date.now() - startTime, {
        commentId,
      });

      return comment;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('COMMENT_NOT_FOUND')
      ) {
        throw error;
      }

      this.logger.error('Failed to get comment', (error as Error).stack, {
        commentId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }
}
