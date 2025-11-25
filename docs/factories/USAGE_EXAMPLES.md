# 工厂类使用示例
# Factory Classes Usage Examples

## 示例 1: 完整的服务实现

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  LogFactory,
  CacheFactory,
  ValidatorFactory,
  ExceptionFactory,
  EventFactory,
} from '@/common/factories';

/**
 * 用户服务示例
 * User Service Example
 */
@Injectable()
export class UserService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly logFactory: LogFactory,
    private readonly cacheFactory: CacheFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly eventFactory: EventFactory,
  ) {
    // 创建带上下文的子日志记录器
    this.logger = this.logFactory.createChild('UserService');
  }

  /**
   * 获取用户信息（带缓存）
   * Get user info with cache
   */
  async getUserById(userId: string) {
    const startTime = Date.now();

    try {
      // 1. 验证参数
      if (!userId) {
        throw this.exceptionFactory.invalidParameter('userId', userId);
      }

      // 2. 尝试从缓存获取（缓存穿透保护）
      const user = await this.cacheFactory.getOrSet(
        `user:${userId}`,
        async () => {
          this.logger.debug(`Fetching user ${userId} from database`);
          return await this.prisma.user.findUnique({
            where: { id: userId },
          });
        },
        3600, // 1小时缓存
      );

      if (!user) {
        throw this.exceptionFactory.notFound(`User ${userId} not found`);
      }

      // 3. 记录性能指标
      this.logger.performance('getUserById', Date.now() - startTime, {
        userId,
        cached: true,
      });

      return user;
    } catch (error) {
      this.logger.error(
        'Failed to get user',
        (error as Error).stack,
        { userId }
      );
      throw error;
    }
  }

  /**
   * 创建用户
   * Create user
   */
  async createUser(createUserDto: any) {
    const startTime = Date.now();

    try {
      // 1. 验证 DTO
      await this.validatorFactory.validateDto(createUserDto);

      // 2. 验证邮箱格式
      if (!this.validatorFactory.validateEmail(createUserDto.email)) {
        throw this.exceptionFactory.invalidParameter(
          'email',
          createUserDto.email
        );
      }

      // 3. 创建用户
      this.logger.log('Creating new user', { email: createUserDto.email });

      const user = await this.prisma.user.create({
        data: createUserDto,
      });

      // 4. 清除相关缓存
      await this.cacheFactory.delPattern('user:*');

      // 5. 发布事件
      await this.eventFactory.emit('user:created', {
        userId: user.id,
        email: user.email,
      });

      // 6. 记录业务日志
      this.logger.business('user:created', user.id, {
        email: user.email,
      });

      // 7. 记录性能指标
      this.logger.performance('createUser', Date.now() - startTime, {
        userId: user.id,
      });

      return user;
    } catch (error) {
      this.logger.error(
        'Failed to create user',
        (error as Error).stack,
        createUserDto
      );
      throw error;
    }
  }

  /**
   * 更新用户信息
   * Update user info
   */
  async updateUser(userId: string, updateUserDto: any) {
    try {
      // 1. 验证参数
      if (!userId) {
        throw this.exceptionFactory.invalidParameter('userId', userId);
      }

      // 2. 验证 DTO
      await this.validatorFactory.validateDto(updateUserDto);

      // 3. 更新用户
      this.logger.log('Updating user', { userId });

      const user = await this.prisma.user.update({
        where: { id: userId },
        data: updateUserDto,
      });

      // 4. 清除缓存
      await this.cacheFactory.del(`user:${userId}`);

      // 5. 发布事件
      await this.eventFactory.emit('user:updated', {
        userId: user.id,
        changes: updateUserDto,
      });

      // 6. 记录业务日志
      this.logger.business('user:updated', userId, updateUserDto);

      return user;
    } catch (error) {
      this.logger.error(
        'Failed to update user',
        (error as Error).stack,
        { userId, updateUserDto }
      );
      throw error;
    }
  }

  /**
   * 删除用户
   * Delete user
   */
  async deleteUser(userId: string) {
    try {
      // 1. 验证参数
      if (!userId) {
        throw this.exceptionFactory.invalidParameter('userId', userId);
      }

      // 2. 删除用户
      this.logger.log('Deleting user', { userId });

      const user = await this.prisma.user.delete({
        where: { id: userId },
      });

      // 3. 清除缓存
      await this.cacheFactory.del(`user:${userId}`);
      await this.cacheFactory.delPattern(`user:${userId}:*`);

      // 4. 发布事件
      await this.eventFactory.emit('user:deleted', { userId });

      // 5. 记录业务日志
      this.logger.business('user:deleted', userId, {});

      return user;
    } catch (error) {
      this.logger.error(
        'Failed to delete user',
        (error as Error).stack,
        { userId }
      );
      throw error;
    }
  }
}
```

## 示例 2: 控制器实现

```typescript
import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { LogFactory } from '@/common/factories';
import { UserService } from './user.service';

/**
 * 用户控制器示例
 * User Controller Example
 */
