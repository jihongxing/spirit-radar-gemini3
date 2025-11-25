import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FactoryProvider } from '../factories';

/**
 * 通用工厂模块 - 全局可用
 * Common Factory Module - Globally available
 *
 * 包含所有工厂类：LogFactory, CacheFactory, ExceptionFactory, ValidatorFactory, EventFactory
 * Contains all factory classes: LogFactory, CacheFactory, ExceptionFactory, ValidatorFactory, EventFactory
 *
 * 使用 FactoryProvider 统一管理所有工厂类的提供者和导出
 * Uses FactoryProvider to unified manage all factory class providers and exports
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: FactoryProvider.getProviders(),
  exports: FactoryProvider.getProviders(),
})
export class CommonFactoryModule {}
