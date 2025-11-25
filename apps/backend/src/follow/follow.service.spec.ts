/**
 * FollowService 单元测试
 * FollowService Unit Tests
 */

import { Test, TestingModule } from '@nestjs/testing';
import { FollowService } from './follow.service';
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
  createTestFollow,
  createTestUser,
} from '../common/testing/fixtures/test-data.factory';

describe('FollowService', () => {
  let service: FollowService;
  let prisma: PrismaService;
  let cacheFactory: CacheFactory;
  let eventFactory: EventFactory;

  const mockPrismaService = {
    follow: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FollowService,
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

    service = module.get<FollowService>(FollowService);
    prisma = module.get<PrismaService>(PrismaService);
    cacheFactory = module.get<CacheFactory>(CacheFactory);
    eventFactory = module.get<EventFactory>(EventFactory);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('follow', () => {
    it('应该成功关注用户', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'user-456',
      };
      const targetUser = createTestUser({ id: dto.userId });
      const expectedFollow = createTestFollow({
        followerId,
        followingId: dto.userId,
      });

      mockPrismaService.user.findUnique.mockResolvedValue(targetUser);
      mockPrismaService.follow.findUnique.mockResolvedValue(null);
      mockPrismaService.follow.create.mockResolvedValue(expectedFollow);

      const result = await service.follow(followerId, dto);

      expect(result).toEqual(expectedFollow);
      expect(prisma.user.findUnique).toHaveBeenCalled();
      expect(prisma.follow.create).toHaveBeenCalled();
      expect(eventFactory.emit).toHaveBeenCalled();
    });

    it('应该在关注自己时抛出异常', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'user-123',
      };

      await expect(service.follow(followerId, dto)).rejects.toThrow();
      expect(mockExceptionFactory.cannotFollowSelf).toHaveBeenCalled();
    });

    it('应该在被关注用户不存在时抛出异常', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'nonexistent-user',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.follow(followerId, dto)).rejects.toThrow(
        'USER_NOT_FOUND',
      );
      expect(mockExceptionFactory.userNotFound).toHaveBeenCalled();
    });

    it('应该在已关注时抛出异常', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'user-456',
      };
      const targetUser = createTestUser({ id: dto.userId });
      const existingFollow = createTestFollow({
        followerId,
        followingId: dto.userId,
      });

      mockPrismaService.user.findUnique.mockResolvedValue(targetUser);
      mockPrismaService.follow.findUnique.mockResolvedValue(existingFollow);

      await expect(service.follow(followerId, dto)).rejects.toThrow(
        'ALREADY_FOLLOWED',
      );
      expect(mockExceptionFactory.alreadyFollowed).toHaveBeenCalled();
    });

    it('应该在用户被封禁时抛出异常', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'user-456',
      };
      const bannedUser = createTestUser({ id: dto.userId, isBanned: true });

      mockPrismaService.user.findUnique.mockResolvedValue(bannedUser);

      await expect(service.follow(followerId, dto)).rejects.toThrow();
      expect(mockExceptionFactory.userBanned).toHaveBeenCalled();
    });
  });

  describe('unfollow', () => {
    it('应该成功取消关注', async () => {
      const followerId = 'user-123';
      const followingId = 'user-456';
      const existingFollow = createTestFollow({ followerId, followingId });

      mockPrismaService.follow.findUnique.mockResolvedValue(existingFollow);
      mockPrismaService.follow.delete.mockResolvedValue(existingFollow);

      const result = await service.unfollow(followerId, followingId);

      expect(result.success).toBe(true);
      expect(prisma.follow.delete).toHaveBeenCalled();
      expect(eventFactory.emit).toHaveBeenCalled();
    });

    it('应该在未关注时抛出异常', async () => {
      const followerId = 'user-123';
      const followingId = 'user-456';

      mockPrismaService.follow.findUnique.mockResolvedValue(null);

      await expect(service.unfollow(followerId, followingId)).rejects.toThrow();
      expect(mockExceptionFactory.notFollowing).toHaveBeenCalled();
    });
  });

  describe('getFollowing', () => {
    it('应该成功获取关注列表', async () => {
      const userId = 'user-123';
      const query = { page: 1, limit: 20 };
      const expectedFollows = [
        createTestFollow({ followerId: userId }),
        createTestFollow({ followerId: userId }),
      ];

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.follow.findMany.mockResolvedValue(expectedFollows);
      mockPrismaService.follow.count.mockResolvedValue(2);

      const result = await service.getFollowing(userId, query);

      expect(result.following).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(prisma.follow.findMany).toHaveBeenCalledWith({
        where: { followerId: userId },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: expect.any(Object),
      });
    });

    it('应该使用缓存', async () => {
      const userId = 'user-123';
      const query = { page: 1, limit: 20 };
      const cachedResult = {
        following: [createTestFollow()],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };

      mockCacheFactory.getOrSet.mockResolvedValue(cachedResult);

      const result = await service.getFollowing(userId, query);

      expect(result).toEqual(cachedResult);
      expect(cacheFactory.getOrSet).toHaveBeenCalled();
    });
  });

  describe('getFollowers', () => {
    it('应该成功获取粉丝列表', async () => {
      const userId = 'user-123';
      const query = { page: 1, limit: 20 };
      const expectedFollows = [
        createTestFollow({ followingId: userId }),
        createTestFollow({ followingId: userId }),
      ];

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.follow.findMany.mockResolvedValue(expectedFollows);
      mockPrismaService.follow.count.mockResolvedValue(2);

      const result = await service.getFollowers(userId, query);

      expect(result.followers).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(prisma.follow.findMany).toHaveBeenCalledWith({
        where: { followingId: userId },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: expect.any(Object),
      });
    });
  });

  describe('getMutualFollowing', () => {
    it('应该成功获取互关列表', async () => {
      const userId = 'user-123';
      const query = { page: 1, limit: 20 };
      const following = [
        { followingId: 'user-456' },
        { followingId: 'user-789' },
      ];
      const mutualFollows = [
        createTestFollow({ followerId: 'user-456', followingId: userId }),
      ];

      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.follow.findMany
        .mockResolvedValueOnce(following)
        .mockResolvedValueOnce(mutualFollows);
      mockPrismaService.follow.count.mockResolvedValue(1);

      const result = await service.getMutualFollowing(userId, query);

      expect(result.mutualFollowing).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('checkFollow', () => {
    it('应该返回true当已关注', async () => {
      const followerId = 'user-123';
      const followingId = 'user-456';
      const existingFollow = createTestFollow({ followerId, followingId });

      mockPrismaService.follow.findUnique.mockResolvedValue(existingFollow);

      const result = await service.checkFollow(followerId, followingId);

      expect(result).toBe(true);
    });

    it('应该返回false当未关注', async () => {
      const followerId = 'user-123';
      const followingId = 'user-456';

      mockPrismaService.follow.findUnique.mockResolvedValue(null);

      const result = await service.checkFollow(followerId, followingId);

      expect(result).toBe(false);
    });
  });

  describe('checkMutualFollow', () => {
    it('应该返回true当互相关注', async () => {
      const userId1 = 'user-123';
      const userId2 = 'user-456';
      const follow1 = createTestFollow({
        followerId: userId1,
        followingId: userId2,
      });
      const follow2 = createTestFollow({
        followerId: userId2,
        followingId: userId1,
      });

      mockPrismaService.follow.findUnique
        .mockResolvedValueOnce(follow1)
        .mockResolvedValueOnce(follow2);

      const result = await service.checkMutualFollow(userId1, userId2);

      expect(result).toBe(true);
    });

    it('应该返回false当未互相关注', async () => {
      const userId1 = 'user-123';
      const userId2 = 'user-456';
      const follow1 = createTestFollow({
        followerId: userId1,
        followingId: userId2,
      });

      mockPrismaService.follow.findUnique
        .mockResolvedValueOnce(follow1)
        .mockResolvedValueOnce(null);

      const result = await service.checkMutualFollow(userId1, userId2);

      expect(result).toBe(false);
    });
  });

  describe('缓存清除', () => {
    it('应该在关注后清除相关缓存', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'user-456',
      };
      const targetUser = createTestUser({ id: dto.userId });

      mockPrismaService.user.findUnique.mockResolvedValue(targetUser);
      mockPrismaService.follow.findUnique.mockResolvedValue(null);
      mockPrismaService.follow.create.mockResolvedValue(createTestFollow());

      await service.follow(followerId, dto);

      expect(cacheFactory.delPattern).toHaveBeenCalled();
    });

    it('应该在取消关注后清除相关缓存', async () => {
      const followerId = 'user-123';
      const followingId = 'user-456';
      const existingFollow = createTestFollow({ followerId, followingId });

      mockPrismaService.follow.findUnique.mockResolvedValue(existingFollow);
      mockPrismaService.follow.delete.mockResolvedValue(existingFollow);

      await service.unfollow(followerId, followingId);

      expect(cacheFactory.delPattern).toHaveBeenCalled();
    });
  });

  describe('事件发射', () => {
    it('应该在关注后发射USER_FOLLOWED事件', async () => {
      const followerId = 'user-123';
      const dto = {
        userId: 'user-456',
      };
      const targetUser = createTestUser({ id: dto.userId });
      const follow = createTestFollow({ followerId, followingId: dto.userId });

      mockPrismaService.user.findUnique.mockResolvedValue(targetUser);
      mockPrismaService.follow.findUnique.mockResolvedValue(null);
      mockPrismaService.follow.create.mockResolvedValue(follow);

      await service.follow(followerId, dto);

      expect(eventFactory.emit).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          followerId,
          followingId: dto.userId,
        }),
        expect.any(Object),
      );
    });

    it('应该在取消关注后发射USER_UNFOLLOWED事件', async () => {
      const followerId = 'user-123';
      const followingId = 'user-456';
      const existingFollow = createTestFollow({ followerId, followingId });

      mockPrismaService.follow.findUnique.mockResolvedValue(existingFollow);
      mockPrismaService.follow.delete.mockResolvedValue(existingFollow);

      await service.unfollow(followerId, followingId);

      expect(eventFactory.emit).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          followerId,
          followingId,
        }),
        expect.any(Object),
      );
    });
  });
});
