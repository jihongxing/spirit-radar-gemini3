import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { LogFactory } from './LogFactory';

/**
 * 缓存工厂类 - 统一缓存管理
 * Cache Factory - Unified cache management
 *
 * 功能 (Features):
 * 1. Redis连接池管理 (Redis connection pool management)
 * 2. 自动序列化/反序列化 (Auto serialization/deserialization)
 * 3. 缓存过期策略 (Cache expiration strategy)
 * 4. 缓存穿透保护 (Cache penetration protection)
 * 5. 批量操作支持 (Batch operations support)
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * constructor(private readonly cacheFactory: CacheFactory) {}
 *
 * // 基础操作 (Basic operations)
 * await this.cacheFactory.set('key', value, 3600);
 * const value = await this.cacheFactory.get('key');
 *
 * // 缓存穿透保护 (Cache penetration protection)
 * const users = await this.cacheFactory.getOrSet(
 *   'nearby:users',
 *   () => this.fetchFromDB(),
 *   60
 * );
 *
 * // 获取原始Redis客户端用于Geo操作
 * const redis = this.cacheFactory.getClient();
 * await redis.geoadd('locations', lng, lat, userId);
 * ```
 */
@Injectable()
export class CacheFactory {
  private readonly redis: Redis;
  private readonly defaultTTL = 3600; // 默认1小时 (Default 1 hour)
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly configService: ConfigService,
    private readonly logFactory: LogFactory,
  ) {
    // 创建子日志记录器 (Create child logger)
    this.logger = this.logFactory.createChild('CacheFactory');

    // 初始化 Redis 连接 (Initialize Redis connection)
    this.redis = new Redis({
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
      password: this.configService.get('REDIS_PASSWORD'),
      db: this.configService.get('REDIS_DB', 0),
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
    });

    // Redis 事件监听 (Redis event listeners)
    this.redis.on('connect', () => {
      this.logger.log('Redis connected successfully');
    });

    this.redis.on('ready', () => {
      this.logger.log('Redis is ready to accept commands');
    });

    this.redis.on('error', (error: Error) => {
      this.logger.error('Redis connection error', error.stack);
    });

    this.redis.on('close', () => {
      this.logger.warn('Redis connection closed');
    });

    this.redis.on('reconnecting', () => {
      this.logger.warn('Redis reconnecting...');
    });
  }

  /**
   * 设置缓存（自动序列化）
   * Set cache with auto serialization
   *
   * @param key - 缓存键 (Cache key)
   * @param value - 缓存值（任意类型，将自动序列化）(Cache value, will be auto-serialized)
   * @param ttl - 过期时间（秒）(TTL in seconds)
   *
   * @example
   * await cacheFactory.set('user:123', { name: 'John', age: 30 }, 3600);
   */
  async set<T>(
    key: string,
    value: T,
    ttl: number = this.defaultTTL,
  ): Promise<void> {
    const startTime = Date.now();

    try {
      const serialized = JSON.stringify(value);
      await this.redis.setex(key, ttl, serialized);

      this.logger.debug(`Cache set: ${key}`, { ttl, size: serialized.length });
      this.logger.performance('cacheSet', Date.now() - startTime, { key });
    } catch (error) {
      this.logger.error(`Failed to set cache: ${key}`, (error as Error).stack, {
        key,
        ttl,
      });
      throw error;
    }
  }

  /**
   * 获取缓存（自动反序列化）
   * Get cache with auto deserialization
   *
   * @param key - 缓存键 (Cache key)
   * @returns 缓存值或null (Cache value or null)
   *
   * @example
   * const user = await cacheFactory.get<User>('user:123');
   * if (user) {
   *   console.log(user.name);
   * }
   */
  async get<T>(key: string): Promise<T | null> {
    const startTime = Date.now();

    try {
      const value = await this.redis.get(key);

      if (!value) {
        this.logger.debug(`Cache miss: ${key}`);
        return null;
      }

      const deserialized = JSON.parse(value) as T;
      this.logger.debug(`Cache hit: ${key}`);
      this.logger.performance('cacheGet', Date.now() - startTime, {
        key,
        hit: true,
      });

      return deserialized;
    } catch (error) {
      this.logger.error(`Failed to get cache: ${key}`, (error as Error).stack, {
        key,
      });
      return null;
    }
  }

  /**
   * 获取或设置缓存（缓存穿透保护）
   * Get or set cache (cache penetration protection)
   *
   * 如果缓存存在则直接返回，如果不存在则调用工厂函数获取数据并缓存
   * If cache exists, return directly; otherwise call factory function to fetch and cache data
   *
   * @param key - 缓存键 (Cache key)
   * @param factory - 数据工厂函数 (Data factory function)
   * @param ttl - 过期时间（秒）(TTL in seconds)
   * @returns 缓存值 (Cache value)
   *
   * @example
   * const users = await cacheFactory.getOrSet(
   *   'nearby:user123',
   *   async () => {
   *     const data = await this.database.query(...);
   *     return data;
   *   },
   *   60
   * );
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttl: number = this.defaultTTL,
  ): Promise<T> {
    const startTime = Date.now();

    try {
      // 1. 尝试从缓存获取 (Try to get from cache)
      const cached = await this.get<T>(key);
      if (cached !== null) {
        this.logger.debug(`Cache hit (getOrSet): ${key}`);
        return cached;
      }

      // 2. 缓存未命中，从数据源获取 (Cache miss, fetch from source)
      this.logger.debug(`Cache miss (getOrSet): ${key}, fetching from source`);
      const value = await factory();

      // 3. 写入缓存 (Write to cache)
      await this.set(key, value, ttl);

      this.logger.performance('getOrSet', Date.now() - startTime, {
        key,
        hit: false,
      });

      return value;
    } catch (error) {
      this.logger.error(
        `Failed to getOrSet cache: ${key}`,
        (error as Error).stack,
        { key },
      );
      throw error;
    }
  }

  /**
   * 删除缓存
   * Delete cache
   *
   * @param key - 缓存键 (Cache key)
   *
   * @example
   * await cacheFactory.del('user:123');
   */
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
      this.logger.debug(`Cache deleted: ${key}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete cache: ${key}`,
        (error as Error).stack,
        {
          key,
        },
      );
      throw error;
    }
  }

  /**
   * 批量删除缓存（支持通配符）
   * Batch delete cache (supports wildcard)
   *
   * @param pattern - 键模式，支持*通配符 (Key pattern, supports * wildcard)
   *
   * @example
   * await cacheFactory.delPattern('user:*'); // 删除所有user:开头的键
   */
  async delPattern(pattern: string): Promise<void> {
    const startTime = Date.now();

    try {
      const keys = await this.redis.keys(pattern);

      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.logger.log(
          `Deleted ${keys.length} cache keys matching pattern: ${pattern}`,
        );
        this.logger.performance('delPattern', Date.now() - startTime, {
          pattern,
          count: keys.length,
        });
      } else {
        this.logger.debug(`No keys found matching pattern: ${pattern}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to delete cache pattern: ${pattern}`,
        (error as Error).stack,
        { pattern },
      );
      throw error;
    }
  }

  /**
   * 检查缓存是否存在
   * Check if cache exists
   *
   * @param key - 缓存键 (Cache key)
   * @returns 是否存在 (Whether exists)
   *
   * @example
   * if (await cacheFactory.exists('user:123')) {
   *   console.log('Cache exists');
   * }
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error(
        `Failed to check cache existence: ${key}`,
        (error as Error).stack,
        { key },
      );
      return false;
    }
  }

  /**
   * 设置缓存过期时间
   * Set cache expiration
   *
   * @param key - 缓存键 (Cache key)
   * @param ttl - 过期时间（秒）(TTL in seconds)
   *
   * @example
   * await cacheFactory.expire('user:123', 3600);
   */
  async expire(key: string, ttl: number): Promise<void> {
    try {
      await this.redis.expire(key, ttl);
      this.logger.debug(`Set expiration for key: ${key}, TTL: ${ttl}s`);
    } catch (error) {
      this.logger.error(
        `Failed to set cache expiration: ${key}`,
        (error as Error).stack,
        { key, ttl },
      );
      throw error;
    }
  }

  /**
   * 获取缓存剩余过期时间
   * Get cache remaining TTL
   *
   * @param key - 缓存键 (Cache key)
   * @returns 剩余秒数，-1表示永久，-2表示不存在 (Remaining seconds, -1 for permanent, -2 for not exists)
   *
   * @example
   * const ttl = await cacheFactory.ttl('user:123');
   * console.log(`Expires in ${ttl} seconds`);
   */
  async ttl(key: string): Promise<number> {
    try {
      return await this.redis.ttl(key);
    } catch (error) {
      this.logger.error(`Failed to get TTL: ${key}`, (error as Error).stack, {
        key,
      });
      return -2;
    }
  }

  /**
   * 批量获取缓存
   * Batch get cache
   *
   * @param keys - 缓存键数组 (Array of cache keys)
   * @returns 缓存值数组 (Array of cache values)
   *
   * @example
   * const values = await cacheFactory.mget<User>(['user:1', 'user:2', 'user:3']);
   */
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    if (keys.length === 0) return [];

    const startTime = Date.now();

    try {
      const values = await this.redis.mget(...keys);

      const results = values.map((value) => {
        if (!value) return null;
        try {
          return JSON.parse(value) as T;
        } catch {
          return null;
        }
      });

      this.logger.performance('mget', Date.now() - startTime, {
        count: keys.length,
      });

      return results;
    } catch (error) {
      this.logger.error('Failed to mget cache', (error as Error).stack, {
        keys: keys.slice(0, 5), // 只记录前5个键 (Only log first 5 keys)
      });
      return keys.map(() => null);
    }
  }

  /**
   * 批量设置缓存
   * Batch set cache
   *
   * @param entries - 键值对数组 (Array of key-value pairs)
   * @param ttl - 过期时间（秒）(TTL in seconds)
   *
   * @example
   * await cacheFactory.mset([
   *   ['user:1', { name: 'John' }],
   *   ['user:2', { name: 'Jane' }]
   * ], 3600);
   */
  async mset<T>(
    entries: [string, T][],
    ttl: number = this.defaultTTL,
  ): Promise<void> {
    if (entries.length === 0) return;

    const startTime = Date.now();

    try {
      const pipeline = this.redis.pipeline();

      entries.forEach(([key, value]) => {
        const serialized = JSON.stringify(value);
        pipeline.setex(key, ttl, serialized);
      });

      await pipeline.exec();

      this.logger.performance('mset', Date.now() - startTime, {
        count: entries.length,
      });
    } catch (error) {
      this.logger.error('Failed to mset cache', (error as Error).stack, {
        count: entries.length,
      });
      throw error;
    }
  }

  /**
   * 获取原始Redis客户端（用于特殊操作，如Geo、Pub/Sub）
   * Get raw Redis client for special operations (e.g., Geo, Pub/Sub)
   *
   * @returns Redis客户端实例 (Redis client instance)
   *
   * @example
   * const redis = cacheFactory.getClient();
   * await redis.geoadd('locations', 116.4074, 39.9042, 'user:123');
   * const nearby = await redis.georadius('locations', 116.4074, 39.9042, 5, 'km');
   */
  getClient(): Redis {
    return this.redis;
  }

  /**
   * 健康检查
   * Health check
   *
   * @returns 是否健康 (Whether healthy)
   *
   * @example
   * if (await cacheFactory.healthCheck()) {
   *   console.log('Redis is healthy');
   * }
   */
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.redis.ping();
      return result === 'PONG';
    } catch (error) {
      this.logger.error('Redis health check failed', (error as Error).stack);
      return false;
    }
  }

  /**
   * 获取缓存统计信息
   * Get cache statistics
   *
   * @returns 统计信息 (Statistics)
   */
  async getStats(): Promise<{
    connectedClients: number;
    usedMemory: string;
    totalKeys: number;
  }> {
    try {
      const info = await this.redis.info('stats');
      const dbSize = await this.redis.dbsize();

      // 解析info字符串 (Parse info string)
      const lines = info.split('\r\n');
      const stats: Record<string, string> = {};
      lines.forEach((line) => {
        const [key, value] = line.split(':');
        if (key && value) {
          stats[key] = value;
        }
      });

      return {
        connectedClients: parseInt(stats['connected_clients'] || '0', 10),
        usedMemory: stats['used_memory_human'] || 'unknown',
        totalKeys: dbSize,
      };
    } catch (error) {
      this.logger.error('Failed to get cache stats', (error as Error).stack);
      return {
        connectedClients: 0,
        usedMemory: 'unknown',
        totalKeys: 0,
      };
    }
  }

  /**
   * 清空所有缓存（谨慎使用）
   * Flush all cache (use with caution)
   *
   * @example
   * await cacheFactory.flushAll(); // 清空当前数据库所有键
   */
  async flushAll(): Promise<void> {
    try {
      await this.redis.flushdb();
      this.logger.warn('All cache flushed');
    } catch (error) {
      this.logger.error('Failed to flush cache', (error as Error).stack);
      throw error;
    }
  }

  /**
   * 关闭Redis连接
   * Close Redis connection
   */
  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
    this.logger.log('Redis connection closed');
  }
}
