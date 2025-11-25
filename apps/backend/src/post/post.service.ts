import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';
import { EventType } from '../common/interfaces/event.interface';
import {
  CreatePostDto,
  PostQueryDto,
  PostQueryType,
  PostVisibility,
} from './dto';

/**
 * Post Service - 动态服务
 * Post Service - Social post service
 *
 * 功能 (Features):
 * 1. 创建动态 (Create post)
 * 2. 获取动态列表 (Get post list)
 * 3. 获取动态详情 (Get post detail)
 * 4. 删除动态 (Delete post)
 * 5. 动态可见性控制 (Post visibility control)
 */
@Injectable()
export class PostService {
  private readonly logger: ReturnType<LogFactory['createChild']>;
  private readonly CACHE_TTL = 5 * 60; // 5分钟缓存 (5 minutes cache)

  constructor(
    private readonly prisma: PrismaService,
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly eventFactory: EventFactory,
  ) {
    this.logger = this.logFactory.createChild('PostService');
    this.logger.log('PostService initialized');
  }

  /**
   * 创建动态
   * Create post
   *
   * @param authorId - 作者ID (Author ID)
   * @param dto - 创建动态DTO (Create post DTO)
   * @returns 创建的动态 (Created post)
   */
  async createPost(authorId: string, dto: CreatePostDto) {
    const startTime = Date.now();

    // DTO验证 (DTO validation)
    await this.validatorFactory.validateDto(dto);

    // 验证至少有内容或媒体 (Validate at least content or media)
    if (!dto.content && (!dto.mediaUrls || dto.mediaUrls.length === 0)) {
      throw this.exceptionFactory.invalidParameter(
        'content/mediaUrls',
        'Content or media is required',
      );
    }

    // 验证媒体数量限制 (Validate media count limit)
    if (dto.mediaUrls && dto.mediaUrls.length > 9) {
      throw this.exceptionFactory.invalidParameter(
        'mediaUrls',
        'Maximum 9 media files allowed',
      );
    }

    try {
      // 创建动态 (Create post)
      const post = await this.prisma.post.create({
        data: {
          authorId,
          content: dto.content,
          mediaUrls: dto.mediaUrls || [],
          mediaType: dto.mediaType,
          visibility: dto.visibility || PostVisibility.PUBLIC,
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

      // 清除相关缓存 (Clear related cache)
      await this.clearUserPostsCache(authorId);

      // 记录性能和业务日志 (Log performance and business)
      this.logger.performance('createPost', Date.now() - startTime, {
        postId: post.id,
        userId: authorId,
      });
      this.logger.business('post_created', authorId, {
        postId: post.id,
        hasContent: !!dto.content,
        mediaCount: dto.mediaUrls?.length || 0,
        visibility: post.visibility,
      });

      // 发射事件 (Emit event)
      await this.eventFactory.emit(
        EventType.POST_CREATED,
        {
          postId: post.id,
          authorId,
          content: dto.content,
          mediaCount: dto.mediaUrls?.length || 0,
          visibility: post.visibility,
        },
        { userId: authorId },
      );

      return post;
    } catch (error) {
      this.logger.error('Failed to create post', (error as Error).stack, {
        userId: authorId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 获取动态列表
   * Get post list
   *
   * @param userId - 当前用户ID (Current user ID)
   * @param query - 查询参数 (Query parameters)
   * @returns 动态列表 (Post list)
   */
  async getPosts(userId: string, query: PostQueryDto) {
    const startTime = Date.now();
    const { type, page, limit, userId: targetUserId } = query;

    // 生成缓存键 (Generate cache key)
    const cacheKey = `posts:${type}:${userId}:${targetUserId || 'all'}:${page}:${limit}`;

    try {
      // 使用缓存穿透保护 (Use cache penetration protection)
      const result = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          return await this.fetchPostsByType(
            userId,
            type!,
            page!,
            limit!,
            targetUserId,
          );
        },
        this.CACHE_TTL,
      );

      // 记录性能日志 (Log performance)
      this.logger.performance('getPosts', Date.now() - startTime, {
        type,
        page,
        limit,
        resultCount: result.posts.length,
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to get posts', (error as Error).stack, {
        userId,
        type,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 根据类型获取动态
   * Fetch posts by type
   */
  private async fetchPostsByType(
    userId: string,
    type: PostQueryType,
    page: number,
    limit: number,
    targetUserId?: string,
  ) {
    const skip = (page - 1) * limit;

    let whereClause: any = {
      isDeleted: false,
    };

    // 根据不同类型构建查询条件 (Build query conditions by type)
    switch (type) {
      case PostQueryType.FOLLOWING:
        // 获取关注的用户ID列表 (Get following user IDs)
        const following = await this.prisma.follow.findMany({
          where: { followerId: userId },
          select: { followingId: true },
        });
        const followingIds = following.map((f) => f.followingId);

        whereClause = {
          ...whereClause,
          authorId: { in: followingIds },
          OR: [
            { visibility: PostVisibility.PUBLIC },
            { visibility: PostVisibility.FOLLOWERS },
          ],
        };
        break;

      case PostQueryType.NEARBY:
        // TODO: 基于地理位置查询附近的动态 (Query nearby posts by location)
        // 暂时使用公开动态 (Use public posts for now)
        whereClause = {
          ...whereClause,
          visibility: PostVisibility.PUBLIC,
        };
        break;

      case PostQueryType.USER:
        if (!targetUserId) {
          throw this.exceptionFactory.invalidParameter(
            'userId',
            'User ID is required for user posts',
          );
        }

        // 检查是否是自己或有权限查看 (Check if self or has permission)
        const canView = await this.canViewUserPosts(userId, targetUserId);
        if (!canView) {
          whereClause = {
            ...whereClause,
            authorId: targetUserId,
            visibility: PostVisibility.PUBLIC,
          };
        } else {
          whereClause = {
            ...whereClause,
            authorId: targetUserId,
          };
        }
        break;

      case PostQueryType.FEED:
      default:
        // 推荐流：公开动态 (Feed: public posts)
        whereClause = {
          ...whereClause,
          visibility: PostVisibility.PUBLIC,
        };
        break;
    }

    // 查询动态 (Query posts)
    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: whereClause,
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
              spiritLevel: true,
            },
          },
        },
      }),
      this.prisma.post.count({ where: whereClause }),
    ]);

    return {
      posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 检查是否可以查看用户动态
   * Check if can view user posts
   */
  private async canViewUserPosts(
    viewerId: string,
    targetUserId: string,
  ): Promise<boolean> {
    // 自己总是可以查看 (Can always view own posts)
    if (viewerId === targetUserId) {
      return true;
    }

    // 检查是否互相关注 (Check if mutual following)
    const [isFollowing, isFollower] = await Promise.all([
      this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: viewerId,
            followingId: targetUserId,
          },
        },
      }),
      this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: targetUserId,
            followingId: viewerId,
          },
        },
      }),
    ]);

    return !!(isFollowing && isFollower);
  }

  /**
   * 获取动态详情
   * Get post detail
   *
   * @param postId - 动态ID (Post ID)
   * @param userId - 当前用户ID (Current user ID)
   * @returns 动态详情 (Post detail)
   */
  async getPostById(postId: string, userId: string) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(postId, 'postId');

    // 生成缓存键 (Generate cache key)
    const cacheKey = `post:${postId}:${userId}`;

    try {
      // 使用缓存 (Use cache)
      const post = await this.cacheFactory.getOrSet(
        cacheKey,
        async () => {
          const foundPost = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
              author: {
                select: {
                  id: true,
                  nickname: true,
                  avatar: true,
                  vipLevel: true,
                  spiritLevel: true,
                },
              },
            },
          });

          if (!foundPost || foundPost.isDeleted) {
            return null;
          }

          // 检查可见性权限 (Check visibility permission)
          const hasPermission = await this.checkPostVisibility(
            foundPost,
            userId,
          );
          if (!hasPermission) {
            return null;
          }

          return foundPost;
        },
        10 * 60, // 10分钟缓存 (10 minutes cache)
      );

      if (!post) {
        throw this.exceptionFactory.postNotFound(postId);
      }

      // 记录性能日志 (Log performance)
      this.logger.performance('getPostById', Date.now() - startTime, {
        postId,
      });

      return post;
    } catch (error) {
      if (error instanceof Error && error.message.includes('POST_NOT_FOUND')) {
        throw error;
      }

      this.logger.error('Failed to get post', (error as Error).stack, {
        postId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 检查动态可见性权限
   * Check post visibility permission
   */
  private async checkPostVisibility(
    post: any,
    userId: string,
  ): Promise<boolean> {
    // 作者总是可见 (Author can always view)
    if (post.authorId === userId) {
      return true;
    }

    // 公开动态总是可见 (Public posts are always visible)
    if (post.visibility === PostVisibility.PUBLIC) {
      return true;
    }

    // 仅关注者可见 (Followers only)
    if (post.visibility === PostVisibility.FOLLOWERS) {
      const isFollowing = await this.prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: userId,
            followingId: post.authorId,
          },
        },
      });
      return !!isFollowing;
    }

    // 互相关注可见 (Mutual followers)
    if (post.visibility === PostVisibility.MUTUAL) {
      const [isFollowing, isFollower] = await Promise.all([
        this.prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: userId,
              followingId: post.authorId,
            },
          },
        }),
        this.prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: post.authorId,
              followingId: userId,
            },
          },
        }),
      ]);
      return !!(isFollowing && isFollower);
    }

    // 私密动态不可见 (Private posts are not visible)
    return false;
  }

  /**
   * 删除动态（软删除）
   * Delete post (soft delete)
   *
   * @param postId - 动态ID (Post ID)
   * @param userId - 当前用户ID (Current user ID)
   */
  async deletePost(postId: string, userId: string) {
    const startTime = Date.now();

    // 验证UUID格式 (Validate UUID format)
    this.validatorFactory.validateUUIDOrThrow(postId, 'postId');

    try {
      // 查找动态 (Find post)
      const post = await this.prisma.post.findUnique({
        where: { id: postId },
      });

      if (!post || post.isDeleted) {
        throw this.exceptionFactory.postNotFound(postId);
      }

      // 检查权限：只有作者可以删除 (Check permission: only author can delete)
      if (post.authorId !== userId) {
        throw this.exceptionFactory.forbidden();
      }

      // 软删除 (Soft delete)
      await this.prisma.post.update({
        where: { id: postId },
        data: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      });

      // 清除缓存 (Clear cache)
      await Promise.all([
        this.cacheFactory.del(`post:${postId}:*`),
        this.clearUserPostsCache(userId),
      ]);

      // 记录日志 (Log)
      this.logger.performance('deletePost', Date.now() - startTime, { postId });
      this.logger.business('post_deleted', userId, { postId });

      return { success: true, message: '动态已删除 (Post deleted)' };
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes('POST_NOT_FOUND') ||
          error.message.includes('FORBIDDEN'))
      ) {
        throw error;
      }

      this.logger.error('Failed to delete post', (error as Error).stack, {
        postId,
        userId,
      });
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 清除用户动态缓存
   * Clear user posts cache
   */
  private async clearUserPostsCache(userId: string): Promise<void> {
    try {
      await this.cacheFactory.delPattern(`posts:*:${userId}:*`);
    } catch (error) {
      this.logger.warn('Failed to clear posts cache', { userId });
    }
  }
}
