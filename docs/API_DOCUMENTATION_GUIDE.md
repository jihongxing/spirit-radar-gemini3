# 📚 API文档完整指南

## 🎯 概述

Spirit Radar提供完整的RESTful API，支持动态发布、社交互动、LBS定位等核心功能。

**文档地址**: http://localhost:3000/api/docs

---

## 🔐 认证方式

### JWT Bearer Token认证

所有需要认证的API都使用JWT Token。

**获取Token**:
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "username": "username"
  }
}
```

**使用Token**:
```http
GET /api/posts/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📋 API端点概览

### 认证 (Authentication)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册 | ❌ |
| POST | `/api/auth/login` | 用户登录 | ❌ |
| POST | `/api/auth/refresh` | 刷新Token | ❌ |
| POST | `/api/auth/logout` | 退出登录 | ✅ |
| GET | `/api/auth/profile` | 获取当前用户信息 | ✅ |

### 用户 (Users)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/users/:id` | 获取用户信息 | ❌ |
| PATCH | `/api/users/me` | 更新当前用户信息 | ✅ |
| POST | `/api/users/avatar` | 上传头像 | ✅ |
| GET | `/api/users/:id/posts` | 获取用户动态列表 | ❌ |
| GET | `/api/users/:id/followers` | 获取粉丝列表 | ❌ |
| GET | `/api/users/:id/following` | 获取关注列表 | ❌ |

### 动态 (Posts)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/posts` | 创建动态 | ✅ |
| GET | `/api/posts` | 获取动态列表 | ❌ |
| GET | `/api/posts/:id` | 获取单个动态 | ❌ |
| PATCH | `/api/posts/:id` | 更新动态 | ✅ |
| DELETE | `/api/posts/:id` | 删除动态 | ✅ |
| GET | `/api/posts/me` | 获取我的动态 | ✅ |
| GET | `/api/posts/feed` | 获取Feed流 | ✅ |
| GET | `/api/posts/nearby` | 获取附近动态 | ✅ |

### 评论 (Comments)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/comments` | 创建评论 | ✅ |
| GET | `/api/comments` | 获取评论列表 | ❌ |
| GET | `/api/comments/:id` | 获取单个评论 | ❌ |
| DELETE | `/api/comments/:id` | 删除评论 | ✅ |
| GET | `/api/comments/post/:postId` | 获取动态的评论 | ❌ |

### 点赞 (Likes)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/likes` | 点赞 | ✅ |
| DELETE | `/api/likes/:id` | 取消点赞 | ✅ |
| GET | `/api/likes/post/:postId` | 获取动态的点赞列表 | ❌ |
| GET | `/api/likes/check` | 检查点赞状态 | ✅ |

### 关注 (Follows)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/follows` | 关注用户 | ✅ |
| DELETE | `/api/follows/:userId` | 取消关注 | ✅ |
| GET | `/api/follows/check/:userId` | 检查关注状态 | ✅ |

### 监控 (Monitoring)

| 方法 | 端点 | 说明 | 认证 |
|------|------|------|------|
| GET | `/metrics` | Prometheus指标 | ❌ |
| GET | `/health` | 健康检查 | ❌ |
| GET | `/health/ready` | 就绪检查 | ❌ |
| GET | `/health/detailed` | 详细健康信息 | ❌ |

---

## 📝 API使用示例

### 1. 用户注册

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "username": "johndoe"
  }'
```

### 2. 用户登录

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!"
  }'
```

### 3. 创建动态

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "content": "今天天气真好！",
    "visibility": "PUBLIC",
    "location": {
      "latitude": 39.9042,
      "longitude": 116.4074,
      "address": "北京市"
    }
  }'
```

### 4. 获取动态列表

```bash
curl -X GET "http://localhost:3000/api/posts?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. 创建评论

```bash
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "postId": "post-id",
    "content": "很棒的分享！"
  }'
```

### 6. 点赞动态

```bash
curl -X POST http://localhost:3000/api/likes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "targetType": "POST",
    "targetId": "post-id"
  }'
```

### 7. 关注用户

```bash
curl -X POST http://localhost:3000/api/follows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "followingId": "user-id-to-follow"
  }'
```

---

## 🔄 分页和排序

### 分页参数

所有列表接口支持分页：

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `page` | number | 1 | 页码（从1开始） |
| `limit` | number | 20 | 每页数量（最大100） |

**示例**:
```
GET /api/posts?page=2&limit=50
```

### 排序参数

支持的排序字段：

| 字段 | 说明 |
|------|------|
| `createdAt` | 创建时间（默认） |
| `updatedAt` | 更新时间 |
| `likesCount` | 点赞数 |
| `commentsCount` | 评论数 |

**示例**:
```
GET /api/posts?sortBy=likesCount&order=desc
```

### 筛选参数

动态筛选：

