# 工厂类统一使用指南
# Unified Factory Classes Usage Guide

## 概述 (Overview)

所有工厂类已通过 `FactoryProvider` 统一管理，提供一致的获取和使用方式。

All factory classes are now unified managed through `FactoryProvider`, providing a consistent way to obtain and use them.

## 工厂类列表 (Factory Classes List)

| 工厂类 | 功能 | 用途 |
|--------|------|------|
| **LogFactory** | 日志管理 | 统一日志记录、性能监控、业务追踪 |
| **CacheFactory** | 缓存管理 | Redis 缓存操作、序列化/反序列化 |
| **ValidatorFactory** | 数据验证 | DTO 验证、格式验证、业务规则验证 |
| **ExceptionFactory** | 异常处理 | 统一异常创建和抛出 |
| **EventFactory** | 事件处理 | 事件发布和订阅 |

## 使用方式 (Usage Methods)

### 1. 在服务中注入工厂类 (Inject in Services)

```typescript
import { Injectable } from '@nestjs/common';
import { LogFactory, CacheFactory, ValidatorFactory, ExceptionFactory, EventFactory } from '@/common/factories';

@Injectable()
export class YourService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly eventFactory: EventFactory,
  ) {
    // 创建带上下文的子日志记录器
    // Create child logger with context
    this.logger = this.logFactory.createChild('YourService');
  }

  async someMethod() {
    // 使用日志工厂
    // Use LogFactory
    this.logger.log('操作开始');

    // 使用缓存工厂
    // Use CacheFactory
    const cached = await this.cacheFactory.get('key');

    // 使用验证工厂
    // Use ValidatorFactory
    await this.validatorFactory.validateDto(dto);

    // 使用异常工厂
    // Use ExceptionFactory
    throw this.exceptionFactory.businessError('错误信息');

    // 使用事件工厂
    // Use EventFactory
    await this.eventFactory.emit('event:name', data);
  }
}
```

### 2. 在模块中注册 (Register in Modules)

```typescript
import { Module } from '@nestjs/common';
import { CommonFactoryModule } from '@/common/modules/common-factory.module';
import { YourService } from './your.service';

@Module({
  imports: [CommonFactoryModule],
  providers: [YourService],
  exports: [YourService],
})
export class YourModule {}
```

### 3. 在控制器中使用 (Use in Controllers)

```typescript
import { Controller, Get } from '@nestjs/common';
import { LogFactory } from '@/common/factories';
import { YourService } from './your.service';

@Controller('api/your')
export class YourController {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly yourService: YourService,
    private readonly logFactory: LogFactory,
  ) {
    this.logger = this.logFactory.createChild('YourController');
  }

  @Get()
  async get() {
    this.logger.log('处理请求');
    return await this.yourService.someMethod();
  }
}
```

## 工厂类详细用法 (Detailed Usage)

### LogFactory - 日志工厂

```typescript
// 创建子日志记录器
const logger = this.logFactory.createChild('ServiceName');

// 基础日志
logger.log('信息消息');
logger.warn('警告消息');
logger.error('错误消息', errorStack);
logger.debug('调试消息');

// 性能监控
logger.performance('操作名称', 150, { detail: 'value' });

// 业务追踪
logger.business('业务事件', userId, { action: 'detail' });
```

### CacheFactory - 缓存工厂

```typescript
// 设置缓存
await this.cacheFactory.set('key', value, 3600);

// 获取缓存
const value = await this.cacheFactory.get<Type>('key');

// 获取或设置（缓存穿透保护）
const value = await this.cacheFactory.getOrSet(
  'key',
  async () => await this.fetchFromDB(),
  3600
);

// 删除缓存
await this.cacheFactory.del('key');

// 批量删除
await this.cacheFactory.delPattern('prefix:*');

// 获取原始 Redis 客户端
const redis = this.cacheFactory.getClient();
await redis.geoadd('locations', lng, lat, userId);
```

### ValidatorFactory - 验证工厂

```typescript
// 验证 DTO
await this.validatorFactory.validateDto(dto);

// 验证手机号
if (!this.validatorFactory.validatePhone(phone)) {
  throw this.exceptionFactory.invalidPhoneNumber(phone);
}

// 验证邮箱
if (!this.validatorFactory.validateEmail(email)) {
  throw this.exceptionFactory.invalidEmail(email);
}

// 验证坐标
this.validatorFactory.validateCoordinatesOrThrow(lat, lng);

// 验证 URL
if (!this.validatorFactory.validateUrl(url)) {
  throw this.exceptionFactory.invalidUrl(url);
}
```

### ExceptionFactory - 异常工厂

