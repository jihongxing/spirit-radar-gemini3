# Week 3: 后端优化与测试实施计划

## 📊 目标

**完成度**: 55% → 65%

**时间**: 预计 7-10 天

## ✅ 前置条件

- ✅ Week 1: 5大工厂类完成
- ✅ Week 2: 社交功能完成（Post/Comment/Like/Follow）
- ✅ 数据模型完整
- ✅ API端点齐全

## 📋 Week 3 任务清单

### Day 1-2: 单元测试 🔴 高优先级

#### PostService 测试
- [ ] 创建动态测试
- [ ] 获取动态列表测试
- [ ] 动态详情测试
- [ ] 删除动态测试
- [ ] 可见性控制测试

#### CommentService 测试
- [ ] 创建评论测试
- [ ] 创建回复测试
- [ ] 获取评论列表测试
- [ ] 删除评论测试
- [ ] 计数器更新测试

#### LikeService 测试
- [ ] 点赞测试
- [ ] 取消点赞测试
- [ ] 批量检查测试
- [ ] 防重复点赞测试
- [ ] 计数器更新测试

#### FollowService 测试
- [ ] 关注测试
- [ ] 取消关注测试
- [ ] 获取关注/粉丝测试
- [ ] 互关测试
- [ ] 防重复关注测试

**测试覆盖率目标**: > 80%

### Day 3-4: 集成测试与E2E测试 🔴 高优先级

#### 社交功能端到端测试
- [ ] 用户注册 → 发动态 → 评论 → 点赞流程
- [ ] 关注用户 → 查看关注动态流程
- [ ] 动态可见性控制测试
- [ ] 缓存验证测试

#### API集成测试
- [ ] POST /posts → GET /posts/:id
- [ ] POST /comments → GET /comments/post/:postId
- [ ] POST /likes → GET /likes/:targetType/:targetId
- [ ] POST /follow → GET /follow/following

**测试脚本**: 使用 Supertest + Jest

### Day 5-6: 性能优化 🟡 中优先级

#### 数据库优化
- [ ] 添加缺失的索引
- [ ] 查询性能分析
- [ ] N+1查询优化
- [ ] 连接池配置优化

#### 缓存优化
- [ ] 缓存命中率统计
- [ ] 缓存失效策略优化
- [ ] 缓存预热
- [ ] Redis连接池优化

#### API性能优化
- [ ] 响应时间分析
- [ ] 慢查询优化
- [ ] 批量操作优化
- [ ] 分页性能优化

**性能目标**:
- P95 响应时间 < 200ms
- P99 响应时间 < 500ms
- 缓存命中率 > 70%

### Day 6-7: 安全增强 🟡 中优先级

#### 内容审核
- [ ] 敏感词过滤系统
- [ ] 动态内容审核
- [ ] 评论内容审核
- [ ] 用户昵称审核

#### 速率限制
- [ ] 全局速率限制（IP级别）
- [ ] 用户级别速率限制
- [ ] API端点速率限制
- [ ] 动态发布限流（防刷）
- [ ] 评论限流
- [ ] 点赞限流
- [ ] 关注限流

#### 安全防护
- [ ] SQL注入防护验证
- [ ] XSS防护验证
- [ ] CSRF防护
- [ ] 请求参数验证增强

**安全目标**:
- 通过OWASP Top 10检查
- 速率限制覆盖所有写入API

### Day 8-9: 监控与日志 🟢 低优先级

#### 监控系统
- [ ] Prometheus指标收集
- [ ] Grafana仪表板
- [ ] 错误率监控
- [ ] 性能监控
- [ ] 缓存监控

#### 日志增强
- [ ] 结构化日志
- [ ] 日志聚合（ELK/Loki）
- [ ] 错误追踪（Sentry）
- [ ] 审计日志

#### 告警系统
- [ ] 错误率告警
- [ ] 性能告警
- [ ] 资源使用告警

### Day 10: 文档与代码审查 🟢 低优先级

#### API文档
- [ ] Swagger/OpenAPI文档
- [ ] API使用示例
- [ ] 错误码文档
- [ ] 认证说明

#### 代码审查
- [ ] 代码规范检查
- [ ] 安全漏洞扫描
- [ ] 依赖漏洞检查
- [ ] 代码复杂度分析

## 🎯 详细实施计划

## Day 1-2: 单元测试实施

### 测试框架配置

**安装依赖**:
```bash
npm install --save-dev @nestjs/testing jest @types/jest ts-jest supertest @types/supertest
```

**Jest配置**: `jest.config.js`
```javascript
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!**/*.module.ts',
    '!**/*.interface.ts',
    '!**/node_modules/**',
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
};
```

### PostService 测试示例

**文件**: `apps/backend/src/post/post.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from './post.service';
import { PrismaService } from '../prisma/prisma.service';
import { LogFactory } from '../common/factories/LogFactory';
import { CacheFactory } from '../common/factories/CacheFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';

describe('PostService', () => {
  let service: PostService;
  let prisma: PrismaService;
  let cacheFactory: CacheFactory;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        {
          provide: PrismaService,
          useValue: {
            post: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              count: jest.fn(),
            },
          },
        },
        // ... mock other factories
      ],
    }).compile();

    service = module.get<PostService>(PostService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('createPost', () => {
    it('应该成功创建动态', async () => {
      // Test implementation
    });

    it('应该在内容和媒体都为空时抛出异常', async () => {
      // Test implementation
    });
  });
});
```

### E2E测试示例

**文件**: `apps/backend/test/social.e2e-spec.ts`

