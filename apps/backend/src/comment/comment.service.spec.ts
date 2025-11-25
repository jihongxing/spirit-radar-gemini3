/**
 * CommentService 单元测试
 * CommentService Unit Tests
 */

import { Test, TestingModule } from '@nestjs/testing';
import { CommentService } from './comment.service';
import { PrismaService } from '../prisma/prisma.service';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';
import {
  mockLogFactory,
  mockCacheFactory,
  mockExceptionFactory,
  mockValidatorFactory,
  mockEventFactory,
  resetAllMocks,
} from '../common/testing/mocks/factory.mock';
import {
  createTestComment,
  createTestPost,
} from '../common/testing/fixtures/test-data.factory';

describe('CommentService', () => {
  let service: CommentService;
  let prisma: PrismaService;
  let cacheFactory: CacheFactory;
  let eventFactory: EventFactory;

  const mockPrismaService = {
    comment: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    post: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: LogFactory,
          useValue: mockLogFactory,
        },
        {
          provide: CacheFactory,
          useValue: mockCacheFactory,
        },
        {
          provide: ExceptionFactory,
          useValue: mockExceptionFactory,
        },
        {
          provide: ValidatorFactory,
          useValue: mockValidatorFactory,
        },
        {
          provide: EventFactory,
          useValue: mockEventFactory,
        },
      ],
    }).compile();

    service = module.get<CommentService>(CommentService);
    prisma = module.get<PrismaService>(PrismaService);
    cacheFactory = module.get<CacheFactory>(CacheFactory);
    eventFactory = module.get<EventFactory>(EventFactory);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createComment', () => {
    it('应该成功创建顶级评论', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test comment',
      };
      const post = createTestPost({ id: dto.postId });
      const expectedComment = createTestComment({
        postId: dto.postId,
        authorId,
        content: dto.content,
        replyToId: null,
      });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.comment.create.mockResolvedValue(expectedComment);

      const result = await service.createComment(authorId, dto);

      expect(result).toEqual(expectedComment);
      expect(prisma.post.findUnique).toHaveBeenCalledWith({
        where: { id: dto.postId },
        select: { id: true, authorId: true, isDeleted: true },
      });
      expect(eventFactory.emit).toHaveBeenCalled();
    });

    it('应该成功创建回复评论', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test reply',
        replyToId: 'comment-456',
      };
      const post = createTestPost({ id: dto.postId });
      const parentComment = createTestComment({
        id: dto.replyToId,
        postId: dto.postId,
      });
      const expectedComment = createTestComment({
        postId: dto.postId,
        authorId,
        content: dto.content,
        replyToId: dto.replyToId,
      });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.comment.findUnique.mockResolvedValue(parentComment);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.comment.create.mockResolvedValue(expectedComment);

      const result = await service.createComment(authorId, dto);

      expect(result).toEqual(expectedComment);
      expect(prisma.comment.findUnique).toHaveBeenCalled();
    });

    it('应该在动态不存在时抛出异常', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'nonexistent-post',
        content: 'Test comment',
      };

      mockPrismaService.post.findUnique.mockResolvedValue(null);

      await expect(service.createComment(authorId, dto)).rejects.toThrow(
        'POST_NOT_FOUND',
      );
      expect(mockExceptionFactory.postNotFound).toHaveBeenCalled();
    });

    it('应该在被回复评论不存在时抛出异常', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test reply',
        replyToId: 'nonexistent-comment',
      };
      const post = createTestPost({ id: dto.postId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.comment.findUnique.mockResolvedValue(null);

      await expect(service.createComment(authorId, dto)).rejects.toThrow(
        'COMMENT_NOT_FOUND',
      );
      expect(mockExceptionFactory.commentNotFound).toHaveBeenCalled();
    });

    it('应该在回复评论不属于同一动态时抛出异常', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test reply',
        replyToId: 'comment-456',
      };
      const post = createTestPost({ id: dto.postId });
      const parentComment = createTestComment({
        id: dto.replyToId,
        postId: 'different-post',
      });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.comment.findUnique.mockResolvedValue(parentComment);

      await expect(service.createComment(authorId, dto)).rejects.toThrow(
        'INVALID_PARAMETER',
      );
      expect(mockExceptionFactory.invalidParameter).toHaveBeenCalled();
    });
  });

  describe('getPostComments', () => {
    it('应该成功获取动态评论列表', async () => {
      const postId = 'post-123';
      const query = { page: 1, limit: 20 };
      const expectedComments = [
        createTestComment({ postId, replyToId: null }),
        createTestComment({ postId, replyToId: null }),
      ];

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.comment.findMany.mockResolvedValue(expectedComments);
      mockPrismaService.comment.count.mockResolvedValue(2);

      const result = await service.getPostComments(postId, query);

      expect(result.comments).toEqual(expectedComments);
      expect(result.total).toBe(2);
      expect(prisma.comment.findMany).toHaveBeenCalledWith({
        where: {
          postId,
          replyToId: null,
          isDeleted: false,
        },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: expect.any(Object),
      });
    });

    it('应该使用缓存', async () => {
      const postId = 'post-123';
      const query = { page: 1, limit: 20 };
      const cachedResult = {
        comments: [createTestComment()],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };

      mockCacheFactory.getOrSet.mockResolvedValue(cachedResult);

      const result = await service.getPostComments(postId, query);

      expect(result).toEqual(cachedResult);
      expect(cacheFactory.getOrSet).toHaveBeenCalled();
    });
  });

  describe('getCommentReplies', () => {
    it('应该成功获取评论回复列表', async () => {
      const commentId = 'comment-123';
      const query = { page: 1, limit: 20 };
      const expectedReplies = [
        createTestComment({ replyToId: commentId }),
        createTestComment({ replyToId: commentId }),
      ];

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.comment.findMany.mockResolvedValue(expectedReplies);
      mockPrismaService.comment.count.mockResolvedValue(2);

      const result = await service.getCommentReplies(commentId, query);

      expect(result.replies).toEqual(expectedReplies);
      expect(result.total).toBe(2);
      expect(prisma.comment.findMany).toHaveBeenCalledWith({
        where: {
          replyToId: commentId,
          isDeleted: false,
        },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'asc' },
        include: expect.any(Object),
      });
    });

    it('应该在没有回复时返回空列表', async () => {
      const commentId = 'comment-123';
      const query = { page: 1, limit: 20 };

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.comment.findMany.mockResolvedValue([]);
      mockPrismaService.comment.count.mockResolvedValue(0);

      const result = await service.getCommentReplies(commentId, query);

      expect(result.replies).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('deleteComment', () => {
    it('应该成功删除评论（软删除）', async () => {
      const commentId = 'comment-123';
      const userId = 'user-123';
      const existingComment = createTestComment({
        id: commentId,
        authorId: userId,
      });

      mockPrismaService.comment.findUnique.mockResolvedValue(existingComment);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.comment.update.mockResolvedValue({
        ...existingComment,
        isDeleted: true,
      });

      const result = await service.deleteComment(commentId, userId);

      expect(result.success).toBe(true);
      expect(prisma.comment.update).toHaveBeenCalled();
    });

    it('应该在非作者尝试删除时抛出异常', async () => {
      const commentId = 'comment-123';
      const userId = 'user-456';
      const existingComment = createTestComment({
        id: commentId,
        authorId: 'user-123',
      });

      mockPrismaService.comment.findUnique.mockResolvedValue(existingComment);

      await expect(service.deleteComment(commentId, userId)).rejects.toThrow();
      expect(mockExceptionFactory.forbidden).toHaveBeenCalled();
    });

    it('应该在评论不存在时抛出异常', async () => {
      const commentId = 'nonexistent-comment';
      const userId = 'user-123';

      mockPrismaService.comment.findUnique.mockResolvedValue(null);

      await expect(service.deleteComment(commentId, userId)).rejects.toThrow(
        'COMMENT_NOT_FOUND',
      );
    });
  });

  describe('getCommentById', () => {
    it('应该成功获取评论详情', async () => {
      const commentId = 'comment-123';
      const expectedComment = createTestComment({ id: commentId });

      mockPrismaService.comment.findUnique.mockResolvedValue(expectedComment);

      const result = await service.getCommentById(commentId);

      expect(result).toEqual(expectedComment);
      expect(prisma.comment.findUnique).toHaveBeenCalledWith({
        where: { id: commentId },
        include: expect.any(Object),
      });
    });

    it('应该在评论不存在时抛出异常', async () => {
      const commentId = 'nonexistent-comment';

      mockPrismaService.comment.findUnique.mockResolvedValue(null);

      await expect(service.getCommentById(commentId)).rejects.toThrow(
        'COMMENT_NOT_FOUND',
      );
    });
  });

  describe('事务处理', () => {
    it('应该在事务中创建评论并更新计数', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test comment',
      };
      const post = createTestPost({ id: dto.postId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.comment.create.mockResolvedValue(
        createTestComment(dto),
      );

      await service.createComment(authorId, dto);

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.comment.create).toHaveBeenCalled();
      expect(prisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            commentCount: { increment: 1 },
          }),
        }),
      );
    });
  });

  describe('缓存清除', () => {
    it('应该在创建评论后清除相关缓存', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test comment',
      };
      const post = createTestPost({ id: dto.postId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.comment.create.mockResolvedValue(
        createTestComment(dto),
      );

      await service.createComment(authorId, dto);

      expect(cacheFactory.delPattern).toHaveBeenCalled();
    });
  });

  describe('事件发射', () => {
    it('应该在创建评论后发射POST_COMMENTED事件', async () => {
      const authorId = 'user-123';
      const dto = {
        postId: 'post-123',
        content: 'Test comment',
      };
      const post = createTestPost({ id: dto.postId });
      const comment = createTestComment(dto);

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.comment.create.mockResolvedValue(comment);

      await service.createComment(authorId, dto);

      expect(eventFactory.emit).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          commentId: comment.id,
          postId: dto.postId,
          authorId,
        }),
        expect.any(Object),
      );
    });
  });
});
