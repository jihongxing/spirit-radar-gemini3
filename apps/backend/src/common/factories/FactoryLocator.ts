import { Injectable, Inject } from '@nestjs/common';
import { LogFactory } from './LogFactory';
import { CacheFactory } from './CacheFactory';
import { ValidatorFactory } from './ValidatorFactory';
import { ExceptionFactory } from './ExceptionFactory';
import { EventFactory } from './EventFactory';

/**
 * 工厂类定位器 - 统一获取工厂类实例
 * Factory Locator - Unified way to get factory class instances
 *
 * 提供服务定位器模式，方便在不支持依赖注入的地方获取工厂类实例
 * Provides service locator pattern for getting factory instances where DI is not available
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * import { FactoryLocator } from '@/common/factories';
 *
 * // 在模块中注册
 * providers: [FactoryLocator]
 *
 * // 在需要的地方使用
 * const locator = app.get(FactoryLocator);
 * const logFactory = locator.getLogFactory();
 * const cacheFactory = locator.getCacheFactory();
 * ```
 */
@Injectable()
export class FactoryLocator {
  constructor(
    @Inject(LogFactory)
    private readonly logFactory: LogFactory,
    @Inject(CacheFactory)
    private readonly cacheFactory: CacheFactory,
    @Inject(ValidatorFactory)
    private readonly validatorFactory: ValidatorFactory,
    @Inject(ExceptionFactory)
    private readonly exceptionFactory: ExceptionFactory,
    @Inject(EventFactory)
    private readonly eventFactory: EventFactory,
  ) {}

  /**
   * 获取日志工厂
   * Get LogFactory instance
   *
   * @returns LogFactory 实例 (LogFactory instance)
   */
  getLogFactory(): LogFactory {
    return this.logFactory;
  }

  /**
   * 获取缓存工厂
   * Get CacheFactory instance
   *
   * @returns CacheFactory 实例 (CacheFactory instance)
   */
  getCacheFactory(): CacheFactory {
    return this.cacheFactory;
  }

  /**
   * 获取验证工厂
   * Get ValidatorFactory instance
   *
   * @returns ValidatorFactory 实例 (ValidatorFactory instance)
   */
  getValidatorFactory(): ValidatorFactory {
    return this.validatorFactory;
  }

  /**
   * 获取异常工厂
   * Get ExceptionFactory instance
   *
   * @returns ExceptionFactory 实例 (ExceptionFactory instance)
   */
  getExceptionFactory(): ExceptionFactory {
    return this.exceptionFactory;
  }

  /**
   * 获取事件工厂
   * Get EventFactory instance
   *
   * @returns EventFactory 实例 (EventFactory instance)
   */
  getEventFactory(): EventFactory {
    return this.eventFactory;
  }

  /**
   * 获取所有工厂类实例
   * Get all factory instances
   *
   * @returns 包含所有工厂类的对象 (Object with all factory instances)
   */
  getAllFactories() {
    return {
      logFactory: this.logFactory,
      cacheFactory: this.cacheFactory,
      validatorFactory: this.validatorFactory,
      exceptionFactory: this.exceptionFactory,
      eventFactory: this.eventFactory,
    };
  }
}
