# 📡 消息功能API测试指南

## ✅ 已实现的API端点

### 基础信息

- **基础URL**: `http://localhost:3000`
- **认证方式**: Header `x-user-id` (开发测试用) 或 JWT Token
- **Content-Type**: `application/json`

---

## 🎯 API端点列表

### 1. 消息收藏API

#### 1.1 收藏消息
```http
POST /api/messages/favorite
Content-Type: application/json
x-user-id: user_123

{
  "messageId": "msg_001",
  "messageType": "TEXT",
  "messageContent": "这是一条重要的消息",
  "conversationId": "conv_123",
  "senderId": "user_456",
  "senderName": "张三",
  "category": "work",
  "tags": ["重要", "项目"],
  "notes": "需要跟进"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "fav_123",
    "userId": "user_123",
    "messageId": "msg_001",
    "messageType": "TEXT",
    "category": "work",
    "tags": ["重要", "项目"],
    "createdAt": "2025-11-26T00:00:00Z"
  },
  "message": "收藏成功"
}
```

#### 1.2 取消收藏
```http
DELETE /api/messages/favorite/:messageId
x-user-id: user_123
```

**示例**:
```bash
curl -X DELETE http://localhost:3000/api/messages/favorite/msg_001 \
  -H "x-user-id: user_123"
```

**响应**:
```json
{
  "success": true,
  "message": "取消收藏成功"
}
```

#### 1.3 获取收藏列表
```http
GET /api/messages/favorites?category=work&tags=重要&limit=20&offset=0
x-user-id: user_123
```

**查询参数**:
- `category` (可选): 分类筛选 (work, life, study)
- `tags` (可选): 标签筛选，多个用逗号分隔
- `limit` (可选): 每页数量，默认20
- `offset` (可选): 偏移量，默认0

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "fav_001",
      "messageId": "msg_001",
      "messageType": "TEXT",
      "messageContent": "重要消息",
      "category": "work",
      "tags": ["重要", "项目"],
      "createdAt": "2025-11-26T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 100,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

---

### 2. 消息转发API

#### 2.1 转发消息
```http
POST /api/messages/forward
Content-Type: application/json
x-user-id: user_123

{
  "messageId": "msg_002",
  "conversationIds": [
    "conv_456",
    "conv_789",
    "conv_012"
  ]
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "success": 3,
    "failed": 0
  },
  "message": "成功转发到 3 个会话"
}
```

---

### 3. 消息撤回API

#### 3.1 撤回消息
```http
POST /api/messages/recall
Content-Type: application/json
x-user-id: user_123

{
  "messageId": "msg_003",
  "conversationId": "conv_123",
  "reason": "发错了"
}
```

**响应**:
```json
{
  "success": true,
  "message": "撤回成功"
}
```

#### 3.2 检查是否可撤回
```http
GET /api/messages/can-recall/:messageId
x-user-id: user_123
```

**响应**:
```json
{
  "success": true,
  "data": {
    "canRecall": true,
    "timeLeft": 120
  }
}
```

---

### 4. 消息搜索API

#### 4.1 搜索消息
```http
GET /api/messages/search?query=重要&conversationId=conv_123&messageTypes=TEXT,FILE
x-user-id: user_123
```

**查询参数**:
- `query`: 搜索关键词
- `conversationId` (可选): 限定会话
- `messageTypes` (可选): 消息类型，多个用逗号分隔
- `startDate` (可选): 开始日期
- `endDate` (可选): 结束日期
- `limit` (可选): 每页数量
- `offset` (可选): 偏移量

**响应** (开发中):
```json
{
  "success": true,
  "data": {
    "messages": [],
    "total": 0,
    "hasMore": false
  },
  "message": "搜索功能开发中"
}
```

---

### 5. 统计API

#### 5.1 获取收藏统计
```http
GET /api/messages/favorites/stats
x-user-id: user_123
```

**响应** (开发中):
```json
{
  "success": true,
  "data": {
    "totalFavorites": 0,
    "byType": {},
    "byCategory": {}
  },
  "message": "统计功能开发中"
}
```

