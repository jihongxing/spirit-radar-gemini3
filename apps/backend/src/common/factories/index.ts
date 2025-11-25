/**
 * 工厂类统一导出
 * Unified Factory Classes Export
 *
 * 提供所有工厂类的统一导出入口
 * Provides unified export entry point for all factory classes
 */

import { LogFactory } from './LogFactory';
import { CacheFactory } from './CacheFactory';
import { ValidatorFactory } from './ValidatorFactory';
import { ExceptionFactory } from './ExceptionFactory';
import { EventFactory } from './EventFactory';
import { FactoryLocator } from './FactoryLocator';

export { LogFactory } from './LogFactory';
export { CacheFactory } from './CacheFactory';
export { ValidatorFactory } from './ValidatorFactory';
export { ExceptionFactory } from './ExceptionFactory';
export { EventFactory } from './EventFactory';
export { FactoryLocator } from './FactoryLocator';

/**
 * 工厂类提供者 - 统一获取工厂类实例
 * Factory Provider - Unified way to get factory class instances
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * import { FactoryProvider } from '@/common/factories';
 *
 * // 在模块中注册
 * providers: [FactoryProvider.getProviders()]
 *
 * // 在服务中使用
 * constructor(
 *   private readonly logFactory: LogFactory,
 *   private readonly cacheFactory: CacheFactory,
 *   private readonly validatorFactory: ValidatorFactory,
 *   private readonly exceptionFactory: ExceptionFactory,
 *   private readonly eventFactory: EventFactory,
 * ) {}
 * ```
 */
export class FactoryProvider {
  /**
   * 获取所有工厂类提供者
   * Get all factory class providers
   *
   * @returns 工厂类提供者数组 (Array of factory class providers)
   */
  static getProviders() {
    return [
      LogFactory,
      CacheFactory,
      ValidatorFactory,
      ExceptionFactory,
      EventFactory,
      FactoryLocator,
    ];
  }

  /**
   * 获取工厂类提供者（带导出）
   * Get factory class providers with exports
   *
   * @returns 包含提供者和导出的对象 (Object with providers and exports)
   */
  static getProvidersWithExports() {
    const providers = this.getProviders();
    return {
      providers,
      exports: providers,
    };
  }
}
