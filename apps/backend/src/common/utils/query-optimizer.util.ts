/**
 * 查询优化工具类
 * Query Optimization Utility
 *
 * 为千万级数据量优化的查询工具
 * Optimized for 10M+ scale data queries
 */

/**
 * 分页参数验证和优化
 * Pagination Parameter Validation and Optimization
 */
export class QueryOptimizer {
  /**
   * 最大分页大小限制 (Maximum page size limit)
   */
  private static readonly MAX_PAGE_SIZE = 100;
  private static readonly DEFAULT_PAGE_SIZE = 20;
  private static readonly MIN_PAGE_SIZE = 1;

  /**
   * 验证并优化分页参数
   * Validate and optimize pagination parameters
   */
  static optimizePagination(page?: number, limit?: number) {
    const validatedPage = Math.max(1, page || 1);
    let validatedLimit = limit || this.DEFAULT_PAGE_SIZE;

    // 限制最大页大小以保护数据库
    if (validatedLimit > this.MAX_PAGE_SIZE) {
      validatedLimit = this.MAX_PAGE_SIZE;
    }

    if (validatedLimit < this.MIN_PAGE_SIZE) {
      validatedLimit = this.MIN_PAGE_SIZE;
    }

    const skip = (validatedPage - 1) * validatedLimit;

    return {
      page: validatedPage,
      limit: validatedLimit,
      skip,
      take: validatedLimit,
    };
  }

  /**
   * 计算总页数
   * Calculate total pages
   */
  static calculateTotalPages(total: number, limit: number): number {
    return Math.ceil(total / limit);
  }

