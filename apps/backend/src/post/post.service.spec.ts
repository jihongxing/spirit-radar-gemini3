/**
 * PostService 单元测试
 * PostService Unit Tests
 */

import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from './post.service';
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
  createTestPost,
  createTestUser,
} from '../common/testing/fixtures/test-data.factory';

describe('PostService', () => {
  let service: PostService;
  let prisma: PrismaService;
  let cacheFactory: CacheFactory;
  let eventFactory: EventFactory;

  // Mock Prisma Service
  const mockPrismaService = {
    post: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    follow: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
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

    service = module.get<PostService>(PostService);
    prisma = module.get<PrismaService>(PrismaService);
    cacheFactory = module.get<CacheFactory>(CacheFactory);
    eventFactory = module.get<EventFactory>(EventFactory);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createPost', () => {
    it('应该成功创建动态（文字内容）', async () => {
      // Arrange
      const userId = 'user-123';
      const dto = {
        content: 'Test post content',
        visibility: 'public' as any,
      };
      const expectedPost = createTestPost({
        authorId: userId,
        content: dto.content,
        visibility: dto.visibility,
      });

      mockPrismaService.post.create.mockResolvedValue(expectedPost);

      // Act
      const result = await service.createPost(userId, dto);

      // Assert
      expect(result).toEqual(expectedPost);
      expect(prisma.post.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          authorId: userId,
          content: dto.content,
          visibility: dto.visibility,
        }),
        include: expect.any(Object),
      });
      expect(eventFactory.emit).toHaveBeenCalled();
    });

    it('应该成功创建动态（带图片）', async () => {
      // Arrange
      const userId = 'user-123';
      const dto = {
        content: 'Post with images',
        mediaUrls: [
          'https://example.com/image1.jpg',
          'https://example.com/image2.jpg',
        ],
        mediaType: 'image' as any,
        visibility: 'public' as any,
      };
      const expectedPost = createTestPost({
        authorId: userId,
        ...dto,
      });

      mockPrismaService.post.create.mockResolvedValue(expectedPost);

      // Act
      const result = await service.createPost(userId, dto);

      // Assert
      expect(result).toEqual(expectedPost);
      expect(prisma.post.create).toHaveBeenCalled();
    });

    it('应该在内容和媒体都为空时抛出异常', async () => {
      // Arrange
      const userId = 'user-123';
      const dto = {
        visibility: 'public' as any,
      };

      // Act & Assert
      await expect(service.createPost(userId, dto)).rejects.toThrow(
        'INVALID_PARAMETER',
      );
      expect(mockExceptionFactory.invalidParameter).toHaveBeenCalled();
    });

    it('应该在媒体超过9个时抛出异常', async () => {
      // Arrange
      const userId = 'user-123';
      const dto = {
        content: 'Too many images',
        mediaUrls: Array(10).fill('https://example.com/image.jpg'),
        mediaType: 'image' as any,
        visibility: 'public' as any,
      };

      // Act & Assert
      await expect(service.createPost(userId, dto)).rejects.toThrow(
        'INVALID_PARAMETER',
      );
      expect(mockExceptionFactory.invalidParameter).toHaveBeenCalled();
    });
  });

  describe('getPosts', () => {
    it('应该成功获取动态列表（FEED类型）', async () => {
      // Arrange
      const userId = 'user-123';
      const query = {
        type: 'feed' as any,
        page: 1,
        limit: 20,
      };
      const expectedPosts = [createTestPost(), createTestPost()];
      const expectedTotal = 2;

      mockCacheFactory.getOrSet.mockResolvedValue({
        posts: expectedPosts,
        total: expectedTotal,
        page: 1,
        limit: 20,
        totalPages: 1,
      });

      // Act
      const result = await service.getPosts(userId, query);

      // Assert
      expect(result.posts).toEqual(expectedPosts);
      expect(result.total).toBe(expectedTotal);
      expect(cacheFactory.getOrSet).toHaveBeenCalled();
    });

    it('应该成功获取关注用户的动态（FOLLOWING类型）', async () => {
      // Arrange
      const userId = 'user-123';
      const query = {
        type: 'following' as any,
        page: 1,
        limit: 20,
      };
      const followingUsers = [
        { followingId: 'user-456' },
        { followingId: 'user-789' },
      ];
      const expectedPosts = [createTestPost()];

      mockPrismaService.follow.findMany.mockResolvedValue(followingUsers);
      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());
      mockPrismaService.post.findMany.mockResolvedValue(expectedPosts);
      mockPrismaService.post.count.mockResolvedValue(1);

      // Act
      const result = await service.getPosts(userId, query);

      // Assert
      expect(result.posts).toBeDefined();
      expect(prisma.follow.findMany).toHaveBeenCalled();
    });
  });

  describe('getPostById', () => {
    it('应该成功获取动态详情', async () => {
      // Arrange
      const postId = 'post-123';
      const expectedPost = createTestPost({ id: postId, isDeleted: false });

      mockPrismaService.post.findUnique.mockResolvedValue(expectedPost);
      mockCacheFactory.getOrSet.mockImplementation(async (key, fn) => fn());

      // Act
      const result = await service.getPostById(postId);

      // Assert
      expect(result).toEqual(expectedPost);
      expect(prisma.post.findUnique).toHaveBeenCalledWith({
        where: { id: postId },
        include: expect.any(Object),
      });
    });

    it('应该在动态不存在时抛出异常', async () => {
      // Arrange
      const postId = 'nonexistent-post';

      mockPrismaService.post.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.getPostById(postId)).rejects.toThrow(
        'POST_NOT_FOUND',
      );
      expect(mockExceptionFactory.postNotFound).toHaveBeenCalled();
    });

    it('应该在动态已删除时抛出异常', async () => {
      // Arrange
      const postId = 'post-123';
      const deletedPost = createTestPost({ id: postId, isDeleted: true });

      mockPrismaService.post.findUnique.mockResolvedValue(deletedPost);

      // Act & Assert
      await expect(service.getPostById(postId)).rejects.toThrow(
        'POST_NOT_FOUND',
      );
      expect(mockExceptionFactory.postNotFound).toHaveBeenCalled();
    });
  });

  describe('deletePost', () => {
    it('应该成功删除动态（软删除）', async () => {
      // Arrange
      const postId = 'post-123';
      const userId = 'user-123';
      const existingPost = createTestPost({ id: postId, authorId: userId });

      mockPrismaService.post.findUnique.mockResolvedValue(existingPost);
      mockPrismaService.post.update.mockResolvedValue({
        ...existingPost,
        isDeleted: true,
      });

      // Act
      const result = await service.deletePost(postId, userId);

      // Assert
      expect(result.success).toBe(true);
      expect(prisma.post.update).toHaveBeenCalledWith({
        where: { id: postId },
        data: {
          isDeleted: true,
          deletedAt: expect.any(Date),
        },
      });
    });

    it('应该在非作者尝试删除时抛出异常', async () => {
      // Arrange
      const postId = 'post-123';
      const userId = 'user-456'; // 不是作者
      const existingPost = createTestPost({ id: postId, authorId: 'user-123' });

      mockPrismaService.post.findUnique.mockResolvedValue(existingPost);
      mockExceptionFactory.forbidden.mockImplementation(() => {
        throw new Error('FORBIDDEN');
      });

      // Act & Assert
      await expect(service.deletePost(postId, userId)).rejects.toThrow(
        'FORBIDDEN',
      );
    });
  });

  describe('缓存相关', () => {
    it('应该在创建动态后清除缓存', async () => {
      // Arrange
      const userId = 'user-123';
      const dto = {
        content: 'Test post',
        visibility: 'public' as any,
      };
      const expectedPost = createTestPost({ authorId: userId });

      mockPrismaService.post.create.mockResolvedValue(expectedPost);

      // Act
      await service.createPost(userId, dto);

      // Assert
      expect(cacheFactory.delPattern).toHaveBeenCalled();
    });
  });

  describe('事件发射', () => {
    it('应该在创建动态后发射POST_CREATED事件', async () => {
      // Arrange
      const userId = 'user-123';
      const dto = {
        content: 'Test post',
        visibility: 'public' as any,
      };
      const expectedPost = createTestPost({ authorId: userId });

      mockPrismaService.post.create.mockResolvedValue(expectedPost);

      // Act
      await service.createPost(userId, dto);

      // Assert
      expect(eventFactory.emit).toHaveBeenCalledWith(
        expect.any(String), // EventType.POST_CREATED
        expect.objectContaining({
          postId: expectedPost.id,
          authorId: userId,
        }),
        expect.any(Object),
      );
    });
  });
});
