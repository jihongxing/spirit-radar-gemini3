/**
 * Mock Factory - 测试用工厂类Mock
 * Mock Factory for testing
 */

/**
 * LogFactory Mock
 */
export const mockLogFactory = {
  createChild: jest.fn().mockReturnValue({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    performance: jest.fn(),
    business: jest.fn(),
  }),
};

/**
 * CacheFactory Mock
 */
export const mockCacheFactory = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  delPattern: jest.fn(),
  getOrSet: jest.fn(),
  clear: jest.fn(),
  recordStats: jest.fn(),
};

/**
 * ExceptionFactory Mock
 */
export const mockExceptionFactory = {
  badRequest: jest.fn((message) => new Error(message)),
  unauthorized: jest.fn((message) => new Error(message)),
  forbidden: jest.fn((message) => new Error(message)),
  notFound: jest.fn((message) => new Error(message)),
  invalidParameter: jest.fn((param, message) => {
    const error = new Error(`INVALID_PARAMETER: ${param} - ${message}`);
    throw error;
  }),
  postNotFound: jest.fn((id) => {
    const error = new Error(`POST_NOT_FOUND: ${id}`);
    throw error;
  }),
  commentNotFound: jest.fn((id) => {
    const error = new Error(`COMMENT_NOT_FOUND: ${id}`);
    throw error;
  }),
  userNotFound: jest.fn((id) => {
    const error = new Error(`USER_NOT_FOUND: ${id}`);
    throw error;
  }),
  alreadyLiked: jest.fn((type, id) => {
    const error = new Error(`ALREADY_LIKED: ${type}:${id}`);
    throw error;
  }),
  notLiked: jest.fn((type, id) => {
    const error = new Error(`NOT_LIKED: ${type}:${id}`);
    throw error;
  }),
  alreadyFollowed: jest.fn((id) => {
    const error = new Error(`ALREADY_FOLLOWED: ${id}`);
    throw error;
  }),
  notFollowing: jest.fn((id) => {
    const error = new Error(`NOT_FOLLOWING: ${id}`);
    throw error;
  }),
  cannotFollowSelf: jest.fn(() => {
    const error = new Error('CANNOT_FOLLOW_SELF');
    throw error;
  }),
  userBanned: jest.fn((id) => {
    const error = new Error(`USER_BANNED: ${id}`);
    throw error;
  }),
  databaseError: jest.fn(() => {
    const error = new Error('DATABASE_ERROR');
    throw error;
  }),
};

/**
 * ValidatorFactory Mock
 */
export const mockValidatorFactory = {
  validateDto: jest.fn().mockResolvedValue(true),
  validateUUID: jest.fn().mockReturnValue(true),
  validateUUIDOrThrow: jest.fn(),
  validateEmail: jest.fn().mockReturnValue(true),
  validatePhone: jest.fn().mockReturnValue(true),
};

/**
 * EventFactory Mock
 */
export const mockEventFactory = {
  emit: jest.fn().mockResolvedValue(undefined),
  on: jest.fn(),
  removeAllListeners: jest.fn(),
};

/**
 * Reset all mocks
 */
export function resetAllMocks() {
  jest.clearAllMocks();
  mockLogFactory.createChild.mockReturnValue({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    performance: jest.fn(),
    business: jest.fn(),
  });
  mockCacheFactory.getOrSet.mockResolvedValue(undefined);
}