```typescript
// 业务异常
throw this.exceptionFactory.businessError('错误信息');

// 资源不存在
throw this.exceptionFactory.notFound('用户不存在');

// 权限不足
throw this.exceptionFactory.forbidden('没有权限');

// 参数无效
throw this.exceptionFactory.invalidParameter('参数名', '参数值');

// 验证失败
throw this.exceptionFactory.validationFailed('验证失败');
```

### EventFactory - 事件工厂

```typescript
// 发布事件
await this.eventFactory.emit('user:created', { userId: '123' });

// 订阅事件
this.eventFactory.on('user:created', (data) => {
  console.log('用户已创建:', data);
});

// 订阅一次
this.eventFactory.once('user:created', (data) => {
  console.log('用户已创建:', data);
});

// 取消订阅
this.eventFactory.off('user:created', handler);
```

## 最佳实践 (Best Practices)

### 1. 统一导入 (Unified Import)

```typescript
// ✅ 推荐 (Recommended)
import { LogFactory, CacheFactory, ValidatorFactory } from '@/common/factories';

// ❌ 不推荐 (Not recommended)
import { LogFactory } from '@/common/factories/LogFactory';
import { CacheFactory } from '@/common/factories/CacheFactory';
```

### 2. 创建子日志记录器 (Create Child Logger)

```typescript
// ✅ 推荐 (Recommended)
private readonly logger: ReturnType<LogFactory['createChild']>;

constructor(private readonly logFactory: LogFactory) {
  this.logger = this.logFactory.createChild('ServiceName');
}

// ❌ 不推荐 (Not recommended)
constructor(private readonly logFactory: LogFactory) {}

someMethod() {
  this.logFactory.log('message'); // 没有上下文 (No context)
}
```

### 3. 错误处理 (Error Handling)

```typescript
// ✅ 推荐 (Recommended)
try {
  // 业务逻辑
} catch (error) {
  this.logger.error('操作失败', (error as Error).stack);
  throw this.exceptionFactory.businessError('操作失败');
}

// ❌ 不推荐 (Not recommended)
try {
  // 业务逻辑
} catch (error) {
  throw error; // 没有日志记录 (No logging)
}
```

### 4. 缓存使用 (Cache Usage)

```typescript
// ✅ 推荐 (Recommended - 缓存穿透保护)
const users = await this.cacheFactory.getOrSet(
  'nearby:users',
  async () => await this.fetchNearbyUsers(),
  3600
);

// ❌ 不推荐 (Not recommended - 可能导致缓存穿透)
const cached = await this.cacheFactory.get('nearby:users');
if (!cached) {
  const users = await this.fetchNearbyUsers();
  await this.cacheFactory.set('nearby:users', users, 3600);
}
```

## 性能考虑 (Performance Considerations)

### 1. 日志级别 (Log Level)

在生产环境中，建议设置日志级别为 `warn` 或 `error`，以减少日志开销。

In production, it's recommended to set log level to `warn` or `error` to reduce logging overhead.

```typescript
// 在 .env 中配置
LOG_LEVEL=warn
```

### 2. 缓存策略 (Cache Strategy)

- 热数据使用较长的 TTL（如 3600 秒）
- 冷数据使用较短的 TTL（如 300 秒）
- 使用缓存穿透保护避免数据库压力

Use longer TTL for hot data (e.g., 3600 seconds)
Use shorter TTL for cold data (e.g., 300 seconds)
Use cache penetration protection to avoid database pressure

### 3. 事件处理 (Event Handling)

避免在事件处理器中执行耗时操作，使用异步处理。

Avoid performing time-consuming operations in event handlers, use async processing.

```typescript
// ✅ 推荐 (Recommended)
this.eventFactory.on('user:created', async (data) => {
  await this.sendNotification(data);
});

// ❌ 不推荐 (Not recommended)
this.eventFactory.on('user:created', (data) => {
  this.sendNotification(data); // 同步调用 (Synchronous call)
});
```

## 常见问题 (FAQ)

### Q: 如何在全局模块中使用工厂类？
### A: 工厂类已通过 `CommonFactoryModule` 注册为全局模块，可以在任何服务中直接注入。

### Q: 如何自定义日志格式？
### A: 修改 `LogFactory` 中的 `formatLog` 方法。

### Q: 缓存失效时如何处理？
### A: 使用 `getOrSet` 方法自动处理缓存失效和重新加载。

### Q: 如何监控工厂类的性能？
### A: 使用 `LogFactory.performance()` 方法记录性能指标。

## 相关文档 (Related Documentation)

- [LogFactory 详细文档](./LogFactory.ts)
- [CacheFactory 详细文档](./CacheFactory.ts)
- [ValidatorFactory 详细文档](./ValidatorFactory.ts)
- [ExceptionFactory 详细文档](./ExceptionFactory.ts)
- [EventFactory 详细文档](./EventFactory.ts)
