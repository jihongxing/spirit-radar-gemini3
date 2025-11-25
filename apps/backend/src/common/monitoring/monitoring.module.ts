/**
 * 监控模块
 * Monitoring Module
 *
 * 提供完整的监控和指标收集功能
 * Provide complete monitoring and metrics collection features
 */

import { Module, Global, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { PrometheusService } from './prometheus.service';
import { PerformanceMiddleware } from './performance.middleware';
import { MonitoringController } from './monitoring.controller';

@Global()
@Module({
  controllers: [MonitoringController],
  providers: [PrometheusService, PerformanceMiddleware],
  exports: [PrometheusService],
})
export class MonitoringModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // 对所有路由应用性能监控中间件 (Apply performance monitoring middleware to all routes)
    consumer.apply(PerformanceMiddleware).forRoutes('*');
  }
}
