/**
 * Prometheus指标收集服务
 * Prometheus Metrics Collection Service
 *
 * 收集应用性能指标，供Prometheus抓取
 * Collect application performance metrics for Prometheus scraping
 */

import { Injectable } from '@nestjs/common';
import {
  Counter,
  Histogram,
  Gauge,
  Registry,
  collectDefaultMetrics,
} from 'prom-client';

@Injectable()
export class PrometheusService {
  private readonly registry: Registry;

  // HTTP请求相关指标 (HTTP request metrics)
  private readonly httpRequestDuration: Histogram;
  private readonly httpRequestTotal: Counter;
  private readonly httpRequestErrors: Counter;

  // 业务指标 (Business metrics)
  private readonly postCreated: Counter;
  private readonly commentCreated: Counter;
  private readonly likeCreated: Counter;
  private readonly followCreated: Counter;

  // 系统指标 (System metrics)
  private readonly activeConnections: Gauge;
  private readonly cacheHitRate: Gauge;
  private readonly databaseQueryDuration: Histogram;

  // 安全指标 (Security metrics)
  private readonly sensitiveWordDetected: Counter;
  private readonly rateLimitExceeded: Counter;
  private readonly authFailures: Counter;

  constructor() {
    // 创建独立的注册表 (Create independent registry)
    this.registry = new Registry();

    // 收集默认指标（CPU、内存等）(Collect default metrics)
    collectDefaultMetrics({ register: this.registry });

    // HTTP请求持续时间 (HTTP request duration)
    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
      registers: [this.registry],
    });

    // HTTP请求总数 (HTTP request total)
    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.registry],
    });

    // HTTP请求错误数 (HTTP request errors)
    this.httpRequestErrors = new Counter({
      name: 'http_request_errors_total',
      help: 'Total number of HTTP request errors',
      labelNames: ['method', 'route', 'error_type'],
      registers: [this.registry],
    });

    // 业务指标初始化 (Business metrics initialization)
    this.postCreated = new Counter({
      name: 'posts_created_total',
      help: 'Total number of posts created',
      registers: [this.registry],
    });

    this.commentCreated = new Counter({
      name: 'comments_created_total',
      help: 'Total number of comments created',
      registers: [this.registry],
    });

    this.likeCreated = new Counter({
      name: 'likes_created_total',
      help: 'Total number of likes created',
      registers: [this.registry],
    });

    this.followCreated = new Counter({
      name: 'follows_created_total',
      help: 'Total number of follows created',
      registers: [this.registry],
    });

    // 系统指标初始化 (System metrics initialization)
    this.activeConnections = new Gauge({
      name: 'active_connections',
      help: 'Number of active connections',
      registers: [this.registry],
    });

    this.cacheHitRate = new Gauge({
      name: 'cache_hit_rate',
      help: 'Cache hit rate percentage',
      labelNames: ['cache_type'],
      registers: [this.registry],
    });

    this.databaseQueryDuration = new Histogram({
      name: 'database_query_duration_seconds',
      help: 'Duration of database queries in seconds',
      labelNames: ['operation', 'table'],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
      registers: [this.registry],
    });

    // 安全指标初始化 (Security metrics initialization)
    this.sensitiveWordDetected = new Counter({
      name: 'sensitive_word_detected_total',
      help: 'Total number of sensitive words detected',
      labelNames: ['category'],
      registers: [this.registry],
    });

    this.rateLimitExceeded = new Counter({
      name: 'rate_limit_exceeded_total',
      help: 'Total number of rate limit exceeded',
      labelNames: ['endpoint'],
      registers: [this.registry],
    });

    this.authFailures = new Counter({
      name: 'auth_failures_total',
      help: 'Total number of authentication failures',
      labelNames: ['reason'],
      registers: [this.registry],
    });
  }

  /**
   * 获取所有指标（供Prometheus抓取）
   * Get all metrics (for Prometheus scraping)
   */
  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }

  /**
   * 记录HTTP请求
   * Record HTTP request
   */
  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number,
  ): void {
    this.httpRequestTotal.inc({ method, route, status_code: statusCode });
    this.httpRequestDuration.observe(
      { method, route, status_code: statusCode },
      duration / 1000, // 转换为秒 (Convert to seconds)
    );
  }

  /**
   * 记录HTTP错误
   * Record HTTP error
   */
  recordHttpError(method: string, route: string, errorType: string): void {
    this.httpRequestErrors.inc({ method, route, error_type: errorType });
  }

  /**
   * 记录业务事件 (Record business events)
   */
  recordPostCreated(): void {
    this.postCreated.inc();
  }

  recordCommentCreated(): void {
    this.commentCreated.inc();
  }

  recordLikeCreated(): void {
    this.likeCreated.inc();
  }

  recordFollowCreated(): void {
    this.followCreated.inc();
  }

  /**
   * 更新系统指标 (Update system metrics)
   */
  setActiveConnections(count: number): void {
    this.activeConnections.set(count);
  }

  setCacheHitRate(cacheType: string, rate: number): void {
    this.cacheHitRate.set({ cache_type: cacheType }, rate);
  }

  recordDatabaseQuery(
    operation: string,
    table: string,
    duration: number,
  ): void {
    this.databaseQueryDuration.observe({ operation, table }, duration / 1000);
  }

  /**
   * 记录安全事件 (Record security events)
   */
  recordSensitiveWordDetected(category: string): void {
    this.sensitiveWordDetected.inc({ category });
  }

  recordRateLimitExceeded(endpoint: string): void {
    this.rateLimitExceeded.inc({ endpoint });
  }

  recordAuthFailure(reason: string): void {
    this.authFailures.inc({ reason });
  }

  /**
   * 重置所有指标（用于测试）
   * Reset all metrics (for testing)
   */
  resetMetrics(): void {
    this.registry.resetMetrics();
  }
}