@Controller('api/users')
export class UserController {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly userService: UserService,
    private readonly logFactory: LogFactory,
  ) {
    this.logger = this.logFactory.createChild('UserController');
  }

  @Get(':id')
  async getUser(@Param('id') userId: string) {
    this.logger.log('Getting user', { userId });
    return await this.userService.getUserById(userId);
  }

  @Post()
  async createUser(@Body() createUserDto: any) {
    this.logger.log('Creating user');
    return await this.userService.createUser(createUserDto);
  }

  @Put(':id')
  async updateUser(@Param('id') userId: string, @Body() updateUserDto: any) {
    this.logger.log('Updating user', { userId });
    return await this.userService.updateUser(userId, updateUserDto);
  }

  @Delete(':id')
  async deleteUser(@Param('id') userId: string) {
    this.logger.log('Deleting user', { userId });
    return await this.userService.deleteUser(userId);
  }
}
```

## 示例 3: 事件监听器

```typescript
import { Injectable } from '@nestjs/common';
import { LogFactory, EventFactory } from '@/common/factories';

/**
 * 用户事件监听器
 * User Event Listener
 */
@Injectable()
export class UserEventListener {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly logFactory: LogFactory,
    private readonly eventFactory: EventFactory,
  ) {
    this.logger = this.logFactory.createChild('UserEventListener');
    this.setupListeners();
  }

  private setupListeners() {
    // 监听用户创建事件
    this.eventFactory.on('user:created', async (data) => {
      this.logger.log('User created event received', data);
      // 异步处理：发送欢迎邮件、初始化用户资料等
      await this.handleUserCreated(data);
    });

    // 监听用户更新事件
    this.eventFactory.on('user:updated', async (data) => {
      this.logger.log('User updated event received', data);
      await this.handleUserUpdated(data);
    });

    // 监听用户删除事件
    this.eventFactory.on('user:deleted', async (data) => {
      this.logger.log('User deleted event received', data);
      await this.handleUserDeleted(data);
    });
  }

  private async handleUserCreated(data: any) {
    try {
      this.logger.log('Handling user created', data);
      // 发送欢迎邮件
      // await this.emailService.sendWelcomeEmail(data.email);
      // 初始化用户资料
      // await this.profileService.initializeProfile(data.userId);
    } catch (error) {
      this.logger.error(
        'Failed to handle user created',
        (error as Error).stack,
        data
      );
    }
  }

  private async handleUserUpdated(data: any) {
    try {
      this.logger.log('Handling user updated', data);
      // 更新相关服务
    } catch (error) {
      this.logger.error(
        'Failed to handle user updated',
        (error as Error).stack,
        data
      );
    }
  }

  private async handleUserDeleted(data: any) {
    try {
      this.logger.log('Handling user deleted', data);
      // 清理相关数据
    } catch (error) {
      this.logger.error(
        'Failed to handle user deleted',
        (error as Error).stack,
        data
      );
    }
  }
}
```

## 示例 4: 模块配置

```typescript
import { Module } from '@nestjs/common';
import { CommonFactoryModule } from '@/common/modules/common-factory.module';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserEventListener } from './user.event-listener';

/**
 * 用户模块
 * User Module
 */
@Module({
  imports: [CommonFactoryModule],
  providers: [UserService, UserEventListener],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
```

## 示例 5: 缓存策略

```typescript
import { Injectable } from '@nestjs/common';
import { CacheFactory, LogFactory } from '@/common/factories';

/**
 * 缓存管理服务
 * Cache Management Service
 */
@Injectable()
export class CacheManagementService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly cacheFactory: CacheFactory,
    private readonly logFactory: LogFactory,
  ) {
    this.logger = this.logFactory.createChild('CacheManagementService');
  }

  /**
   * 获取热数据（长 TTL）
   * Get hot data (long TTL)
   */
  async getHotData(key: string, factory: () => Promise<any>) {
    return await this.cacheFactory.getOrSet(key, factory, 3600); // 1小时
  }

  /**
   * 获取温数据（中等 TTL）
   * Get warm data (medium TTL)
   */
  async getWarmData(key: string, factory: () => Promise<any>) {
    return await this.cacheFactory.getOrSet(key, factory, 600); // 10分钟
  }

  /**
   * 获取冷数据（短 TTL）
   * Get cold data (short TTL)
   */
  async getColdData(key: string, factory: () => Promise<any>) {
    return await this.cacheFactory.getOrSet(key, factory, 60); // 1分钟
  }

  /**
   * 批量设置缓存
   * Batch set cache
   */
  async batchSetCache(entries: [string, any][], ttl: number = 3600) {
    try {
      await this.cacheFactory.mset(entries, ttl);
      this.logger.log(`Batch set ${entries.length} cache entries`);
    } catch (error) {
      this.logger.error(
        'Failed to batch set cache',
        (error as Error).stack,
        { count: entries.length }
      );
      throw error;
    }
  }

  /**
   * 批量获取缓存
   * Batch get cache
   */
  async batchGetCache<T>(keys: string[]): Promise<(T | null)[]> {
    try {
      const values = await this.cacheFactory.mget<T>(keys);
      this.logger.debug(`Batch get ${keys.length} cache entries`);
      return values;
    } catch (error) {
      this.logger.error(
        'Failed to batch get cache',
        (error as Error).stack,
        { count: keys.length }
      );
      throw error;
    }
  }

  /**
   * 清除缓存模式
   * Clear cache pattern
   */
  async clearCachePattern(pattern: string) {
    try {
      await this.cacheFactory.delPattern(pattern);
      this.logger.log(`Cleared cache pattern: ${pattern}`);
    } catch (error) {
      this.logger.error(
        'Failed to clear cache pattern',
        (error as Error).stack,
        { pattern }
      );
      throw error;
    }
  }

  /**
   * 获取缓存统计
   * Get cache statistics
   */
  async getCacheStats() {
    try {
      return await this.cacheFactory.getStats();
    } catch (error) {
      this.logger.error(
        'Failed to get cache stats',
        (error as Error).stack
      );
      throw error;
    }
  }
}
```

## 示例 6: 数据验证

```typescript
import { Injectable } from '@nestjs/common';
import { ValidatorFactory, ExceptionFactory, LogFactory } from '@/common/factories';

