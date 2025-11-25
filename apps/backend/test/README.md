# E2E测试指南
# E2E Testing Guide

## 📋 测试概述 (Test Overview)

本目录包含Spirit Radar应用的端到端(E2E)测试。

## 🏗️ 测试结构 (Test Structure)

```
test/
├── README.md                     # 测试指南 (Testing Guide)
├── jest-e2e.json                 # Jest E2E配置 (Jest E2E Configuration)
└── social-features.e2e-spec.ts  # 社交功能E2E测试 (Social Features E2E Tests)
```

## 🚀 运行测试 (Running Tests)

### 运行所有E2E测试 (Run All E2E Tests)
```bash
npm run test:e2e
```

### 运行特定测试文件 (Run Specific Test File)
```bash
npm run test:e2e -- social-features.e2e-spec.ts
```

### 监视模式 (Watch Mode)
```bash
npm run test:e2e -- --watch
```

### 生成覆盖率报告 (Generate Coverage Report)
```bash
npm run test:e2e -- --coverage
```

## 📝 测试场景 (Test Scenarios)

### 1. 社交功能E2E测试 (Social Features E2E)
**文件**: `social-features.e2e-spec.ts`

#### 用户注册 → 发动态 → 评论 → 点赞流程
- ✅ 注册第一个用户
- ✅ 注册第二个用户
- ✅ 用户1发布动态
- ✅ 获取动态详情
- ✅ 用户2评论动态
- ✅ 获取评论列表
- ✅ 用户2点赞动态
- ✅ 检查点赞状态
- ✅ 获取点赞列表
- ✅ 取消点赞

#### 关注用户 → 查看关注动态流程
- ✅ 用户2关注用户1
- ✅ 检查关注状态
- ✅ 获取关注列表
- ✅ 获取粉丝列表
- ✅ 查看关注用户的动态
- ✅ 取消关注

#### 动态可见性控制
- ✅ 创建私密动态
- ✅ 作者可见自己的私密动态
- ✅ 其他用户不可见私密动态
- ✅ 创建仅关注者可见的动态

#### 数据一致性验证
- ✅ 评论计数正确
- ✅ 点赞计数正确
- ✅ 删除动态后级联处理

## 🎯 测试最佳实践 (Testing Best Practices)

### 1. 测试隔离 (Test Isolation)
```typescript
beforeAll(async () => {
  // 初始化应用和清理数据
  await cleanupTestData();
});

afterAll(async () => {
  // 清理测试数据
  await cleanupTestData();
  await app.close();
});
```

### 2. 使用真实的API端点 (Use Real API Endpoints)
```typescript
await request(app.getHttpServer())
  .post('/posts')
  .set('Authorization', `Bearer ${authToken}`)
  .send(dto)
  .expect(201);
```

### 3. 验证完整的响应 (Verify Complete Response)
```typescript
expect(response.body).toHaveProperty('id');
expect(response.body.content).toBe('Expected content');
expect(response.body.authorId).toBe(userId);
```

### 4. 测试业务流程 (Test Business Workflows)
```typescript
// 1. 创建资源
const post = await createPost();

// 2. 使用资源
const comment = await createComment(post.id);

// 3. 验证关联
await verifyPostHasComment(post.id, comment.id);

// 4. 清理资源
await deletePost(post.id);
```

## 🔧 配置说明 (Configuration)

### Jest E2E配置 (jest-e2e.json)
```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  }
}
```

## 📊 测试覆盖目标 (Coverage Goals)

| 模块 | 目标覆盖率 | 当前状态 |
|------|-----------|---------|
| API端点 | > 90% | ✅ |
| 业务流程 | 100% | ✅ |
| 异常处理 | > 80% | ✅ |
| 数据一致性 | 100% | ✅ |

## 🐛 调试技巧 (Debugging Tips)

### 1. 查看请求/响应详情
```typescript
const response = await request(app.getHttpServer())
  .post('/posts')
  .send(dto);

console.log('Request:', dto);
console.log('Response:', response.body);
console.log('Status:', response.status);
```

### 2. 检查数据库状态
```typescript
const post = await prisma.post.findUnique({
  where: { id: postId },
});
console.log('Database state:', post);
```

### 3. 使用describe.only运行特定测试
```typescript
describe.only('关注用户流程', () => {
  // 只运行这个测试套件
});
```

## 📝 添加新测试 (Adding New Tests)

### 1. 创建测试文件
```bash
touch test/new-feature.e2e-spec.ts
```

### 2. 导入必要的依赖
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
```

### 3. 设置测试环境
```typescript
describe('New Feature E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should test new feature', async () => {
    // 测试代码
  });
});
```

## 🚨 常见问题 (Common Issues)

### 1. 测试超时
**问题**: 测试运行超时  
**解决**: 增加超时时间
```typescript
jest.setTimeout(30000); // 30秒
```

### 2. 端口冲突
**问题**: 端口已被占用  
**解决**: 使用随机端口或关闭占用端口的进程

### 3. 数据库连接
**问题**: 无法连接到测试数据库  
**解决**: 检查数据库配置和连接字符串

## 📚 相关文档 (Related Documentation)

- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Jest E2E Testing](https://jestjs.io/docs/tutorial-react)

## 🎯 下一步 (Next Steps)

- [ ] 添加性能测试
- [ ] 添加安全测试
- [ ] 添加并发测试
- [ ] 添加错误恢复测试
- [ ] 集成CI/CD流水线

---

**最后更新**: 2025年11月25日  
**维护者**: Spirit Radar Team
