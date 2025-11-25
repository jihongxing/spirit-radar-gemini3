# 🚀 数据库迁移和MessageService使用指南

## 📋 目录

1. [执行数据库迁移](#执行数据库迁移)
2. [使用MessageService](#使用messageservice)
3. [API端点说明](#api端点说明)
4. [常见问题](#常见问题)

---

## 执行数据库迁移

### 方式1: 使用PowerShell脚本（推荐）

```powershell
cd apps\backend
.\scripts\run-migration.ps1
```

脚本会提示你：
- 输入MySQL密码
- 确认是否执行迁移
- 显示迁移结果

### 方式2: 手动执行SQL

```powershell
# 1. 登录MySQL
mysql -u root -p spirit_radar

# 2. 执行迁移文件
source prisma/migrations/20251126_message_features.sql

# 或使用管道
Get-Content prisma\migrations\20251126_message_features.sql | mysql -u root -p spirit_radar
```

### 方式3: 使用MySQL Workbench

1. 打开MySQL Workbench
2. 连接到数据库
3. 打开文件: `prisma/migrations/20251126_message_features.sql`
4. 点击执行（⚡️图标）

### 验证迁移

```sql
-- 检查表是否创建成功
SHOW TABLES LIKE 'message_%';

-- 应该看到：
-- message_favorites
-- message_forwards
-- message_recalls
-- message_search_index

SHOW TABLES LIKE '%waveforms';
-- audio_waveforms

SHOW TABLES LIKE 'video_%';
-- video_preload_cache
```

### 生成Prisma Client

```bash
cd apps/backend
npx prisma generate
```

---

## 使用MessageService

### 快速开始

```typescript
import { PrismaClient } from '@prisma/client';
import { MessageService } from './services/message.service';

const prisma = new PrismaClient();
const messageService = new MessageService(prisma);
```

### 1. 收藏消息

```typescript
// 收藏一条消息
const favorite = await messageService.favoriteMessage('user_123', {
  messageId: 'msg_001',
  messageType: 'TEXT',
  messageContent: '重要的会议纪要',
  conversationId: 'conv_123',
  senderId: 'user_456',
  senderName: '张三',
  category: 'work',        // 分类：work, life, study
  tags: ['重要', '会议'],  // 自定义标签
  notes: '下周一需要跟进',  // 备注
});

console.log('收藏ID:', favorite.id);
```

### 2. 获取收藏列表

```typescript
// 获取所有收藏
const allFavorites = await messageService.getFavorites('user_123', {
  limit: 20,
  offset: 0,
});

console.log('总数:', allFavorites.total);
console.log('收藏:', allFavorites.favorites);

// 按分类筛选
const workFavorites = await messageService.getFavorites('user_123', {
  category: 'work',
  limit: 20,
});

// 按标签筛选
const importantFavorites = await messageService.getFavorites('user_123', {
  tags: ['重要'],
  limit: 20,
});
```

### 3. 取消收藏

```typescript
await messageService.unfavoriteMessage('user_123', 'msg_001');
console.log('取消收藏成功');
```

### 4. 转发消息

```typescript
// 转发到多个会话
const result = await messageService.forwardMessage('user_123', {
  messageId: 'msg_002',
  conversationIds: [
    'conv_456',
    'conv_789',
    'conv_012',
  ],
});

console.log('成功:', result.success);
console.log('失败:', result.failed);
```

### 5. 撤回消息

```typescript
// 检查是否可撤回（3分钟内）
const message = await getMessageById('msg_003');
const canRecall = messageService.canRecall(message);

if (canRecall) {
  // 撤回消息
  await messageService.recallMessage({
    messageId: 'msg_003',
    conversationId: 'conv_123',
    userId: 'user_123',
    reason: '发错了',
  });
  console.log('撤回成功');
} else {
  console.log('超过撤回时限（3分钟）');
}
```

---

## 运行示例代码

### 运行所有示例

```bash
cd apps/backend
npx ts-node src/examples/message-service-demo.ts
```

### 运行单个示例

```bash
# 示例1: 收藏消息
npx ts-node src/examples/message-service-demo.ts 1

# 示例2: 获取收藏列表
npx ts-node src/examples/message-service-demo.ts 2

# 示例7: 批量收藏
npx ts-node src/examples/message-service-demo.ts 7
```

---

## API端点说明

### 消息收藏API

```
POST   /api/messages/favorite          收藏消息
DELETE /api/messages/favorite/:id      取消收藏
GET    /api/messages/favorites         获取收藏列表
```

**收藏消息请求**:
```json
POST /api/messages/favorite
{
  "messageId": "msg_001",
  "messageType": "TEXT",
  "messageContent": "消息内容",
  "conversationId": "conv_123",
  "senderId": "user_456",
  "senderName": "张三",
  "category": "work",
  "tags": ["重要", "项目"],
  "notes": "备注信息"
}
```

**获取收藏列表请求**:
```
GET /api/messages/favorites?category=work&tags=重要&limit=20&offset=0
```

**响应**:
```json
{
  "favorites": [
    {
      "id": "fav_001",
      "messageId": "msg_001",
      "messageType": "TEXT",
      "messageContent": "消息内容",
      "category": "work",
      "tags": ["重要", "项目"],
      "createdAt": "2025-11-26T00:00:00Z"
    }
  ],
  "total": 10,
  "hasMore": false
}
```

### 消息转发API

```
POST /api/messages/forward             转发消息
```

**请求**:
```json
POST /api/messages/forward
{
  "messageId": "msg_002",
  "conversationIds": ["conv_456", "conv_789"]
}
```

**响应**:
```json
{
  "success": 2,
  "failed": 0
}
```

### 消息撤回API

```
POST /api/messages/recall              撤回消息
GET  /api/messages/can-recall/:id      检查可撤回
```

**撤回请求**:
```json
POST /api/messages/recall
{
  "messageId": "msg_003",
  "conversationId": "conv_123",
  "reason": "发错了"
}
```

**检查可撤回**:
```
GET /api/messages/can-recall/msg_003
```

**响应**:
```json
{
  "canRecall": true
}
```

---

## 常见问题

### Q1: 迁移失败怎么办？

**A:** 检查以下几点：
1. MySQL版本 >= 8.0
2. 数据库已创建（`spirit_radar`）
3. 用户有足够权限
4. 表不存在冲突

### Q2: Prisma Client未生成？

**A:** 运行：
```bash
cd apps/backend
npx prisma generate
```

### Q3: 如何回滚迁移？

**A:** 删除创建的表：
```sql
DROP TABLE IF EXISTS message_favorites;
DROP TABLE IF EXISTS message_forwards;
DROP TABLE IF EXISTS message_recalls;
DROP TABLE IF EXISTS message_search_index;
DROP TABLE IF EXISTS audio_waveforms;
DROP TABLE IF EXISTS video_preload_cache;

-- 删除视图
DROP VIEW IF EXISTS v_user_favorite_stats;

-- 删除触发器
DROP TRIGGER IF EXISTS tr_message_insert_search_index;

-- 删除事件
DROP EVENT IF EXISTS evt_daily_cleanup;

-- 删除存储过程
DROP PROCEDURE IF EXISTS sp_cleanup_expired_data;
```

### Q4: 如何查看收藏统计？

**A:** 使用统计视图：
```sql
SELECT * FROM v_user_favorite_stats WHERE user_id = 'user_123';
```

### Q5: 全文搜索如何使用？

**A:** 
```sql
-- 布尔模式搜索
SELECT * FROM message_search_index
WHERE MATCH(content_text, content_keywords) 
      AGAINST('重要 文件' IN BOOLEAN MODE)
AND user_id = 'user_123'
ORDER BY message_time DESC
LIMIT 20;
```

### Q6: 如何手动清理过期数据？

**A:**
```sql
CALL sp_cleanup_expired_data();
```

---

## 性能优化建议

### 1. 索引优化

```sql
-- 查看索引使用情况
EXPLAIN SELECT * FROM message_favorites 
WHERE user_id = 'user_123' AND category = 'work';

-- 添加额外索引（如需）
CREATE INDEX idx_user_category ON message_favorites(user_id, category);
```

### 2. 分页查询

```typescript
// 使用limit和offset进行分页
const page = 1;
const pageSize = 20;
const offset = (page - 1) * pageSize;

const favorites = await messageService.getFavorites('user_123', {
  limit: pageSize,
  offset: offset,
});
```

### 3. 批量操作

```typescript
// 使用Promise.all并行处理
const messages = [...]; // 多条消息
await Promise.all(
  messages.map(msg => 
    messageService.favoriteMessage('user_123', msg)
  )
);
```

---

## 下一步

1. ✅ 执行数据库迁移
2. ✅ 运行示例代码
3. 📋 实现Controller层
4. 📋 集成到现有API
5. 📋 添加单元测试

---

**需要帮助？**
- 查看: `docs/BACKEND_FULL_IMPLEMENTATION.md`
- 示例: `src/examples/message-service-demo.ts`
- API文档: `docs/BACKEND_IMPLEMENTATION_SUMMARY.md`
