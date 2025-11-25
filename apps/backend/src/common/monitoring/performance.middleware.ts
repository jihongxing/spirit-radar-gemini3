/**
 * 性能监控中间件
 * Performance Monitoring Middleware
 *
 * 自动记录所有HTTP请求的性能指标
 * Automatically record performance metrics for all HTTP requests
 */

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrometheusService } from './prometheus.service';

@Injectable()
export class PerformanceMiddleware implements NestMiddleware {
  constructor(private readonly prometheusService: PrometheusService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();

    // 监听响应结束事件 (Listen to response finish event)
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const { method, route } = req;
      const { statusCode } = res;

      // 记录到Prometheus (Record to Prometheus)
      this.prometheusService.recordHttpRequest(
        method,
        route?.path || req.path,
        statusCode,
        duration,
      );

      // 如果是错误响应，记录错误 (Record errors)
      if (statusCode >= 400) {
        const errorType = statusCode >= 500 ? 'server_error' : 'client_error';
        this.prometheusService.recordHttpError(
          method,
          route?.path || req.path,
          errorType,
        );
      }
    });

    next();
  }
}
