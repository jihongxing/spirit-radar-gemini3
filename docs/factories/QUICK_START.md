# 工厂类快速开始指南
# Factory Classes Quick Start Guide

## 一句话总结
所有工厂类已通过 `FactoryProvider` 统一管理，可以在任何服务中直接注入使用。

## 三步快速开始

### 1️⃣ 在服务中注入工厂类

```typescript
import { Injectable } from '@nestjs/common';
import { LogFactory, CacheFactory } from '@/common/factories';

@Injectable()
export class MyService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
  ) {
    this.logger = this.logFactory.createChild('MyService');
  }
}
```

### 2️⃣ 在模块中导入工厂模块

```typescript
import { Module } from '@nestjs/common';
import { CommonFactoryModule } from '@/common/modules/common-factory.module';

@Module({
  imports: [CommonFactoryModule],
  providers: [MyService],
})
export class MyModule {}
```

### 3️⃣ 使用工厂类

```typescript
// 日志
this.logger.log('消息');
this.logger.error('错误', error.stack);

// 缓存
await this.cacheFactory.set('key', value, 3600);
const cached = await this.cacheFactory.get('key');

// 缓存穿透保护
const data = await this.cacheFactory.getOrSet(
  'key',
  () => this.fetchData(),
  3600
);
```

## 工厂类速查表

| 工厂类 | 主要方法 | 用途 |
|--------|---------|------|
| **LogFactory** | `log()`, `error()`, `warn()`, `debug()`, `performance()`, `business()` | 日志记录 |
| **CacheFactory** | `set()`, `get()`, `getOrSet()`, `del()`, `delPattern()` | 缓存管理 |
| **ValidatorFactory** | `validateDto()`, `validatePhone()`, `validateEmail()`, `validateCoordinates()` | 数据验证 |
| **ExceptionFactory** | `businessError()`, `notFound()`, `forbidden()`, `invalidParameter()` | 异常处理 |
| **EventFactory** | `emit()`, `on()`, `once()`, `off()` | 事件处理 |

## 常用代码片段

### 日志记录
```typescript
this.logger.log('操作成功');
this.logger.error('操作失败', error.stack);
this.logger.performance('查询用户', 150, { userId: '123' });
```

### 缓存操作
```typescript
// 设置缓存
await this.cacheFactory.set('user:123', user, 3600);

// 获取缓存
const user = await this.cacheFactory.get<User>('user:123');

// 获取或设置（推荐）
const user = await this.cacheFactory.getOrSet(
  'user:123',
  () => this.userService.findById('123'),
  3600
);
```

### 数据验证
```typescript
// DTO 验证
await this.validatorFactory.validateDto(dto);

// 坐标验证
this.validatorFactory.validateCoordinatesOrThrow(lat, lng);
```

### 异常处理
```typescript
throw this.exceptionFactory.businessError('错误信息');
throw this.exceptionFactory.notFound('资源不存在');
throw this.exceptionFactory.invalidParameter('参数名', '参数值');
```

### 事件处理
```typescript
// 发布事件
await this.eventFactory.emit('user:created', { userId: '123' });

// 订阅事件
this.eventFactory.on('user:created', (data) => {
  console.log('用户已创建:', data);
});
```

## 常见问题

**Q: 如何在全局使用工厂类？**
A: `CommonFactoryModule` 已注册为全局模块，可以在任何地方注入。

**Q: 如何获取原始 Redis 客户端？**
A: 使用 `this.cacheFactory.getClient()` 获取原始 Redis 实例。

**Q: 如何自定义日志格式？**
A: 修改 `LogFactory` 中的 `formatLog()` 方法。

**Q: 缓存失效如何处理？**
A: 使用 `getOrSet()` 方法自动处理缓存失效和重新加载。

## 相关文档

- [详细使用指南](./FACTORY_USAGE_GUIDE.md)
- [LogFactory 文档](./LogFactory.ts)
- [CacheFactory 文档](./CacheFactory.ts)
- [ValidatorFactory 文档](./ValidatorFactory.ts)
- [ExceptionFactory 文档](./ExceptionFactory.ts)
- [EventFactory 文档](./EventFactory.ts)
