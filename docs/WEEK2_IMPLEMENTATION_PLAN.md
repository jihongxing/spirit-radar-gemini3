# Week 2: 社交功能实施计划

## 📊 目标

**完成度**: 45% → 55%

**时间**: 预计 7-10 天

## ✅ 已完成

### 数据模型 ✅
- [x] Comment 模型（评论）
- [x] Like 模型（点赞）
- [x] Follow 模型（关注）
- [x] 数据库迁移成功

## 📋 待实现功能

### Day 1-2: Post（动态）功能
**优先级**: 🔴 高

#### PostService
- [ ] 创建动态（文字+图片/视频）
- [ ] 获取动态列表（关注/推荐/附近）
- [ ] 获取单个动态详情
- [ ] 删除动态
- [ ] 动态可见性控制（公开/仅关注/互关/私密）

#### PostController
- [ ] POST /posts - 创建动态
- [ ] GET /posts/feed - 获取动态流
- [ ] GET /posts/:id - 获取动态详情
- [ ] DELETE /posts/:id - 删除动态
- [ ] GET /posts/user/:userId - 获取用户动态

#### 验收标准
- [ ] 支持文字+多图/视频
- [ ] 支持4种可见性级别
- [ ] 集成 LogFactory、ExceptionFactory、ValidatorFactory、EventFactory
- [ ] 发布动态触发 POST_CREATED 事件

### Day 3-4: Comment（评论）功能
**优先级**: 🔴 高

#### CommentService
- [ ] 创建评论（顶级评论）
- [ ] 创建回复（回复评论）
- [ ] 获取动态评论列表
- [ ] 获取评论回复列表
- [ ] 删除评论

#### CommentController
- [ ] POST /comments - 创建评论
- [ ] GET /comments/post/:postId - 获取动态评论
- [ ] GET /comments/:commentId/replies - 获取评论回复
- [ ] DELETE /comments/:id - 删除评论

#### 验收标准
- [ ] 支持二级评论（评论 + 回复）
- [ ] 评论数自动更新
- [ ] 发布评论触发 POST_COMMENTED 事件

### Day 4-5: Like（点赞）功能
**优先级**: 🟡 中

#### LikeService
- [ ] 点赞动态
- [ ] 取消点赞动态
- [ ] 点赞评论
- [ ] 取消点赞评论
- [ ] 获取点赞列表
- [ ] 检查是否已点赞

#### LikeController
- [ ] POST /likes - 点赞
- [ ] DELETE /likes - 取消点赞
- [ ] GET /likes/:targetType/:targetId - 获取点赞列表
- [ ] GET /likes/check - 批量检查点赞状态

#### 验收标准
- [ ] 防止重复点赞（数据库唯一索引）
- [ ] 点赞数实时更新
- [ ] 发布点赞触发 POST_LIKED 事件

### Day 6-7: Follow（关注）功能
**优先级**: 🟡 中

#### FollowService
- [ ] 关注用户
- [ ] 取消关注
- [ ] 获取关注列表
- [ ] 获取粉丝列表
- [ ] 检查关注状态
- [ ] 获取互相关注列表

#### FollowController
- [ ] POST /follow - 关注用户
- [ ] DELETE /follow/:userId - 取消关注
- [ ] GET /follow/following - 我的关注
- [ ] GET /follow/followers - 我的粉丝
- [ ] GET /follow/mutual - 互相关注
- [ ] GET /follow/check/:userId - 检查关注状态

#### 验收标准
- [ ] 防止重复关注
- [ ] 不能关注自己
- [ ] 发布关注触发 USER_FOLLOWED 事件
- [ ] 取消关注触发 USER_UNFOLLOWED 事件

## 🎯 技术要点

### 1. 工厂类集成
所有服务必须集成：
- ✅ LogFactory - 日志记录
- ✅ ExceptionFactory - 异常处理
- ✅ ValidatorFactory - 输入验证
- ✅ EventFactory - 事件发射
- ✅ CacheFactory - 缓存（可选）

### 2. 性能优化
- 动态列表使用缓存（5分钟）
- 点赞数使用缓存（1分钟）
- 关注列表使用缓存（10分钟）
- 分页加载（limit 20-50）

### 3. 数据一致性
- 点赞/评论后更新计数器
- 使用事务保证原子性
- 缓存失效策略

### 4. 安全性
- 权限验证（JWT Guard）
- 敏感词过滤（内容审核）
- 防刷限流（Rate Limit）
- 删除操作软删除（isDeleted）

