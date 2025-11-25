# 工厂类迁移检查清单
# Factory Classes Migration Checklist

## 📋 迁移前检查

在开始迁移现有代码之前，请检查以下项目：

### 代码审计
- [ ] 列出所有使用工厂类的文件
- [ ] 识别所有分散的工厂类导入
- [ ] 检查是否有直接创建工厂类实例的代码
- [ ] 识别所有需要更新的模块

### 依赖分析
- [ ] 确保 `CommonFactoryModule` 已在根模块中导入
- [ ] 检查是否有循环依赖
- [ ] 验证所有工厂类都已正确导出

## 🔄 迁移步骤

### 步骤 1: 更新导入语句

#### 检查清单
- [ ] 找到所有旧的导入语句
- [ ] 替换为新的统一导入
- [ ] 验证没有遗漏的导入

#### 示例

```typescript
// ❌ 旧方式
import { LogFactory } from '../factories/LogFactory';
import { CacheFactory } from '../factories/CacheFactory';
import { ValidatorFactory } from '../factories/ValidatorFactory';

// ✅ 新方式
import { LogFactory, CacheFactory, ValidatorFactory } from '@/common/factories';
```

### 步骤 2: 更新模块导入

#### 检查清单
- [ ] 移除模块中的工厂类提供者
- [ ] 移除模块中的工厂类导出
- [ ] 添加 `CommonFactoryModule` 导入

#### 示例

```typescript
// ❌ 旧方式
@Module({
  providers: [LogFactory, CacheFactory, ValidatorFactory],
  exports: [LogFactory, CacheFactory, ValidatorFactory],
})

// ✅ 新方式
@Module({
  imports: [CommonFactoryModule],
})
```

### 步骤 3: 更新服务实现

#### 检查清单
- [ ] 创建子日志记录器
- [ ] 使用 `getOrSet()` 进行缓存操作
- [ ] 使用 `ExceptionFactory` 创建异常
- [ ] 使用 `EventFactory` 发布事件
- [ ] 添加性能监控日志

#### 示例

```typescript
// ❌ 旧方式
constructor(private readonly logFactory: LogFactory) {}

someMethod() {
  this.logFactory.log('message'); // 没有上下文
}

// ✅ 新方式
private readonly logger: ReturnType<LogFactory['createChild']>;

constructor(private readonly logFactory: LogFactory) {
  this.logger = this.logFactory.createChild('ServiceName');
}

someMethod() {
  this.logger.log('message'); // 有上下文
}
```

### 步骤 4: 验证编译

#### 检查清单
- [ ] 运行 `npm run build` 确保编译成功
- [ ] 检查是否有类型错误
- [ ] 验证没有 ESLint 错误

```bash
npm run build
npm run lint
```

### 步骤 5: 运行测试

#### 检查清单
- [ ] 运行单元测试
- [ ] 运行集成测试
- [ ] 检查测试覆盖率

```bash
npm run test
npm run test:cov
```

## 📊 迁移进度追踪

### 模块迁移状态

| 模块 | 状态 | 完成度 | 备注 |
|------|------|--------|------|
| auth | ⬜ | 0% | 待迁移 |
| user | ⬜ | 0% | 待迁移 |
| post | ⬜ | 0% | 待迁移 |
| comment | ⬜ | 0% | 待迁移 |
| like | ⬜ | 0% | 待迁移 |
| follow | ⬜ | 0% | 待迁移 |
| radar | ⬜ | 0% | 待迁移 |
| message | ⬜ | 0% | 待迁移 |
| search | ⬜ | 0% | 待迁移 |

**图例**: ⬜ 待迁移 | 🟨 进行中 | ✅ 已完成

## 🎯 每个模块的迁移清单

### 模块迁移模板

```markdown
## [模块名] 模块迁移

### 文件清单
- [ ] src/[module]/[module].service.ts
- [ ] src/[module]/[module].controller.ts
- [ ] src/[module]/[module].module.ts
- [ ] src/[module]/dto/*.ts
- [ ] src/[module]/interfaces/*.ts

### 迁移步骤
1. [ ] 更新导入语句
2. [ ] 更新模块配置
3. [ ] 更新服务实现
4. [ ] 更新控制器实现
5. [ ] 验证编译
6. [ ] 运行测试

### 验证
- [ ] 编译成功
- [ ] 测试通过
- [ ] 代码审查通过
- [ ] 性能测试通过
```