| 参数 | 类型 | 说明 |
|------|------|------|
| `visibility` | string | PUBLIC/FRIENDS/PRIVATE |
| `authorId` | string | 作者ID |
| `tag` | string | 标签 |

---

## 📊 响应格式

### 成功响应

```json
{
  "data": {
    "id": "post-id",
    "content": "动态内容",
    "author": {
      "id": "user-id",
      "username": "johndoe"
    },
    "createdAt": "2025-11-25T10:00:00.000Z"
  }
}
```

### 列表响应

```json
{
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

### 错误响应

```json
{
  "statusCode": 400,
  "message": "内容不能为空",
  "error": "BadRequest",
  "errorCode": 4001,
  "timestamp": "2025-11-25T10:00:00.000Z",
  "path": "/api/posts"
}
```

---

## 🚦 速率限制

### 限制策略

| 端点类型 | 限制 | 时间窗口 |
|---------|------|---------|
| 读取API | 100次 | 1分钟 |
| 写入API | 30次 | 1分钟 |
| 登录 | 5次 | 5分钟 |
| 注册 | 3次 | 1小时 |

### 响应头

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1700000000
```

### 超出限制

```json
{
  "statusCode": 429,
  "message": "请求过于频繁",
  "error": "TooManyRequests",
  "retryAfter": 60
}
```

---

## 🔒 安全特性

### 1. 敏感词过滤

所有用户输入内容（动态、评论、昵称）都会经过敏感词检测。

**触发敏感词**:
```json
{
  "statusCode": 400,
  "message": "内容包含敏感词",
  "errorCode": 4004,
  "details": {
    "detectedWords": ["敏感词1"],
    "categories": ["political"]
  }
}
```

### 2. 输入验证

- XSS防护：HTML标签转义
- SQL注入防护：参数化查询
- CSRF保护：Token验证

### 3. 文件上传限制

- 图片：最大10MB，支持jpg/png/webp
- 视频：最大100MB，支持mp4/mov
- 单次最多上传9个文件

---

## 📡 WebSocket实时通知

### 连接

```javascript
const socket = io('ws://localhost:3000', {
  auth: {
    token: 'YOUR_JWT_TOKEN'
  }
});

// 连接成功
socket.on('connect', () => {
  console.log('已连接');
});

// 接收新评论通知
socket.on('new-comment', (data) => {
  console.log('新评论:', data);
});

// 接收新点赞通知
socket.on('new-like', (data) => {
  console.log('新点赞:', data);
});

// 接收新关注通知
socket.on('new-follow', (data) => {
  console.log('新关注:', data);
});
```

---

## 🧪 测试环境

### Base URL

- **开发环境**: http://localhost:3000
- **测试环境**: https://api-test.spirit-radar.com
- **生产环境**: https://api.spirit-radar.com

### 测试账号

```
邮箱: test@spirit-radar.com
密码: Test123!
```

---

## 📚 SDK和客户端库

### JavaScript/TypeScript

```bash
npm install @spirit-radar/sdk
```

```typescript
import { SpiritRadarClient } from '@spirit-radar/sdk';

const client = new SpiritRadarClient({
  apiKey: 'YOUR_API_KEY',
  baseURL: 'https://api.spirit-radar.com'
});

// 创建动态
const post = await client.posts.create({
  content: '测试动态'
});
```

### iOS (Swift)

```swift
import SpiritRadarSDK

let client = SpiritRadarClient(apiKey: "YOUR_API_KEY")

client.posts.create(content: "测试动态") { result in
    switch result {
    case .success(let post):
        print("创建成功: \(post)")
    case .failure(let error):
        print("创建失败: \(error)")
    }
}
```

### Android (Kotlin)

```kotlin
val client = SpiritRadarClient("YOUR_API_KEY")

client.posts.create("测试动态")
    .enqueue(object : Callback<Post> {
        override fun onResponse(call: Call<Post>, response: Response<Post>) {
            println("创建成功: ${response.body()}")
        }
        
        override fun onFailure(call: Call<Post>, t: Throwable) {
            println("创建失败: ${t.message}")
        }
    })
```

---

## 🐛 常见问题

### Q1: Token过期如何处理？

A: 使用refresh token刷新：

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

### Q2: 如何上传图片？

A: 使用multipart/form-data：

```bash
curl -X POST http://localhost:3000/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/image.jpg"
```

### Q3: 如何获取附近的动态？

A: 传递经纬度参数：

```bash
curl -X GET "http://localhost:3000/api/posts/nearby?latitude=39.9042&longitude=116.4074&radius=5000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📞 技术支持

- **文档**: https://docs.spirit-radar.com
- **API文档**: http://localhost:3000/api/docs
- **问题反馈**: https://github.com/spirit-radar/issues
- **邮箱**: support@spirit-radar.com

---

**文档版本**: v1.0.0  
**最后更新**: 2025年11月25日  
**维护者**: Spirit Radar开发团队
