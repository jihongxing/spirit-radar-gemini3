/**
 * LikeService 单元测试
 * LikeService Unit Tests
 */

import { Test, TestingModule } from '@nestjs/testing';
import { LikeService } from './like.service';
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
  createTestLike,
  createTestPost,
  createTestComment,
} from '../common/testing/fixtures/test-data.factory';

describe('LikeService', () => {
  let service: LikeService;
  let prisma: PrismaService;
  let cacheFactory: CacheFactory;
  let eventFactory: EventFactory;

  const mockPrismaService = {
    like: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    post: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    comment: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikeService,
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

    service = module.get<LikeService>(LikeService);
    prisma = module.get<PrismaService>(PrismaService);
    cacheFactory = module.get<CacheFactory>(CacheFactory);
    eventFactory = module.get<EventFactory>(EventFactory);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('like', () => {
    it('应该成功点赞动态', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetId: 'post-123',
      };
      const post = createTestPost({ id: dto.targetId });
      const expectedLike = createTestLike({
        userId,
        targetType: dto.targetType,
        targetId: dto.targetId,
      });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.like.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.like.create.mockResolvedValue(expectedLike);

      const result = await service.like(userId, dto);

      expect(result).toEqual(expectedLike);
      expect(prisma.post.findUnique).toHaveBeenCalled();
      expect(prisma.like.create).toHaveBeenCalled();
      expect(eventFactory.emit).toHaveBeenCalled();
    });

    it('应该成功点赞评论', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'comment' as any,
        targetId: 'comment-123',
      };
      const comment = createTestComment({ id: dto.targetId });
      const expectedLike = createTestLike({
        userId,
        targetType: dto.targetType,
        targetId: dto.targetId,
      });

      mockPrismaService.comment.findUnique.mockResolvedValue(comment);
      mockPrismaService.like.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.like.create.mockResolvedValue(expectedLike);

      const result = await service.like(userId, dto);

      expect(result).toEqual(expectedLike);
      expect(prisma.comment.findUnique).toHaveBeenCalled();
    });

    it('应该在目标不存在时抛出异常', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetId: 'nonexistent-post',
      };

      mockPrismaService.post.findUnique.mockResolvedValue(null);

      await expect(service.like(userId, dto)).rejects.toThrow('POST_NOT_FOUND');
      expect(mockExceptionFactory.postNotFound).toHaveBeenCalled();
    });

    it('应该在已点赞时抛出异常', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetId: 'post-123',
      };
      const post = createTestPost({ id: dto.targetId });
      const existingLike = createTestLike({ userId, targetId: dto.targetId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.like.findUnique.mockResolvedValue(existingLike);

      await expect(service.like(userId, dto)).rejects.toThrow('ALREADY_LIKED');
      expect(mockExceptionFactory.alreadyLiked).toHaveBeenCalled();
    });
  });

  describe('unlike', () => {
    it('应该成功取消点赞', async () => {
      const userId = 'user-123';
      const targetType = 'post';
      const targetId = 'post-123';
      const existingLike = createTestLike({ userId, targetType, targetId });

      mockPrismaService.like.findUnique.mockResolvedValue(existingLike);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.like.delete.mockResolvedValue(existingLike);

      const result = await service.unlike(userId, targetType, targetId);

      expect(result.success).toBe(true);
      expect(prisma.like.delete).toHaveBeenCalled();
    });

    it('应该在未点赞时抛出异常', async () => {
      const userId = 'user-123';
      const targetType = 'post';
      const targetId = 'post-123';

      mockPrismaService.like.findUnique.mockResolvedValue(null);

      await expect(
        service.unlike(userId, targetType, targetId),
      ).rejects.toThrow();
      expect(mockExceptionFactory.notLiked).toHaveBeenCalled();
    });
  });

  describe('checkLike', () => {
    it('应该返回true当已点赞', async () => {
      const userId = 'user-123';
      const targetType = 'post';
      const targetId = 'post-123';
      const existingLike = createTestLike({ userId, targetType, targetId });

      mockPrismaService.like.findUnique.mockResolvedValue(existingLike);

      const result = await service.checkLike(userId, targetType, targetId);

      expect(result).toBe(true);
    });

    it('应该返回false当未点赞', async () => {
      const userId = 'user-123';
      const targetType = 'post';
      const targetId = 'post-123';

      mockPrismaService.like.findUnique.mockResolvedValue(null);

      const result = await service.checkLike(userId, targetType, targetId);

      expect(result).toBe(false);
    });
  });

  describe('checkLikes', () => {
    it('应该批量检查点赞状态', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetIds: ['post-1', 'post-2', 'post-3'],
      };
      const likes = [
        createTestLike({ userId, targetId: 'post-1' }),
        createTestLike({ userId, targetId: 'post-3' }),
      ];

      mockPrismaService.like.findMany.mockResolvedValue(likes);

      const result = await service.checkLikes(userId, dto);

      expect(result['post-1']).toBe(true);
      expect(result['post-2']).toBe(false);
      expect(result['post-3']).toBe(true);
    });
  });

  describe('getLikes', () => {
    it('应该成功获取点赞列表', async () => {
      const targetType = 'post';
      const targetId = 'post-123';
      const expectedLikes = [createTestLike(), createTestLike()];

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.like.findMany.mockResolvedValue(expectedLikes);
      mockPrismaService.like.count.mockResolvedValue(2);

      const result = await service.getLikes(targetType, targetId, 1, 20);

      expect(result.likes).toEqual(expectedLikes);
      expect(result.total).toBe(2);
      expect(prisma.like.findMany).toHaveBeenCalled();
    });

    it('应该使用缓存', async () => {
      const targetType = 'post';
      const targetId = 'post-123';
      const cachedResult = {
        likes: [createTestLike()],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };

      mockCacheFactory.getOrSet.mockResolvedValue(cachedResult);

      const result = await service.getLikes(targetType, targetId, 1, 20);

      expect(result).toEqual(cachedResult);
      expect(cacheFactory.getOrSet).toHaveBeenCalled();
    });
  });

  describe('事务处理', () => {
    it('应该在事务中点赞并更新计数', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetId: 'post-123',
      };
      const post = createTestPost({ id: dto.targetId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.like.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.like.create.mockResolvedValue(createTestLike(dto));

      await service.like(userId, dto);

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.like.create).toHaveBeenCalled();
      expect(prisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            likeCount: { increment: 1 },
          }),
        }),
      );
    });

    it('应该在事务中取消点赞并更新计数', async () => {
      const userId = 'user-123';
      const targetType = 'post';
      const targetId = 'post-123';
      const existingLike = createTestLike({ userId, targetType, targetId });

      mockPrismaService.like.findUnique.mockResolvedValue(existingLike);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });

      await service.unlike(userId, targetType, targetId);

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            likeCount: { decrement: 1 },
          }),
        }),
      );
    });
  });

  describe('缓存清除', () => {
    it('应该在点赞后清除相关缓存', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetId: 'post-123',
      };
      const post = createTestPost({ id: dto.targetId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.like.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.like.create.mockResolvedValue(createTestLike(dto));

      await service.like(userId, dto);

      expect(cacheFactory.delPattern).toHaveBeenCalled();
    });
  });

  describe('事件发射', () => {
    it('应该在点赞动态后发射POST_LIKED事件', async () => {
      const userId = 'user-123';
      const dto = {
        targetType: 'post' as any,
        targetId: 'post-123',
      };
      const post = createTestPost({ id: dto.targetId });

      mockPrismaService.post.findUnique.mockResolvedValue(post);
      mockPrismaService.like.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback(mockPrismaService);
      });
      mockPrismaService.like.create.mockResolvedValue(createTestLike(dto));

      await service.like(userId, dto);

      expect(eventFactory.emit).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          userId,
          postId: dto.targetId,
        }),
        expect.any(Object),
      );
    });
  });
});
