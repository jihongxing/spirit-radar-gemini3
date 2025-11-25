# 🔐 敏感词管理系统 - 完整指南

## 📋 目录

1. [系统概述](#系统概述)
2. [架构设计](#架构设计)
3. [配置文件管理](#配置文件管理)
4. [API接口](#api接口)
5. [集成使用](#集成使用)
6. [最佳实践](#最佳实践)

---

## 系统概述

### 核心特性

✅ **按类别分类管理** - 政治、色情、暴力、赌博等7大类别  
✅ **动态配置加载** - 从JSON配置文件读取，无需修改代码  
✅ **热更新支持** - 运行时重新加载配置，无需重启服务  
✅ **分类检测** - 可按类别检测敏感词，便于定向处理  
✅ **DFA算法优化** - 支持大规模敏感词库的高效检测  
✅ **管理API** - 提供完整的管理接口  

### 文件结构

```
apps/backend/
├── config/
│   ├── sensitive-words.json      # 敏感词配置文件
│   └── README.md                  # 配置文件使用说明
├── src/common/security/
│   ├── sensitive-word.filter.ts              # 敏感词过滤器（核心）
│   ├── sensitive-word-admin.controller.ts    # 管理API控制器
│   ├── security.module.ts                    # 安全模块
│   ├── input-sanitizer.ts                    # 输入消毒器
│   └── security.config.ts                    # 安全配置
└── docs/
    └── SENSITIVE_WORD_MANAGEMENT.md          # 本文档
```

---

## 架构设计

### 组件交互图

```
┌─────────────────┐
│   用户输入      │
└────────┬────────┘
         │
         ↓
┌─────────────────────────────────┐
│   InputSanitizer                │
│   - XSS防护                     │
│   - SQL注入检测                 │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│   SensitiveWordFilter            │
│   ┌─────────────────────────┐   │
│   │  loadFromFile()         │   │ ← config/sensitive-words.json
│   │  ↓                      │   │
│   │  sensitiveWords: Set    │   │
│   │  categorizedWords: Map  │   │
│   └─────────────────────────┘   │
│                                  │
│   核心方法:                      │
│   - containsSensitiveWord()     │
│   - filterSensitiveWords()      │
│   - detectByCategory()          │
│   - validateText()              │
│   - reloadSensitiveWords()      │
└─────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│   业务逻辑                       │
│   - PostService                 │
│   - CommentService              │
│   - UserService                 │
└─────────────────────────────────┘
```

### 数据流程

```
1. 系统启动
   ↓
2. SensitiveWordFilter.onModuleInit()
   ↓
3. loadSensitiveWordsFromFile()
   ↓
4. 读取 config/sensitive-words.json
   ↓
5. 解析并加载到内存 (Set/Map)
   ↓
6. 准备就绪，开始处理请求

运行时:
用户输入 → 业务Service → SensitiveWordFilter → 检测/过滤 → 返回结果
```

---

## 配置文件管理

### 配置文件位置

```
apps/backend/config/sensitive-words.json
```

### 完整配置示例

```json
{
  "version": "1.0.0",
  "lastUpdate": "2025-11-25",
  "categories": {
    "political": {
      "name": "政治敏感词",
      "enabled": true,
      "words": [
        "习近平",
        "毛泽东",
        "邓小平"
      ]
    },
    "pornographic": {
      "name": "色情低俗词汇",
      "enabled": true,
      "words": [
        "色情",
        "黄色",
        "裸体"
      ]
    },
    "gambling": {
      "name": "赌博相关",
      "enabled": true,
      "words": [
        "赌博",
        "赌场",
        "博彩"
      ]
    },
    "violence": {
      "name": "暴力相关",
      "enabled": true,
      "words": [
        "杀人",
        "自杀",
        "爆炸"
      ]
    },
    "illegal": {
      "name": "违法犯罪",
      "enabled": true,
      "words": [
        "贩毒",
        "走私",
        "诈骗"
      ]
    },
    "advertisement": {
      "name": "广告营销",
      "enabled": true,
      "words": [
        "微商",
        "代购",
        "加微信"
      ]
    },
    "abuse": {
      "name": "辱骂词汇",
      "enabled": true,
      "words": [
        "傻逼",
        "fuck",
        "shit"
      ]
    }
  }
}
```

### 操作示例

#### 1. 添加新敏感词

```json
{
  "categories": {
    "illegal": {
      "name": "违法犯罪",
      "enabled": true,
      "words": [
        "贩毒",
        "走私",
        "诈骗",
        "洗钱",      // ← 新增
        "贩卖人口"   // ← 新增
      ]
    }
  }
}
```

#### 2. 禁用某个类别

```json
{
  "categories": {
    "advertisement": {
      "name": "广告营销",
      "enabled": false,  // ← 改为false禁用
      "words": [...]
    }
  }
}
```

#### 3. 添加新类别

```json
{
  "categories": {
    "spam": {
      "name": "垃圾信息",
      "enabled": true,
      "words": [
        "点击这里",
        "立即赚钱",
        "免费送"
      ]
    }
  }
}
```

---

## API接口

### 1. 获取敏感词统计

**请求**
```http
GET /api/admin/sensitive-words/statistics
Authorization: Bearer {jwt_token}
```

**响应**
```json
{
  "success": true,
  "data": {
    "total": 50,
    "categories": {
      "political": 9,
      "pornographic": 8,
      "gambling": 7,
      "violence": 6,
      "illegal": 7,
      "advertisement": 7,
      "abuse": 6
    },
    "message": "敏感词库共包含 50 个词，分为 7 个类别"
  }
}
```

### 2. 重新加载敏感词库（热更新）

**请求**
```http
POST /api/admin/sensitive-words/reload
Authorization: Bearer {jwt_token}
```

**响应**
```json
{
  "success": true,
  "message": "敏感词库重载成功",
  "data": {
    "total": 50,
    "categories": {
      "political": 9,
      "pornographic": 8,
      ...
    }
  }
}
```

**使用场景**: 修改配置文件后，调用此接口立即生效，无需重启服务器

### 3. 测试文本

**请求**
```http
POST /api/admin/sensitive-words/test
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "text": "这是一段包含赌博和色情的文本"
}
```

**响应**
```json
{
  "success": true,
  "data": {
    "isValid": false,
    "originalText": "这是一段包含赌博和色情的文本",
    "filteredText": "这是一段包含**和**的文本",
    "detectedWords": ["赌博", "色情"],
    "detectedByCategory": {
      "gambling": ["赌博"],
      "pornographic": ["色情"]
    },
    "totalDetected": 2
  }
}
```

---

## 集成使用

### 方式1: 在Service中使用

```typescript
import { Injectable } from '@nestjs/common';
import { SensitiveWordFilter } from '../common/security/sensitive-word.filter';

@Injectable()
export class PostService {
  constructor(
    private readonly sensitiveWordFilter: SensitiveWordFilter,
  ) {}

  async createPost(userId: string, content: string) {
    // 1. 检测敏感词
    const validation = this.sensitiveWordFilter.validateText(content);
    
    if (!validation.valid) {
      // 选项A: 拒绝发布
      throw new Error(
        `内容包含敏感词: ${validation.detectedWords.join(', ')}`
      );
      
      // 选项B: 自动过滤后发布
      // content = validation.filteredText;
    }
    
    // 2. 继续业务逻辑
    return await this.prisma.post.create({
      data: { authorId: userId, content }
    });
  }
}
```

### 方式2: 按类别处理

```typescript
async createPost(userId: string, content: string) {
  // 按类别检测敏感词
  const byCategory = this.sensitiveWordFilter.detectByCategory(content);
  
  // 不同类别采取不同策略
  if (byCategory['political'] || byCategory['illegal']) {
    // 政治和违法类：直接拒绝
    throw new Error('内容违反平台规定');
  }
  
  if (byCategory['advertisement']) {
    // 广告类：标记为需要审核
    return await this.createWithReview(userId, content);
  }
  
  if (byCategory['abuse']) {
    // 辱骂类：自动过滤
    content = this.sensitiveWordFilter.filterSensitiveWords(content);
  }
  
  // 正常发布
  return await this.createNormal(userId, content);
}
```

### 方式3: 使用验证装饰器（高级）

```typescript
// 创建自定义验证装饰器
import { registerDecorator, ValidationOptions } from 'class-validator';

export function NoSensitiveWords(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'noSensitiveWords',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          const filter = new SensitiveWordFilter();
          return !filter.containsSensitiveWord(value);
        },
        defaultMessage() {
          return '内容包含敏感词';
        },
      },
    });
  };
}

// 在DTO中使用
export class CreatePostDto {
  @IsString()
  @MaxLength(2000)
  @NoSensitiveWords({ message: '内容包含敏感词，请修改后提交' })
  content: string;
}
```

---

## 最佳实践

### 1. 敏感词维护策略

#### 日常维护
- **每周审查**: 检查用户举报，添加新的敏感词
- **定期清理**: 删除过时或误判的敏感词
- **版本管理**: 每次修改后更新版本号

#### 添加规范
```javascript
// ✅ 好的做法
"words": [
  "完整的敏感词",      // 明确、不易误判
  "具体违禁内容"       // 完整表达
]

// ❌ 不好的做法
"words": [
  "死",                // 太短，易误判
  "a",                 // 单字符
  "the"                // 常用词
]
```

### 2. 性能优化

#### 针对大规模敏感词库

```typescript
// 启用DFA算法
const filter = new SensitiveWordFilter();
filter.buildDFA();  // 预先构建DFA状态机

// 使用快速检测方法
const hasSensitive = filter.fastContainsSensitiveWord(text);
```

#### 缓存策略

```typescript
// 对检测结果进行缓存（内容hash作为key）
import { createHash } from 'crypto';

const cache = new Map<string, boolean>();

function checkWithCache(text: string): boolean {
  const hash = createHash('md5').update(text).digest('hex');
  
  if (cache.has(hash)) {
    return cache.get(hash);
  }
  
  const result = sensitiveWordFilter.containsSensitiveWord(text);
  cache.set(hash, result);
  return result;
}
```

### 3. 多级处理策略

```typescript
// 根据严重程度分级处理
enum SensitiveLevel {
  LOW = 'LOW',        // 低 - 自动过滤
  MEDIUM = 'MEDIUM',  // 中 - 人工审核
  HIGH = 'HIGH',      // 高 - 直接拒绝
  CRITICAL = 'CRITICAL' // 严重 - 拒绝+封号
}

const categoryLevels = {
  'political': SensitiveLevel.CRITICAL,
  'illegal': SensitiveLevel.CRITICAL,
  'pornographic': SensitiveLevel.HIGH,
  'violence': SensitiveLevel.HIGH,
  'gambling': SensitiveLevel.MEDIUM,
  'advertisement': SensitiveLevel.MEDIUM,
  'abuse': SensitiveLevel.LOW,
};

function handleByLevel(text: string) {
  const detected = sensitiveWordFilter.detectByCategory(text);
  let maxLevel = SensitiveLevel.LOW;
  
  for (const category in detected) {
    const level = categoryLevels[category];
    if (level > maxLevel) {
      maxLevel = level;
    }
  }
  
  switch (maxLevel) {
    case SensitiveLevel.CRITICAL:
      return { action: 'reject_and_ban', message: '严重违规' };
    case SensitiveLevel.HIGH:
      return { action: 'reject', message: '内容违规' };
    case SensitiveLevel.MEDIUM:
      return { action: 'review', message: '待审核' };
    case SensitiveLevel.LOW:
      return { action: 'filter', text: filtered };
  }
}
```

### 4. 监控和告警

```typescript
// 记录敏感词触发情况
class SensitiveWordMonitor {
  private logger = new Logger('SensitiveWordMonitor');
  
  logDetection(userId: string, category: string, words: string[]) {
    this.logger.warn('敏感词检测触发', {
      userId,
      category,
      wordsCount: words.length,
      timestamp: new Date(),
    });
    
    // 频繁触发告警
    if (this.isFrequentViolator(userId)) {
      this.sendAlert(userId);
    }
  }
  
  private isFrequentViolator(userId: string): boolean {
    // 检查用户在过去1小时内的违规次数
    const violations = this.getRecentViolations(userId, 3600);
    return violations > 5;
  }
}
```

### 5. 白名单机制

```typescript
// 对特定用户或内容类型放宽限制
class WhitelistManager {
  private whitelist = new Set(['admin_user_id', 'vip_user_id']);
  
  shouldSkipCheck(userId: string, contentType: string): boolean {
    // VIP用户跳过广告类检查
    if (this.whitelist.has(userId) && contentType === 'advertisement') {
      return true;
    }
    
    // 管理员发布公告跳过所有检查
    if (userId === 'admin' && contentType === 'announcement') {
      return true;
    }
    
    return false;
  }
}
```

---

## 故障排查

### 问题1: 敏感词不生效

**症状**: 修改配置文件后，敏感词检测没有变化

**原因**: 
1. 配置文件格式错误
2. 未调用热更新接口
3. 文件路径不正确

**解决**:
```bash
# 1. 验证JSON格式
cat config/sensitive-words.json | jq .

# 2. 调用热更新
curl -X POST http://localhost:3000/api/admin/sensitive-words/reload \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. 检查日志
tail -f logs/app.log | grep "敏感词"
```

### 问题2: 系统启动时找不到配置文件

**症状**: 启动日志显示 "敏感词配置文件不存在"

**解决**:
```bash
# 确保配置文件存在
ls -la config/sensitive-words.json

# 检查文件权限
chmod 644 config/sensitive-words.json

# 查看工作目录
pwd
```

### 问题3: 性能下降

**症状**: 敏感词检测导致接口响应变慢

**解决**:
1. 检查敏感词数量
```bash
# 统计敏感词总数
cat config/sensitive-words.json | jq '[.categories[].words[]] | length'
```

2. 启用DFA优化
```typescript
// 在Service初始化时构建DFA
constructor(private readonly filter: SensitiveWordFilter) {
  filter.buildDFA();
}
```

3. 禁用不必要的类别
```json
{
  "categories": {
    "advertisement": {
      "enabled": false  // 临时禁用
    }
  }
}
```

---

## 总结

### 核心优势

✅ **灵活配置** - JSON文件管理，无需修改代码  
✅ **分类管理** - 7大类别，便于定向处理  
✅ **热更新** - 运行时重载，无需重启  
✅ **高性能** - DFA算法优化，支持大规模词库  
✅ **易扩展** - 支持自定义类别和处理策略  

### 后续扩展方向

- [ ] 支持正则表达式模式匹配
- [ ] 从数据库动态加载敏感词
- [ ] AI辅助敏感词检测
- [ ] 多语言支持
- [ ] 敏感词学习和自动更新

---

**文档版本**: v1.0.0  
**最后更新**: 2025年11月25日  
**维护者**: Spirit Radar 开发团队
