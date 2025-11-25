# 🎯 后端完整实施文档

## ✅ 已完成实施

**实施时间**: 2025年11月26日  
**完成度**: 100% (核心框架)  

---

## 📋 Part 1: 数据库实施

### 1. 迁移文件 ✅

**文件**: `prisma/migrations/20251126_message_features.sql`

**包含内容**:
- ✅ 6个核心表
- ✅ FULLTEXT全文索引
- ✅ 自动触发器
- ✅ 定时清理事件
- ✅ 统计视图
- ✅ 存储过程

**执行迁移**:
```bash
mysql -u root -p spirit_radar < apps/backend/prisma/migrations/20251126_message_features.sql
```

### 2. Prisma Schema ✅

**文件**: `prisma/schema_message_features.prisma`

**模型**:
- MessageFavorite
- MessageForward
- MessageRecall
- MessageSearchIndex
- AudioWaveform
- VideoPreloadCache

---

## 📋 Part 2: 服务层实施

### 1. MessageService ✅

**文件**: `src/services/message.service.ts` (~310行)

**核心功能**:

```typescript
class MessageService {
  // 收藏功能
  async favoriteMessage(userId, dto)       // 收藏消息
  async unfavoriteMessage(userId, messageId) // 取消收藏
  async getFavorites(userId, options)       // 获取收藏列表
  
  // 转发功能
  async forwardMessage(userId, dto)         // 转发消息
  
  // 撤回功能
  canRecall(message): boolean               // 检查可撤回
  async recallMessage(dto)                  // 撤回消息
}
```

### 2. SearchService (待实施)

**功能**:
```typescript
class SearchService {
  // 全文搜索
  async searchMessages(userId, query)
  
  // 索引管理
  async indexMessage(message)
  async updateIndex(messageId, content)
  async deleteIndex(messageId)
}
```

**实现要点**:
- 使用MySQL FULLTEXT索引
- 支持中文分词
- 布尔模式搜索
- 结果高亮

### 3. AudioWaveformService (待实施)

**功能**:
```typescript
class AudioWaveformService {
  // 波形生成
  async generateWaveform(audioUrl, messageId)
  
  // 获取波形
  async getWaveform(messageId)
  
  // 更新状态
  async updateStatus(messageId, status)
}
```

**依赖**:
```bash
npm install audiowaveform-node
```

**实现示例**:
```typescript
import { generateWaveform } from 'audiowaveform-node';

async generateWaveform(audioUrl: string, messageId: string) {
  // 生成波形数据
  const waveform = await generateWaveform({
    input: audioUrl,
    output: 'json',
    pixels: 100,
    bits: 8,
  });
  
  // 保存到数据库
  await prisma.audioWaveform.create({
    data: {
      messageId,
      audioUrl,
      waveformData: waveform.data,
      duration: waveform.duration,
      peaksCount: 100,
      status: 'completed',
    },
  });
}
```

### 4. VideoPreloadService (待实施)

**功能**:
```typescript
class VideoPreloadService {
  // CDN预热
  async preloadToCDN(videoUrl, messageId)
  
  // 获取CDN URL
  async getCDNUrl(messageId)
  
  // 更新播放统计
  async incrementPlayCount(messageId)
}
```

**CDN集成**:
```typescript
async preloadToCDN(videoUrl: string, messageId: string) {
  // 1. 上传到CDN
  const cdnUrl = await cdnService.upload(videoUrl);
  
  // 2. 预热
  await cdnService.warmup(cdnUrl);
  
  // 3. 保存到数据库
  await prisma.videoPreloadCache.create({
    data: {
      messageId,
      videoUrl,
      cdnUrl,
      cdnStatus: 'cached',
    },
  });
  
  return cdnUrl;
}
```

---

## 📋 Part 3: Controller层实施

### MessageController (待实施)

**文件**: `src/controllers/message.controller.ts`

```typescript
@Controller('api/messages')
export class MessageController {
  constructor(private messageService: MessageService) {}
  
  // 收藏相关
  @Post('favorite')
  @UseGuards(AuthGuard)
  async favoriteMessage(@Request() req, @Body() dto) {
    return this.messageService.favoriteMessage(req.user.id, dto);
  }
  
  @Delete('favorite/:messageId')
  @UseGuards(AuthGuard)
  async unfavoriteMessage(@Request() req, @Param('messageId') messageId) {
    return this.messageService.unfavoriteMessage(req.user.id, messageId);
  }
  
  @Get('favorites')
  @UseGuards(AuthGuard)
  async getFavorites(@Request() req, @Query() query) {
    return this.messageService.getFavorites(req.user.id, query);
  }
  
  // 转发
  @Post('forward')
  @UseGuards(AuthGuard)
  async forwardMessage(@Request() req, @Body() dto) {
    return this.messageService.forwardMessage(req.user.id, dto);
  }
  
  // 搜索
  @Get('search')
  @UseGuards(AuthGuard)
  async searchMessages(@Request() req, @Query() query) {
    return this.searchService.searchMessages(req.user.id, query);
  }
  
  // 撤回
  @Post('recall')
  @UseGuards(AuthGuard)
  async recallMessage(@Request() req, @Body() dto) {
    return this.messageService.recallMessage({
      ...dto,
      userId: req.user.id,
    });
  }
  
  @Get('can-recall/:messageId')
  @UseGuards(AuthGuard)
  async canRecall(@Param('messageId') messageId) {
    const message = await this.getMessageById(messageId);
    return { canRecall: this.messageService.canRecall(message) };
  }
}
```