---

## 🧪 使用curl测试

### 1. 收藏消息

```bash
curl -X POST http://localhost:3000/api/messages/favorite \
  -H "Content-Type: application/json" \
  -H "x-user-id: user_123" \
  -d '{
    "messageId": "msg_001",
    "messageType": "TEXT",
    "messageContent": "重要的会议纪要",
    "conversationId": "conv_123",
    "senderId": "user_456",
    "senderName": "张三",
    "category": "work",
    "tags": ["重要", "会议"]
  }'
```

### 2. 获取收藏列表

```bash
curl http://localhost:3000/api/messages/favorites?category=work&limit=10 \
  -H "x-user-id: user_123"
```

### 3. 转发消息

```bash
curl -X POST http://localhost:3000/api/messages/forward \
  -H "Content-Type: application/json" \
  -H "x-user-id: user_123" \
  -d '{
    "messageId": "msg_002",
    "conversationIds": ["conv_456", "conv_789"]
  }'
```

### 4. 撤回消息

```bash
curl -X POST http://localhost:3000/api/messages/recall \
  -H "Content-Type: application/json" \
  -H "x-user-id: user_123" \
  -d '{
    "messageId": "msg_003",
    "conversationId": "conv_123",
    "reason": "发错了"
  }'
```

---

## 🔧 使用Postman测试

### 1. 创建环境变量

```
BASE_URL = http://localhost:3000
USER_ID = user_123
```

### 2. 创建Collection

**Collection名称**: Spirit Radar - Message API

### 3. 添加请求

#### Headers (全局)
```
Content-Type: application/json
x-user-id: {{USER_ID}}
```

#### 请求列表
1. 收藏消息 - POST {{BASE_URL}}/api/messages/favorite
2. 取消收藏 - DELETE {{BASE_URL}}/api/messages/favorite/:messageId
3. 获取收藏 - GET {{BASE_URL}}/api/messages/favorites
4. 转发消息 - POST {{BASE_URL}}/api/messages/forward
5. 撤回消息 - POST {{BASE_URL}}/api/messages/recall
6. 检查撤回 - GET {{BASE_URL}}/api/messages/can-recall/:messageId

---

## 📊 测试数据

### 用户数据
```
user_123 - 测试用户1
user_456 - 测试用户2（发送者）
user_789 - 测试用户3
```

### 会话数据
```
conv_123 - 主测试会话
conv_456 - 转发目标会话1
conv_789 - 转发目标会话2
```

### 消息数据
```
msg_001 - 文本消息
msg_002 - 图片消息
msg_003 - 视频消息
```

---

## ⚠️ 错误处理

### 常见错误

#### 401 未授权
```json
{
  "statusCode": 401,
  "message": "未授权访问"
}
```
**解决**: 添加 `x-user-id` Header

#### 400 参数错误
```json
{
  "statusCode": 400,
  "message": "消息已收藏"
}
```
**解决**: 检查请求参数

#### 500 服务器错误
```json
{
  "statusCode": 500,
  "message": "收藏失败"
}
```
**解决**: 检查服务器日志

---

## 🚀 启动服务器

```bash
cd apps/backend
npm run start:dev
```

服务器运行在: `http://localhost:3000`

---

## 📝 注意事项

1. **认证**: 当前使用 `x-user-id` Header进行简单认证，生产环境需要使用JWT
2. **参数验证**: 使用class-validator进行DTO验证
3. **错误处理**: 所有错误都会返回统一格式的JSON响应
4. **分页**: 默认每页20条，最大100条
5. **标签**: 多个标签用逗号分隔传递

---

## 🔗 相关文档

- [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) - 数据库迁移指南
- [BACKEND_FULL_IMPLEMENTATION.md](../docs/BACKEND_FULL_IMPLEMENTATION.md) - 完整实施文档
- [Message Service](./src/services/message.service.ts) - 业务逻辑
- [Message Controller](./src/controllers/message.controller.ts) - API控制器

---

**测试愉快！** 🎉