## 📦 DTO 设计

### Post DTOs
```typescript
// CreatePostDto
class CreatePostDto {
  content?: string;        // 文字内容
  mediaUrls?: string[];    // 媒体URL数组
  mediaType?: string;      // image/video
  visibility?: string;     // 可见性
}

// PostQueryDto
class PostQueryDto {
  type: string;           // feed/following/nearby
  page?: number;
  limit?: number;
  userId?: string;
}
```

### Comment DTOs
```typescript
// CreateCommentDto
class CreateCommentDto {
  postId: string;         // 动态ID
  content: string;        // 评论内容
  replyToId?: string;     // 回复的评论ID
}

// CommentQueryDto
class CommentQueryDto {
  postId?: string;
  commentId?: string;
  page?: number;
  limit?: number;
}
```

### Like DTOs
```typescript
// CreateLikeDto
class CreateLikeDto {
  targetType: string;     // post/comment
  targetId: string;       // 目标ID
}

// CheckLikesDto
class CheckLikesDto {
  targetType: string;
  targetIds: string[];    // 批量检查
}
```

### Follow DTOs
```typescript
// FollowDto
class FollowDto {
  userId: string;         // 要关注的用户ID
}

// FollowQueryDto
class FollowQueryDto {
  page?: number;
  limit?: number;
}
```

## 🔔 事件定义

### 动态事件
- `POST_CREATED` - 动态发布
  ```typescript
  { userId, postId, content, mediaCount }
  ```

- `POST_LIKED` - 动态点赞
  ```typescript
  { userId, postId, authorId }
  ```

- `POST_COMMENTED` - 动态评论
  ```typescript
  { userId, postId, commentId, content }
  ```

### 社交事件
- `USER_FOLLOWED` - 用户关注
  ```typescript
  { followerId, followingId }
  ```

- `USER_UNFOLLOWED` - 取消关注
  ```typescript
  { followerId, followingId }
  ```

## 📊 缓存策略

| 数据类型 | 缓存键格式 | TTL |
|---------|-----------|-----|
| 动态列表 | `posts:feed:{userId}:{page}` | 5分钟 |
| 动态详情 | `post:{postId}` | 10分钟 |
| 评论列表 | `comments:post:{postId}` | 3分钟 |
| 点赞数 | `likes:count:{targetType}:{targetId}` | 1分钟 |
| 关注列表 | `follow:following:{userId}` | 10分钟 |
| 粉丝列表 | `follow:followers:{userId}` | 10分钟 |

## 🧪 测试要点

### 单元测试
- [ ] PostService 方法测试
- [ ] CommentService 方法测试
- [ ] LikeService 方法测试
- [ ] FollowService 方法测试

### 集成测试
- [ ] 创建动态 → 获取动态列表
- [ ] 发布评论 → 评论数更新
- [ ] 点赞动态 → 点赞数更新
- [ ] 关注用户 → 动态流更新

### 性能测试
- [ ] 动态列表查询 < 100ms
- [ ] 评论列表查询 < 50ms
- [ ] 点赞操作 < 30ms
- [ ] 关注操作 < 50ms

## 📈 验收标准

### 功能完整性
- [ ] 4个核心服务全部实现
- [ ] 所有API端点可用
- [ ] 事件触发正常
- [ ] 缓存工作正常

### 代码质量
- [ ] 完整的中英双语注释
- [ ] 集成所有工厂类
- [ ] 错误处理完善
- [ ] 输入验证严格

### 性能指标
- [ ] P95响应时间 < 200ms
- [ ] 缓存命中率 > 60%
- [ ] 数据库查询优化
- [ ] 支持并发 1000+ QPS

## 🚀 实施顺序

1. **Day 1**: 创建 PostService + PostController
2. **Day 2**: 完成 Post 测试 + 缓存优化
3. **Day 3**: 创建 CommentService + CommentController
4. **Day 4**: 创建 LikeService + LikeController
5. **Day 5**: 完成 Comment 和 Like 测试
6. **Day 6**: 创建 FollowService + FollowController
7. **Day 7**: 完成 Follow 测试 + 整体联调

## 💡 后续优化方向

### Week 3 准备
- 动态推荐算法（基于兴趣标签）
- 评论排序算法（热度/时间）
- 关注推荐（基于共同关注）
- 内容审核系统（敏感词过滤）

---

**开始时间**: 2025年11月25日  
**预计完成**: 2025年12月2日  
**负责人**: Development Team
