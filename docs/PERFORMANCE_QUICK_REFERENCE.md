# ⚡ 性能优化快速参考指南

## 🚀 数据库索引速查

### Post查询
```typescript
// Feed流查询 - 使用复合索引
where: { visibility: 'public', isDeleted: false }
orderBy: { createdAt: 'desc' }
// 索引: [visibility, isDeleted, createdAt(Desc)]

// 用户动态 - 使用复合索引  
where: { authorId: userId, isDeleted: false }
orderBy: { createdAt: 'desc' }
// 索引: [authorId, createdAt(Desc)]
```

### Comment查询
```typescript
// 动态评论 - 使用复合索引
where: { postId: postId, isDeleted: false }
orderBy: { createdAt: 'desc' }
// 索引: [postId, isDeleted, createdAt(Desc)]

// 回复列表 - 使用复合索引
where: { replyToId: commentId, isDeleted: false }
// 索引: [replyToId, isDeleted, createdAt]
```

### Like查询
```typescript
// 点赞列表 - 使用复合索引
where: { targetType: 'post', targetId: postId }
orderBy: { createdAt: 'desc' }
// 索引: [targetType, targetId, createdAt(Desc)]

// 检查点赞 - 使用唯一索引
where: { userId, targetType, targetId }
// 索引: @@unique([userId, targetType, targetId])
```

### Follow查询
```typescript
// 关注列表 - 使用复合索引
where: { followerId: userId }
orderBy: { createdAt: 'desc' }
// 索引: [followerId, createdAt(Desc)]

// 粉丝列表 - 使用复合索引
where: { followingId: userId }
orderBy: { createdAt: 'desc' }
// 索引: [followingId, createdAt(Desc)]
```

## 💾 缓存策略速查

### TTL配置
```typescript
用户资料: 1小时 (3600s)
用户在线: 5分钟 (300s)
动态详情: 30分钟 (1800s)
Feed流: 5分钟 (300s)
评论列表: 10分钟 (600s)
点赞状态: 30分钟 (1800s)
关注关系: 30分钟 (1800s)
热门内容: 10分钟 (600s)
统计数据: 30分钟 (1800s)
```

### 缓存键格式
```typescript
// 使用CacheConfig生成
import { CacheConfig } from '@/common/config/cache.config';

// 用户资料
CacheConfig.user.profile.key(userId)  // user:profile:${userId}

// 动态详情
CacheConfig.post.detail.key(postId)   // post:detail:${postId}

// Feed流
CacheConfig.post.feed.key(type, page, limit)  // post:feed:${type}:${page}:${limit}

// 评论列表
CacheConfig.comment.list.key(postId, page)    // comment:post:${postId}:${page}

// 点赞检查
CacheConfig.like.check.key(userId, targetType, targetId)

// 关注检查
CacheConfig.follow.check.key(followerId, followingId)
```

### 缓存失效
```typescript
// 使用CacheConfig清除
import { CacheConfig } from '@/common/config/cache.config';

// 动态更新
const patterns = CacheConfig.invalidation.postUpdate(postId, authorId);
await cacheFactory.delPattern(patterns);

// 评论创建
const patterns = CacheConfig.invalidation.commentUpdate(postId, commentId);
await cacheFactory.delPattern(patterns);

// 点赞
const patterns = CacheConfig.invalidation.likeUpdate(userId, targetType, targetId);
await cacheFactory.delPattern(patterns);

// 关注
const patterns = CacheConfig.invalidation.followUpdate(followerId, followingId);
await cacheFactory.delPattern(patterns);
```

## 🔍 查询优化速查

### 分页查询
```typescript
import { QueryOptimizer } from '@/common/utils/query-optimizer.util';

// 标准分页
const { skip, take, page, limit } = QueryOptimizer.optimizePagination(page, limit);
const posts = await prisma.post.findMany({
  skip,
  take,
  orderBy: { createdAt: 'desc' },
});

// 游标分页（推荐大数据量）
const { cursor, take, skip } = QueryOptimizer.optimizeCursorPagination(cursor, limit);
const posts = await prisma.post.findMany({
  cursor: cursor ? { id: cursor } : undefined,
  take,
  skip,
  orderBy: { createdAt: 'desc' },
});
const result = QueryOptimizer.processCursorResult(posts, limit);
```

