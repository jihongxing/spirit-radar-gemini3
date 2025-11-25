import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LogFactory } from '../factories/LogFactory';
import { CacheFactory } from '../factories/CacheFactory';
import { ExceptionFactory } from '../factories/ExceptionFactory';
import { ValidatorFactory } from '../factories/ValidatorFactory';
import { EventFactory } from '../factories/EventFactory';

/**
 * 通用工厂模块 - 全局可用
 * Common Factory Module - Globally available
 *
 * 包含所有工厂类：LogFactory, CacheFactory, ExceptionFactory, ValidatorFactory, EventFactory
 * Contains all factory classes: LogFactory, CacheFactory, ExceptionFactory, ValidatorFactory, EventFactory
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    LogFactory,
    CacheFactory,
    ExceptionFactory,
    ValidatorFactory,
    EventFactory,
  ],
  exports: [
    LogFactory,
    CacheFactory,
    ExceptionFactory,
    ValidatorFactory,
    EventFactory,
  ],
})
export class CommonFactoryModule {}
