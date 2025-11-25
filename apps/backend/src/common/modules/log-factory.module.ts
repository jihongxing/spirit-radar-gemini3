import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LogFactory } from '../factories/LogFactory';

/**
 * 日志工厂模块 - 全局可用
 * Log Factory Module - Globally available
 *
 * 使用@Global装饰器使该模块在整个应用中可用，无需在每个模块中重复导入
 * Uses @Global decorator to make this module available throughout the app
 * without repeatedly importing it in every module
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: LogFactory,
      useFactory: (configService: ConfigService) => {
        return new LogFactory(configService, 'SpiritRadar');
      },
      inject: [ConfigService],
    },
  ],
  exports: [LogFactory],
})
export class LogFactoryModule {}