### 性能监控
```typescript
import { QueryOptimizer } from '@/common/utils/query-optimizer.util';

// 查询性能监控
const result = await QueryOptimizer.withPerformanceMonitoring(
  'getPosts',
  async () => {
    return await prisma.post.findMany({...});
  },
  this.logger,
);
```

### 搜索优化
```typescript
import { QueryOptimizer } from '@/common/utils/query-optimizer.util';

// 全文搜索
const searchCondition = QueryOptimizer.optimizeSearch(searchTerm);
const posts = await prisma.post.findMany({
  where: {
    content: searchCondition,
  },
});
```

### LBS查询优化
```typescript
import { QueryOptimizer } from '@/common/utils/query-optimizer.util';

// 地理位置查询
const { lat, lng, radius } = QueryOptimizer.optimizeGeoQuery(lat, lng, radiusKm);
const users = await prisma.user.findMany({
  where: {
    lastLat: lat,
    lastLng: lng,
  },
});
```

## 📊 性能目标

### 响应时间
- Feed流查询: < 50ms
- 用户动态: < 30ms
- 评论列表: < 20ms
- 点赞操作: < 20ms
- 关注操作: < 30ms
- LBS查询: < 100ms

### 缓存命中率
- 用户资料: > 95%
- Feed流: > 80%
- 评论列表: > 85%
- 点赞状态: > 90%
- 关注关系: > 95%

### 并发能力
- QPS: > 5,000
- 并发用户: > 10,000
- API P95响应时间: < 200ms

## 🚫 性能陷阱

### ❌ 避免这些操作
```typescript
// ❌ 不要使用SELECT *
await prisma.post.findMany();  // 获取所有字段

// ✅ 只选择需要的字段
await prisma.post.findMany({
  select: { id: true, content: true, createdAt: true },
});

// ❌ 不要在循环中查询（N+1问题）
for (const post of posts) {
  const author = await prisma.user.findUnique({ where: { id: post.authorId } });
}

// ✅ 使用include预加载
await prisma.post.findMany({
  include: { author: true },
});

// ❌ 不要无限制分页
await prisma.post.findMany({ skip: 10000, take: 100 });

// ✅ 使用游标分页
await prisma.post.findMany({
  cursor: { id: lastPostId },
  take: 100,
});

// ❌ 不要过大的IN查询
await prisma.post.findMany({
  where: { id: { in: hugeArray } },  // 数组太大
});

// ✅ 限制IN查询大小
const ids = QueryOptimizer.optimizeInQuery(hugeArray, 1000);
await prisma.post.findMany({
  where: { id: { in: ids } },
});
```

## 🔧 部署清单

### 1. 数据库迁移
```bash
npx prisma migrate dev --name add_performance_indexes
npx prisma generate
```

### 2. Redis配置
```bash
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

### 3. 环境变量
```env
REDIS_HOST=localhost
REDIS_PORT=6379
ENABLE_QUERY_LOGGING=true
SLOW_QUERY_THRESHOLD=100
ENABLE_CACHE_MONITORING=true
```

## 📈 监控命令

### Redis监控
```bash
# 查看缓存命中率
redis-cli INFO stats | grep keyspace_hits
redis-cli INFO stats | grep keyspace_misses

# 查看内存使用
redis-cli INFO memory | grep used_memory_human

# 查看慢查询
redis-cli SLOWLOG GET 10
```

### PostgreSQL监控
```sql
-- 查看慢查询
SELECT * FROM pg_stat_statements 
WHERE mean_exec_time > 100 
ORDER BY mean_exec_time DESC LIMIT 20;

-- 查看索引使用
SELECT * FROM pg_stat_user_indexes 
WHERE idx_scan = 0;

-- 查看表大小
SELECT tablename, pg_size_pretty(pg_total_relation_size(tablename::text))
FROM pg_tables WHERE schemaname = 'public';
```

---

**快速查阅**: 遇到性能问题时，先查此文档！  
**最后更新**: 2025年11月25日
