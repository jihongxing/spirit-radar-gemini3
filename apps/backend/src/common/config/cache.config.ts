/**
 * 缓存配置策略
 * Cache Configuration Strategy
 *
 * 为千万级LBS社交应用优化的缓存配置
 * Optimized for 10M+ LBS Social Application
 */

export const CacheConfig = {
  /**
   * 用户相关缓存 (User-related Cache)
   */
  user: {
    profile: {
      ttl: 3600, // 1小时 (1 hour)
      key: (userId: string) => `user:profile:${userId}`,
    },
    online: {
      ttl: 300, // 5分钟 (5 minutes)
      key: (userId: string) => `user:online:${userId}`,
    },
  },

  /**
   * 动态相关缓存 (Post-related Cache)
   */
  post: {
    detail: {
      ttl: 1800, // 30分钟 (30 minutes)
      key: (postId: string) => `post:detail:${postId}`,
    },
    feed: {
      ttl: 300, // 5分钟 (5 minutes) - Feed流更新频繁
      key: (type: string, page: number, limit: number) =>
        `post:feed:${type}:${page}:${limit}`,
    },
    userPosts: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (userId: string, page: number) => `post:user:${userId}:${page}`,
    },
  },

  /**
   * 评论相关缓存 (Comment-related Cache)
   */
  comment: {
    list: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (postId: string, page: number) => `comment:post:${postId}:${page}`,
    },
    replies: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (commentId: string, page: number) =>
        `comment:replies:${commentId}:${page}`,
    },
  },

  /**
   * 点赞相关缓存 (Like-related Cache)
   */
  like: {
    check: {
      ttl: 1800, // 30分钟 (30 minutes)
      key: (userId: string, targetType: string, targetId: string) =>
        `like:check:${userId}:${targetType}:${targetId}`,
    },
    list: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (targetType: string, targetId: string, page: number) =>
        `like:list:${targetType}:${targetId}:${page}`,
    },
    count: {
      ttl: 300, // 5分钟 (5 minutes) - 计数可能频繁变化
      key: (targetType: string, targetId: string) =>
        `like:count:${targetType}:${targetId}`,
    },
  },

  /**
   * 关注关系缓存 (Follow-related Cache)
   */
  follow: {
    check: {
      ttl: 1800, // 30分钟 (30 minutes)
      key: (followerId: string, followingId: string) =>
        `follow:check:${followerId}:${followingId}`,
    },
    following: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (userId: string, page: number) =>
        `follow:following:${userId}:${page}`,
    },
    followers: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (userId: string, page: number) =>
        `follow:followers:${userId}:${page}`,
    },
    count: {
      ttl: 300, // 5分钟 (5 minutes)
      key: (userId: string, type: 'following' | 'followers') =>
        `follow:count:${userId}:${type}`,
    },
  },

  /**
   * LBS相关缓存 (LBS-related Cache)
   */
  lbs: {
    nearby: {
      ttl: 180, // 3分钟 (3 minutes) - 位置数据更新频繁
      key: (lat: number, lng: number, radius: number) =>
        `lbs:nearby:${lat}:${lng}:${radius}`,
    },
    userLocation: {
      ttl: 300, // 5分钟 (5 minutes)
      key: (userId: string) => `lbs:location:${userId}`,
    },
  },

  /**
   * 热门内容缓存 (Hot Content Cache)
   */
  hot: {
    posts: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (page: number) => `hot:posts:${page}`,
    },
    users: {
      ttl: 1800, // 30分钟 (30 minutes)
      key: () => `hot:users`,
    },
  },

  /**
   * 统计数据缓存 (Statistics Cache)
   */
  stats: {
    userStats: {
      ttl: 1800, // 30分钟 (30 minutes)
      key: (userId: string) => `stats:user:${userId}`,
    },
    postStats: {
      ttl: 600, // 10分钟 (10 minutes)
      key: (postId: string) => `stats:post:${postId}`,
    },
  },

  /**
   * 缓存失效模式 (Cache Invalidation Patterns)
   */
  invalidation: {
    // 用户更新后需要清除的缓存模式
    userUpdate: (userId: string) => [
      `user:profile:${userId}`,
      `user:online:${userId}`,
      `stats:user:${userId}`,
    ],

    // 动态创建/更新后需要清除的缓存模式
    postUpdate: (postId: string, authorId: string) => [
      `post:detail:${postId}`,
      `post:user:${authorId}:*`,
      `post:feed:*`,
      `stats:post:${postId}`,
    ],

    // 评论创建/更新后需要清除的缓存模式
    commentUpdate: (postId: string, commentId: string) => [
      `comment:post:${postId}:*`,
      `comment:replies:${commentId}:*`,
      `post:detail:${postId}`,
    ],

    // 点赞后需要清除的缓存模式
    likeUpdate: (userId: string, targetType: string, targetId: string) => [
      `like:check:${userId}:${targetType}:${targetId}`,
      `like:list:${targetType}:${targetId}:*`,
      `like:count:${targetType}:${targetId}`,
      `${targetType}:detail:${targetId}`,
    ],

    // 关注后需要清除的缓存模式
    followUpdate: (followerId: string, followingId: string) => [
      `follow:check:${followerId}:${followingId}`,
      `follow:following:${followerId}:*`,
      `follow:followers:${followingId}:*`,
      `follow:count:${followerId}:following`,
      `follow:count:${followingId}:followers`,
    ],
  },
};

/**
 * 缓存键前缀 (Cache Key Prefixes)
 */
export const CachePrefix = {
  USER: 'user',
  POST: 'post',
  COMMENT: 'comment',
  LIKE: 'like',
  FOLLOW: 'follow',
  LBS: 'lbs',
  HOT: 'hot',
  STATS: 'stats',
} as const;

/**
 * 默认TTL配置 (Default TTL Configuration)
 */
export const DefaultTTL = {
  SHORT: 300, // 5分钟 (5 minutes) - 频繁变化的数据
  MEDIUM: 1800, // 30分钟 (30 minutes) - 一般数据
  LONG: 3600, // 1小时 (1 hour) - 相对稳定的数据
  VERY_LONG: 86400, // 24小时 (24 hours) - 很少变化的数据
} as const;

/**
 * 缓存性能监控阈值 (Cache Performance Monitoring Thresholds)
 */
export const CachePerformanceThresholds = {
  hitRateWarning: 0.7, // 命中率低于70%告警
  hitRateCritical: 0.5, // 命中率低于50%严重告警
  evictionRateWarning: 0.1, // 淘汰率高于10%告警
  memoryUsageWarning: 0.8, // 内存使用率高于80%告警
  memoryUsageCritical: 0.9, // 内存使用率高于90%严重告警
} as const;