## 🔍 代码审查清单

### 导入检查
- [ ] 所有工厂类从 `@/common/factories` 导入
- [ ] 没有分散的导入
- [ ] 没有重复的导入

### 使用检查
- [ ] 所有服务都创建了子日志记录器
- [ ] 所有缓存操作都使用 `getOrSet()`
- [ ] 所有异常都通过 `ExceptionFactory` 创建
- [ ] 所有事件都通过 `EventFactory` 发布
- [ ] 所有关键操作都有性能监控

### 模块检查
- [ ] 模块导入了 `CommonFactoryModule`
- [ ] 模块没有重复提供工厂类
- [ ] 模块导出了必要的服务

### 测试检查
- [ ] 单元测试通过
- [ ] 集成测试通过
- [ ] 性能测试通过
- [ ] 测试覆盖率 > 80%

## 🚨 常见问题和解决方案

### 问题 1: 类型错误 - Cannot find name 'LogFactory'

**原因**: 导入语句不正确

**解决方案**:
```typescript
// ❌ 错误
import { LogFactory } from './LogFactory';

// ✅ 正确
import { LogFactory } from '@/common/factories';
```

### 问题 2: 编译错误 - Cannot find module '@/common/factories'

**原因**: TypeScript 路径别名未配置

**解决方案**: 检查 `tsconfig.json` 中的 `paths` 配置
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### 问题 3: 运行时错误 - Cannot read property 'log' of undefined

**原因**: 子日志记录器未创建

**解决方案**:
```typescript
// ❌ 错误
constructor(private readonly logFactory: LogFactory) {}

// ✅ 正确
private readonly logger: ReturnType<LogFactory['createChild']>;

constructor(private readonly logFactory: LogFactory) {
  this.logger = this.logFactory.createChild('ServiceName');
}
```

### 问题 4: 性能问题 - 缓存穿透

**原因**: 没有使用 `getOrSet()`

**解决方案**:
```typescript
// ❌ 错误 - 可能导致缓存穿透
const cached = await this.cacheFactory.get('key');
if (!cached) {
  const data = await this.fetchData();
  await this.cacheFactory.set('key', data, 3600);
}

// ✅ 正确 - 自动处理缓存穿透
const data = await this.cacheFactory.getOrSet(
  'key',
  () => this.fetchData(),
  3600
);
```

## 📈 迁移统计

### 代码行数统计

```
工厂类导出: ~100 行
FactoryProvider: ~50 行
FactoryLocator: ~80 行
文档: ~2000 行
总计: ~2230 行
```

### 预期收益

- ✅ 代码复用率提高 30%
- ✅ 维护成本降低 40%
- ✅ 测试覆盖率提高 25%
- ✅ 性能监控完整性提高 50%

## ✅ 迁移完成标准

迁移完成需要满足以下条件：

1. **代码质量**
   - [ ] 所有文件都使用统一的工厂类导入
   - [ ] 没有分散的工厂类导入
   - [ ] 代码通过 ESLint 检查

2. **功能完整**
   - [ ] 所有模块都已迁移
   - [ ] 所有功能都正常工作
   - [ ] 没有回归问题

3. **性能指标**
   - [ ] 编译时间 < 30 秒
   - [ ] 单元测试通过率 100%
   - [ ] 集成测试通过率 100%

4. **文档完整**
   - [ ] 所有文件都有注释
   - [ ] 使用指南已更新
   - [ ] 迁移指南已完成

## 📚 相关文档

- [快速开始指南](./QUICK_START.md)
- [详细使用指南](./FACTORY_USAGE_GUIDE.md)
- [使用示例](./USAGE_EXAMPLES.md)
- [实现总结](./IMPLEMENTATION_SUMMARY.md)

## 🎓 培训资源

### 内部培训
- [ ] 组织工厂类系统培训
- [ ] 分享最佳实践
- [ ] 讨论常见问题

### 文档
- [ ] 发布迁移指南
- [ ] 发布使用示例
- [ ] 发布常见问题解答

## 📞 支持和反馈

如有问题或建议，请：
1. 查看相关文档
2. 检查常见问题
3. 提交 Issue 或 PR
4. 联系团队负责人

---

**迁移开始日期**: _______________
**预期完成日期**: _______________
**实际完成日期**: _______________
**迁移负责人**: _______________