  /**
   * 生成分页元数据
   * Generate pagination metadata
   */
  static generatePaginationMeta(total: number, page: number, limit: number) {
    const totalPages = this.calculateTotalPages(total, limit);

    return {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * 优化排序参数
   * Optimize sort parameters
   */
  static optimizeSort<T extends string>(
    sortBy?: T,
    sortOrder: 'asc' | 'desc' = 'desc',
    allowedFields: T[] = [],
  ) {
    // 验证排序字段是否在允许列表中
    if (sortBy && !allowedFields.includes(sortBy)) {
      return { createdAt: 'desc' as const };
    }

    return sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' as const };
  }

  /**
   * 批量操作分批处理
   * Batch processing for bulk operations
   */
  static async processBatch<T, R>(
    items: T[],
    batchSize: number,
    processor: (batch: T[]) => Promise<R[]>,
  ): Promise<R[]> {
    const results: R[] = [];

    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const batchResults = await processor(batch);
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * 生成缓存键
   * Generate cache key
   */
  static generateCacheKey(prefix: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map((key) => `${key}:${params[key]}`)
      .join(':');

    return `${prefix}:${sortedParams}`;
  }

  /**
   * 查询性能监控装饰器
   * Query performance monitoring decorator
   */
  static async withPerformanceMonitoring<T>(
    queryName: string,
    query: () => Promise<T>,
    logger?: any,
  ): Promise<T> {
    const startTime = Date.now();

    try {
      const result = await query();
      const duration = Date.now() - startTime;

      if (logger) {
        logger.performance(queryName, duration, {
          status: 'success',
        });
      }

      // 如果查询超过1秒，记录警告
      if (duration > 1000 && logger) {
        logger.warn(`Slow query detected: ${queryName} took ${duration}ms`);
      }

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      if (logger) {
        logger.performance(queryName, duration, {
          status: 'error',
          error: error.message,
        });
      }

      throw error;
    }
  }

  /**
   * 游标分页优化 (Cursor-based Pagination)
   * 适用于大数据量场景，比offset分页更高效
   */
  static optimizeCursorPagination(
    cursor?: string,
    limit: number = this.DEFAULT_PAGE_SIZE,
  ) {
    const validatedLimit = Math.min(limit, this.MAX_PAGE_SIZE);

    return {
      cursor: cursor || undefined,
      take: validatedLimit + 1, // 多取一条用于判断是否还有下一页
      skip: cursor ? 1 : 0, // 跳过cursor本身
    };
  }

  /**
   * 处理游标分页结果
   * Process cursor pagination result
   */
  static processCursorResult<T extends { id: string }>(
    items: T[],
    limit: number,
  ) {
    const hasNext = items.length > limit;
    const results = hasNext ? items.slice(0, -1) : items;
    const nextCursor = hasNext ? results[results.length - 1]?.id : null;

    return {
      items: results,
      hasNext,
      nextCursor,
    };
  }

  /**
   * 全文搜索优化
   * Full-text search optimization
   */
  static optimizeSearch(searchTerm?: string) {
    if (!searchTerm || searchTerm.trim() === '') {
      return undefined;
    }

    // 清理搜索词
    const cleanedTerm = searchTerm
      .trim()
      .replace(/[^\w\s\u4e00-\u9fa5]/g, '') // 保留中英文和数字
      .slice(0, 100); // 限制长度

    if (cleanedTerm.length < 2) {
      return undefined;
    }

    // 生成PostgreSQL全文搜索查询
    return {
      contains: cleanedTerm,
      mode: 'insensitive' as const, // 不区分大小写
    };
  }

  /**
   * 范围查询优化
   * Range query optimization
   */
  static optimizeDateRange(startDate?: Date, endDate?: Date) {
    const now = new Date();

    return {
      gte: startDate || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), // 默认30天前
      lte: endDate || now,
    };
  }

  /**
   * 地理位置查询优化 (LBS)
   * Geographic location query optimization
   */
  static optimizeGeoQuery(lat: number, lng: number, radiusKm: number = 5) {
    // 限制搜索半径（防止过大范围查询）
    const maxRadius = 50; // 最大50公里
    const validatedRadius = Math.min(radiusKm, maxRadius);

    // 计算经纬度范围（简化算法，1度约111km）
    const latDelta = validatedRadius / 111;
    const lngDelta = validatedRadius / (111 * Math.cos((lat * Math.PI) / 180));

    return {
      lat: {
        gte: lat - latDelta,
        lte: lat + latDelta,
      },
      lng: {
        gte: lng - lngDelta,
        lte: lng + lngDelta,
      },
      radius: validatedRadius,
    };
  }

  /**
   * IN查询优化
   * IN query optimization
   */
  static optimizeInQuery<T>(values: T[], maxSize: number = 1000): T[] {
    // 限制IN查询的数组大小
    if (values.length > maxSize) {
      return values.slice(0, maxSize);
    }
    return values;
  }

  /**
   * 查询结果预加载优化
   * Query result preloading optimization
   */
  static generateIncludeConfig(relations: string[] = [], maxDepth: number = 2) {
    // 防止过深的关联查询导致性能问题
    const safeRelations = relations.slice(0, maxDepth);

    return safeRelations.reduce(
      (config, relation) => {
        config[relation] = true;
        return config;
      },
      {} as Record<string, boolean>,
    );
  }
}

/**
 * 查询性能指标
 * Query Performance Metrics
 */
export interface QueryMetrics {
  queryName: string;
  duration: number;
  status: 'success' | 'error';
  recordCount?: number;
  cacheHit?: boolean;
  timestamp: Date;
}

/**
 * 查询优化建议
 * Query Optimization Suggestions
 */
export class QueryAnalyzer {
  /**
   * 分析查询性能并给出优化建议
   * Analyze query performance and provide optimization suggestions
   */
  static analyzeQueryPerformance(metrics: QueryMetrics): string[] {
    const suggestions: string[] = [];

    // 慢查询检测
    if (metrics.duration > 1000) {
      suggestions.push(
        `查询 ${metrics.queryName} 耗时 ${metrics.duration}ms，建议添加索引或优化查询条件`,
      );
    }

    // 大结果集检测
    if (metrics.recordCount && metrics.recordCount > 1000) {
      suggestions.push(
        `查询 ${metrics.queryName} 返回 ${metrics.recordCount} 条记录，建议使用游标分页`,
      );
    }

    // 缓存未命中检测
    if (metrics.cacheHit === false && metrics.duration > 500) {
      suggestions.push(
        `查询 ${metrics.queryName} 缓存未命中且耗时较长，建议优化缓存策略`,
      );
    }

    return suggestions;
  }
}