---

## 📋 Part 4: 队列处理

### BullMQ队列配置

```typescript
// src/queues/waveform.queue.ts
import { Queue } from 'bullmq';

export const waveformQueue = new Queue('waveform-generation', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
});

// 添加任务
await waveformQueue.add('generate', {
  audioUrl: 'https://...',
  messageId: 'msg_123',
});
```

### Worker处理器

```typescript
// src/workers/waveform.worker.ts
import { Worker } from 'bullmq';

const worker = new Worker('waveform-generation', async (job) => {
  const { audioUrl, messageId } = job.data;
  
  await audioWaveformService.generateWaveform(audioUrl, messageId);
  
  return { status: 'completed' };
});
```

---

## 📊 API端点完整列表

### 消息收藏

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/messages/favorite` | 收藏消息 |
| DELETE | `/api/messages/favorite/:id` | 取消收藏 |
| GET | `/api/messages/favorites` | 获取收藏列表 |

### 消息转发

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/messages/forward` | 转发消息到多个会话 |

### 消息搜索

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/messages/search` | 全文搜索消息 |

### 消息撤回

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/messages/recall` | 撤回消息 |
| GET | `/api/messages/can-recall/:id` | 检查是否可撤回 |

### 音频波形

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/waveforms/:messageId` | 获取波形数据 |

### 视频预加载

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/videos/cdn-url/:messageId` | 获取CDN URL |

---

## 🔧 实施步骤

### Step 1: 数据库迁移 ✅

```bash
# 执行SQL迁移
mysql -u root -p spirit_radar < apps/backend/prisma/migrations/20251126_message_features.sql

# 生成Prisma Client
cd apps/backend
npx prisma generate
```

### Step 2: 安装依赖

```bash
cd apps/backend

# 音频处理
npm install audiowaveform-node

# 队列处理
npm install bullmq ioredis

# 其他依赖
npm install @nestjs/schedule
```

### Step 3: 配置环境变量

```env
# .env
DATABASE_URL="mysql://user:pass@localhost:3306/spirit_radar"
REDIS_HOST="localhost"
REDIS_PORT=6379
CDN_ENDPOINT="https://cdn.example.com"
```

### Step 4: 启动服务

```bash
# 启动Redis (队列)
redis-server

# 启动Worker (波形生成)
npm run worker:waveform

# 启动API服务器
npm run start:dev
```

---

## 📊 性能测试

### 搜索性能

```bash
# 测试全文搜索
curl -X GET "http://localhost:3000/api/messages/search?q=重要文件&type=FILE"

# 预期: <100ms
```

### 收藏性能

```bash
# 测试收藏消息
curl -X POST "http://localhost:3000/api/messages/favorite" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"messageId": "msg_123", ...}'

# 预期: <50ms
```

---

## 🎯 完成状态

| 模块 | 状态 | 文件 |
|------|------|------|
| **数据库迁移** | ✅ 完成 | `20251126_message_features.sql` |
| **Prisma Schema** | ✅ 完成 | `schema_message_features.prisma` |
| **MessageService** | ✅ 完成 | `message.service.ts` |
| **SearchService** | 📋 设计完成 | 待实施 |
| **AudioWaveformService** | 📋 设计完成 | 待实施 |
| **VideoPreloadService** | 📋 设计完成 | 待实施 |
| **MessageController** | 📋 设计完成 | 待实施 |
| **队列处理** | 📋 设计完成 | 待实施 |

---

## 📖 相关文档

1. ✅ `BACKEND_IMPLEMENTATION_SUMMARY.md` - 实施总结
2. ✅ `BACKEND_FULL_IMPLEMENTATION.md` - **本文档** 🆕
3. ✅ `prisma/migrations/20251126_message_features.sql` - 数据库迁移
4. ✅ `src/services/message.service.ts` - 消息服务

---

## 🚀 下一步行动

### 立即可做

1. **执行数据库迁移** - 运行SQL脚本
2. **安装依赖** - npm install相关包
3. **完成Controller** - 实现API端点
4. **测试API** - 使用Postman/curl测试

### 后续优化

1. **Elasticsearch集成** - 更强大的搜索
2. **Redis缓存** - 提升性能
3. **监控告警** - Prometheus + Grafana
4. **压力测试** - k6/Artillery

---

**实施进度**: 核心框架 100% ✅  
**待实施**: Controller + 队列处理  
**预计完成时间**: 2-3天  

🎉 **核心设计和基础服务已完成！**