```typescript
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Social Features (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 注册并获取token
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        phone: '13800138000',
        password: 'Test123456',
        nickname: 'TestUser',
      });

    authToken = response.body.accessToken;
  });

  describe('Posts', () => {
    it('POST /posts - 创建动态', () => {
      return request(app.getHttpServer())
        .post('/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: 'Test post content',
          visibility: 'public',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.content).toBe('Test post content');
        });
    });
  });

  afterAll(async () => {
    await app.close();
  });
});
```

## Day 5-6: 性能优化实施

### 数据库索引优化

**Prisma Schema 索引检查**:
```prisma
model Post {
  @@index([authorId, createdAt])
  @@index([visibility, createdAt])
  @@index([isDeleted, createdAt])
}

model Comment {
  @@index([postId, createdAt])
  @@index([postId, replyToId, createdAt])
  @@index([authorId, createdAt])
}

model Like {
  @@unique([userId, targetType, targetId])
  @@index([targetType, targetId])
  @@index([userId, createdAt])
}

model Follow {
  @@unique([followerId, followingId])
  @@index([followerId, createdAt])
  @@index([followingId, createdAt])
}
```

### 缓存优化

**缓存统计工具**: `apps/backend/src/common/interceptors/cache-stats.interceptor.ts`

```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheFactory } from '../factories/CacheFactory';

@Injectable()
export class CacheStatsInterceptor implements NestInterceptor {
  constructor(private readonly cacheFactory: CacheFactory) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        // 记录缓存统计
        this.cacheFactory.recordStats({
          endpoint: context.getHandler().name,
          duration,
        });
      }),
    );
  }
}
```

## Day 6-7: 安全增强实施

### 敏感词过滤

**文件**: `apps/backend/src/common/filters/sensitive-word.filter.ts`

```typescript
export class SensitiveWordFilter {
  private sensitiveWords: Set<string>;

  constructor() {
    // 加载敏感词库
    this.sensitiveWords = new Set([
      // 敏感词列表
    ]);
  }

  /**
   * 检查文本是否包含敏感词
   */
  check(text: string): boolean {
    const lowerText = text.toLowerCase();
    for (const word of this.sensitiveWords) {
      if (lowerText.includes(word)) {
        return true;
      }
    }
    return false;
  }

  /**
   * 过滤敏感词（替换为*）
   */
  filter(text: string): string {
    let filtered = text;
    for (const word of this.sensitiveWords) {
      const regex = new RegExp(word, 'gi');
      filtered = filtered.replace(regex, '*'.repeat(word.length));
    }
    return filtered;
  }
}
```

### 速率限制

**安装依赖**:
```bash
npm install @nestjs/throttler
```

**配置**: `apps/backend/src/app.module.ts`
```typescript
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60,      // 时间窗口（秒）
      limit: 100,   // 最大请求数
    }]),
    // ...
  ],
})
export class AppModule {}
```

**使用装饰器**:
```typescript
import { Throttle } from '@nestjs/throttler';

@Controller('posts')
export class PostController {
  @Post()
  @Throttle({ default: { limit: 10, ttl: 60 } }) // 1分钟最多10次
  async createPost() {
    // ...
  }
}
```

## 📈 验收标准

### 单元测试
- [ ] PostService 测试覆盖率 > 80%
- [ ] CommentService 测试覆盖率 > 80%
- [ ] LikeService 测试覆盖率 > 80%
- [ ] FollowService 测试覆盖率 > 80%
- [ ] 所有测试通过

### E2E测试
- [ ] 社交功能端到端流程测试通过
- [ ] 错误场景测试通过
- [ ] 权限验证测试通过

### 性能优化
- [ ] P95 响应时间 < 200ms
- [ ] P99 响应时间 < 500ms
- [ ] 缓存命中率 > 70%
- [ ] 数据库查询时间 < 50ms

### 安全增强
- [ ] 敏感词过滤正常工作
- [ ] 速率限制正常工作
- [ ] 所有写入API都有速率限制
- [ ] 通过安全扫描

### 监控与日志
- [ ] Prometheus指标收集正常
- [ ] Grafana仪表板可用
- [ ] 错误追踪正常工作
- [ ] 日志聚合正常工作

## 🔧 工具和技术栈

### 测试
- Jest - 单元测试框架
- Supertest - API测试
- @nestjs/testing - NestJS测试工具

### 性能
- Prisma Query Optimization
- Redis Caching
- Database Indexing

### 安全
- @nestjs/throttler - 速率限制
- Helmet - HTTP安全头
- CORS配置

### 监控
- Prometheus - 指标收集
- Grafana - 可视化
- Sentry - 错误追踪

## 📊 Week 3 时间规划

| 天数 | 任务 | 预计工作量 |
|------|------|-----------|
| Day 1-2 | 单元测试 | 16小时 |
| Day 3-4 | E2E测试 | 16小时 |
| Day 5-6 | 性能优化 | 16小时 |
| Day 6-7 | 安全增强 | 16小时 |
| Day 8-9 | 监控日志 | 16小时 |
| Day 10 | 文档审查 | 8小时 |

**总计**: ~88小时

## 🚀 实施优先级

### P0（必须完成）
1. 单元测试（Day 1-2）
2. E2E测试（Day 3-4）
3. 性能优化（Day 5-6）

### P1（重要）
4. 安全增强（Day 6-7）
5. 速率限制

### P2（可选）
6. 监控系统（Day 8-9）
7. 日志增强
8. 文档完善

---

**开始时间**: 2025年11月26日  
**预计完成**: 2025年12月5日  
**Week 3 目标**: 55% → 65% ✅
