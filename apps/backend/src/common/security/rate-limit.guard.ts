/**
 * 速率限制守卫
 * Rate Limiting Guard
 *
 * 防止恶意用户频繁请求API
 * Prevent malicious users from making too many requests
 */

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CacheFactory } from '../factories/CacheFactory';

// 速率限制元数据键 (Rate limit metadata key)
export const RATE_LIMIT_KEY = 'rateLimit';

// 速率限制配置接口 (Rate limit configuration interface)
export interface RateLimitConfig {
  points: number; // 允许的请求数 (Number of allowed requests)
  duration: number; // 时间窗口（秒）(Time window in seconds)
  blockDuration?: number; // 阻止时长（秒）(Block duration in seconds)
}

// 速率限制装饰器 (Rate limit decorator)
export const RateLimit = (config: RateLimitConfig) => {
  return (target: any, key?: string, descriptor?: PropertyDescriptor) => {
    if (descriptor) {
      Reflect.defineMetadata(RATE_LIMIT_KEY, config, descriptor.value);
      return descriptor;
    }
    Reflect.defineMetadata(RATE_LIMIT_KEY, config, target);
    return target;
  };
};

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly cacheFactory: CacheFactory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 获取速率限制配置 (Get rate limit configuration)
    const config = this.reflector.get<RateLimitConfig>(
      RATE_LIMIT_KEY,
      context.getHandler(),
    );

    if (!config) {
      return true; // 没有配置速率限制，允许通过 (No rate limit configured, allow)
    }

    const request = context.switchToHttp().getRequest();
    const key = this.getKey(request, context);

    // 检查速率限制 (Check rate limit)
    const isAllowed = await this.checkRateLimit(key, config);

    if (!isAllowed) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: '请求过于频繁，请稍后再试',
          error: 'Too Many Requests',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  /**
   * 生成速率限制键
   * Generate rate limit key
   */
  private getKey(request: any, context: ExecutionContext): string {
    // 使用IP地址 + 路由路径作为键 (Use IP address + route path as key)
    const ip = this.getClientIp(request);
    const path = request.route?.path || request.url;
    const method = request.method;

    return `rate_limit:${ip}:${method}:${path}`;
  }

  /**
   * 获取客户端IP地址
   * Get client IP address
   */
  private getClientIp(request: any): string {
    // 尝试从各种headers中获取真实IP (Try to get real IP from various headers)
    return (
      request.headers['x-forwarded-for']?.split(',')[0] ||
      request.headers['x-real-ip'] ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      'unknown'
    );
  }

  /**
   * 检查速率限制
   * Check rate limit
   */
  private async checkRateLimit(
    key: string,
    config: RateLimitConfig,
  ): Promise<boolean> {
    try {
      // 获取当前请求计数 (Get current request count)
      const count = await this.cacheFactory.get<number>(key);

      if (count === null || count === undefined) {
        // 首次请求，设置计数为1 (First request, set count to 1)
        await this.cacheFactory.set(key, 1, config.duration);
        return true;
      }

      if (count >= config.points) {
        // 超过限制 (Exceeded limit)
        if (config.blockDuration) {
          // 延长阻止时间 (Extend block duration)
          await this.cacheFactory.set(key, count + 1, config.blockDuration);
        }
        return false;
      }

      // 增加计数 (Increment count)
      await this.cacheFactory.set(key, count + 1, config.duration);
      return true;
    } catch (error) {
      // 缓存错误时允许请求通过，但记录错误 (Allow request on cache error, but log it)
      console.error('Rate limit check error:', error);
      return true;
    }
  }
}

/**
 * 预定义的速率限制配置 (Predefined rate limit configurations)
 */
export const RateLimitPresets = {
  // 严格限制：10次/分钟 (Strict: 10 requests per minute)
  STRICT: {
    points: 10,
    duration: 60,
    blockDuration: 300, // 超限后阻止5分钟
  },

  // 一般限制：30次/分钟 (Normal: 30 requests per minute)
  NORMAL: {
    points: 30,
    duration: 60,
    blockDuration: 180, // 超限后阻止3分钟
  },

  // 宽松限制：100次/分钟 (Loose: 100 requests per minute)
  LOOSE: {
    points: 100,
    duration: 60,
    blockDuration: 60, // 超限后阻止1分钟
  },

  // 登录限制：5次/5分钟 (Login: 5 attempts per 5 minutes)
  LOGIN: {
    points: 5,
    duration: 300,
    blockDuration: 900, // 超限后阻止15分钟
  },

  // 注册限制：3次/小时 (Registration: 3 times per hour)
  REGISTER: {
    points: 3,
    duration: 3600,
    blockDuration: 7200, // 超限后阻止2小时
  },

  // 发布内容：20次/小时 (Content posting: 20 times per hour)
  POST_CONTENT: {
    points: 20,
    duration: 3600,
    blockDuration: 1800, // 超限后阻止30分钟
  },
};
