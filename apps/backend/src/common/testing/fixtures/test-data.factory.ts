/**
 * Test Data Factory - 测试数据工厂
 * Test Data Factory for creating test fixtures
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * 创建测试用户
 * Create test user
 */
export function createTestUser(overrides?: Partial<any>) {
  return {
    id: uuidv4(),
    phone: '13800138000',
    nickname: 'TestUser',
    avatar: 'https://example.com/avatar.jpg',
    vipLevel: 0,
    spiritLevel: 1,
    bio: 'Test bio',
    isBanned: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * 创建测试动态
 * Create test post
 */
export function createTestPost(overrides?: Partial<any>) {
  return {
    id: uuidv4(),
    authorId: uuidv4(),
    content: 'Test post content',
    mediaUrls: [],
    mediaType: null,
    visibility: 'public',
    likeCount: 0,
    commentCount: 0,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    author: createTestUser(),
    ...overrides,
  };
}

/**
 * 创建测试评论
 * Create test comment
 */
export function createTestComment(overrides?: Partial<any>) {
  return {
    id: uuidv4(),
    postId: uuidv4(),
    authorId: uuidv4(),
    content: 'Test comment content',
    replyToId: null,
    likeCount: 0,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    author: createTestUser(),
    ...overrides,
  };
}

/**
 * 创建测试点赞
 * Create test like
 */
export function createTestLike(overrides?: Partial<any>) {
  return {
    id: uuidv4(),
    userId: uuidv4(),
    targetType: 'post',
    targetId: uuidv4(),
    createdAt: new Date(),
    user: createTestUser(),
    ...overrides,
  };
}

/**
 * 创建测试关注
 * Create test follow
 */
export function createTestFollow(overrides?: Partial<any>) {
  return {
    id: uuidv4(),
    followerId: uuidv4(),
    followingId: uuidv4(),
    createdAt: new Date(),
    follower: createTestUser(),
    following: createTestUser(),
    ...overrides,
  };
}

/**
 * 创建测试动态列表
 * Create test post list
 */
export function createTestPostList(count: number = 5) {
  return Array.from({ length: count }, () => createTestPost());
}

/**
 * 创建测试评论列表
 * Create test comment list
 */
export function createTestCommentList(count: number = 5) {
  return Array.from({ length: count }, () => createTestComment());
}