/**
 * 数据验证服务
 * Data Validation Service
 */
@Injectable()
export class DataValidationService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly validatorFactory: ValidatorFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly logFactory: LogFactory,
  ) {
    this.logger = this.logFactory.createChild('DataValidationService');
  }

  /**
   * 验证用户注册信息
   * Validate user registration info
   */
  async validateUserRegistration(dto: any) {
    try {
      // 1. 验证 DTO
      await this.validatorFactory.validateDto(dto);

      // 2. 验证邮箱
      if (!this.validatorFactory.validateEmail(dto.email)) {
        throw this.exceptionFactory.invalidParameter('email', dto.email);
      }

      // 3. 验证手机号
      if (dto.phone && !this.validatorFactory.validatePhone(dto.phone)) {
        throw this.exceptionFactory.invalidParameter('phone', dto.phone);
      }

      // 4. 验证密码强度
      if (!this.isStrongPassword(dto.password)) {
        throw this.exceptionFactory.businessError('Password is too weak');
      }

      this.logger.log('User registration validation passed', {
        email: dto.email,
      });

      return true;
    } catch (error) {
      this.logger.error(
        'User registration validation failed',
        (error as Error).stack,
        dto
      );
      throw error;
    }
  }

  /**
   * 验证位置坐标
   * Validate location coordinates
   */
  async validateLocation(lat: number, lng: number) {
    try {
      this.validatorFactory.validateCoordinatesOrThrow(lat, lng);
      this.logger.log('Location validation passed', { lat, lng });
      return true;
    } catch (error) {
      this.logger.error(
        'Location validation failed',
        (error as Error).stack,
        { lat, lng }
      );
      throw error;
    }
  }

  /**
   * 检查密码强度
   * Check password strength
   */
  private isStrongPassword(password: string): boolean {
    // 至少8个字符，包含大小写字母、数字和特殊字符
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongRegex.test(password);
  }
}
```

## 示例 7: 性能监控

```typescript
import { Injectable } from '@nestjs/common';
import { LogFactory } from '@/common/factories';

/**
 * 性能监控服务
 * Performance Monitoring Service
 */
@Injectable()
export class PerformanceMonitoringService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(private readonly logFactory: LogFactory) {
    this.logger = this.logFactory.createChild('PerformanceMonitoringService');
  }

  /**
   * 监控异步操作性能
   * Monitor async operation performance
   */
  async monitorAsync<T>(
    operationName: string,
    operation: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    const startTime = Date.now();

    try {
      const result = await operation();
      const duration = Date.now() - startTime;

      this.logger.performance(operationName, duration, metadata);

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `${operationName} failed`,
        (error as Error).stack,
        { duration, ...metadata }
      );
      throw error;
    }
  }

  /**
   * 监控同步操作性能
   * Monitor sync operation performance
   */
  monitorSync<T>(
    operationName: string,
    operation: () => T,
    metadata?: Record<string, any>
  ): T {
    const startTime = Date.now();

    try {
      const result = operation();
      const duration = Date.now() - startTime;

      this.logger.performance(operationName, duration, metadata);

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `${operationName} failed`,
        (error as Error).stack,
        { duration, ...metadata }
      );
      throw error;
    }
  }
}
```

## 总结

这些示例展示了如何在实际项目中使用统一的工厂类系统：

1. **服务层** - 完整的 CRUD 操作示例
2. **控制器层** - 请求处理示例
3. **事件监听** - 异步事件处理示例
4. **模块配置** - 正确的模块导入和配置
5. **缓存策略** - 不同的缓存策略实现
6. **数据验证** - 复杂的验证逻辑
7. **性能监控** - 性能指标记录

所有示例都遵循最佳实践，包括：
- ✅ 统一的工厂类导入
- ✅ 创建子日志记录器
- ✅ 完整的错误处理
- ✅ 性能监控
- ✅ 业务日志记录
- ✅ 事件驱动架构
