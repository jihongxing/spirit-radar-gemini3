/**
 * 监控控制器
 * Monitoring Controller
 *
 * 提供健康检查和Prometheus指标端点
 * Provide health check and Prometheus metrics endpoints
 */

import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { PrometheusService } from './prometheus.service';
import { PrismaService } from '../../prisma/prisma.service';

@Controller()
export class MonitoringController {
  constructor(
    private readonly prometheusService: PrometheusService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Prometheus指标端点
   * Prometheus metrics endpoint
   */
  @Get('metrics')
  @HttpCode(HttpStatus.OK)
  async getMetrics(): Promise<string> {
    return await this.prometheusService.getMetrics();
  }

  /**
   * 健康检查 - 存活性探针
   * Health check - Liveness probe
   */
  @Get('health')
  @HttpCode(HttpStatus.OK)
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  /**
   * 就绪性检查 - 检查依赖服务
   * Readiness check - Check dependent services
   */
  @Get('health/ready')
  @HttpCode(HttpStatus.OK)
  async readinessCheck() {
    const checks = {
      database: false,
      redis: false,
    };

    // 检查数据库连接 (Check database connection)
    try {
      await (this.prisma as any).$queryRaw`SELECT 1`;
      checks.database = true;
    } catch (error) {
      console.error('Database health check failed:', error);
    }

    // 检查Redis连接 (Check Redis connection) - 如果配置了Redis
    // TODO: Add Redis health check when Redis is configured
    checks.redis = true; // 临时设为true

    const allHealthy = checks.database && checks.redis;

    return {
      status: allHealthy ? 'ready' : 'not ready',
      checks,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 详细健康检查
   * Detailed health check
   */
  @Get('health/detailed')
  @HttpCode(HttpStatus.OK)
  async detailedHealth() {
    const memoryUsage = process.memoryUsage();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      nodejs: process.version,
      memory: {
        rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
        heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        external: `${(memoryUsage.external / 1024 / 1024).toFixed(2)} MB`,
      },
      cpu: process.cpuUsage(),
    };
  }
}
