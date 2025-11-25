import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * 日志工厂类 - 统一日志管理
 * Log Factory - Unified logging management
 *
 * 功能 (Features):
 * 1. 统一日志格式 (Unified log format)
 * 2. 日志级别控制 (Log level control)
 * 3. 彩色控制台输出 (Colored console output)
 * 4. 性能监控日志 (Performance monitoring logs)
 * 5. 业务追踪日志 (Business tracking logs)
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * constructor(private readonly logFactory: LogFactory) {}
 *
 * this.logFactory.log('用户登录成功', 'AuthService', { userId: '123' });
 * this.logFactory.error('数据库连接失败', error.stack, 'DatabaseService');
 * this.logFactory.performance('查询附近用户', 150, { radius: 5 });
 * this.logFactory.business('礼物发送', 'user123', { giftId: 'gift456' });
 * ```
 */
@Injectable()
export class LogFactory {
  private readonly serviceName: string;
  private readonly logLevel: string;

  // ANSI颜色代码 (ANSI color codes)
  private readonly colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    // 前景色 (Foreground colors)
    black: '\x1b[30m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    gray: '\x1b[90m',
  };

  constructor(
    private readonly configService: ConfigService,
    serviceName: string = 'SpiritRadar',
  ) {
    this.serviceName = serviceName;
    this.logLevel = this.configService.get<string>('LOG_LEVEL', 'info');
  }

  /**
   * 信息日志 (Info log)
   * 记录常规信息
   */
  log(message: string, context?: string, metadata?: Record<string, any>): void {
    this.write('INFO', message, context, metadata);
  }

  /**
   * 错误日志 (Error log)
   * 记录错误信息，包含堆栈跟踪
   */
  error(
    message: string,
    trace?: string,
    context?: string,
    metadata?: Record<string, any>,
  ): void {
    this.write('ERROR', message, context, { trace, ...metadata });
  }

  /**
   * 警告日志 (Warning log)
   * 记录需要注意的警告信息
   */
  warn(
    message: string,
    context?: string,
    metadata?: Record<string, any>,
  ): void {
    this.write('WARN', message, context, metadata);
  }

  /**
   * 调试日志 (Debug log)
   * 仅在 LOG_LEVEL=debug 时输出
   */
  debug(
    message: string,
    context?: string,
    metadata?: Record<string, any>,
  ): void {
    if (this.logLevel === 'debug') {
      this.write('DEBUG', message, context, metadata);
    }
  }

  /**
   * 详细日志 (Verbose log)
   * 用于输出详细的运行信息
   */
  verbose(
    message: string,
    context?: string,
    metadata?: Record<string, any>,
  ): void {
    if (this.logLevel === 'debug' || this.logLevel === 'verbose') {
      this.write('VERBOSE', message, context, metadata);
    }
  }

  /**
   * 性能监控日志 (Performance log)
   * 记录操作耗时和性能指标
   *
   * @param action - 操作名称 (Action name)
   * @param durationMs - 耗时(毫秒) (Duration in milliseconds)
   * @param metadata - 附加元数据 (Additional metadata)
   *
   * @example
   * const startTime = Date.now();
   * await someOperation();
   * this.logFactory.performance('someOperation', Date.now() - startTime, { userId });
   */
  performance(
    action: string,
    durationMs: number,
    metadata?: Record<string, any>,
  ): void {
    const level = durationMs > 1000 ? 'WARN' : 'INFO';
    const message = `[PERF] ${action} completed in ${durationMs}ms`;
    this.write(level, message, 'Performance', {
      ...metadata,
      action,
      durationMs,
    });
  }

  /**
   * 业务日志 (Business log)
   * 记录业务事件和用户行为
   *
   * @param event - 事件名称 (Event name)
   * @param userId - 用户ID (User ID)
   * @param metadata - 附加元数据 (Additional metadata)
   *
   * @example
   * this.logFactory.business('gift_sent', senderId, { giftId, receiverId, amount: 100 });
   */
  business(
    event: string,
    userId?: string,
    metadata?: Record<string, any>,
  ): void {
    const message = `[BIZ] ${event}${userId ? ` (user: ${userId})` : ''}`;
    this.write('INFO', message, 'Business', {
      ...metadata,
      event,
      userId,
    });
  }

  /**
   * 写入日志的核心方法
   * Core method to write logs
   */
  private write(
    level: string,
    message: string,
    context?: string,
    metadata?: Record<string, any>,
  ): void {
    const timestamp = new Date().toISOString();
    const contextName = context || 'App';

    // 根据日志级别选择颜色 (Choose color by log level)
    let levelColor: string;
    let levelBadge: string;

    switch (level) {
      case 'DEBUG':
        levelColor = this.colors.cyan;
        levelBadge = 'DEBUG';
        break;
      case 'VERBOSE':
        levelColor = this.colors.gray;
        levelBadge = 'VERB ';
        break;
      case 'INFO':
        levelColor = this.colors.green;
        levelBadge = 'INFO ';
        break;
      case 'WARN':
        levelColor = this.colors.yellow;
        levelBadge = 'WARN ';
        break;
      case 'ERROR':
        levelColor = this.colors.red;
        levelBadge = 'ERROR';
        break;
      default:
        levelColor = this.colors.reset;
        levelBadge = 'LOG  ';
    }

    // 格式化输出 (Format output)
    const timestampStr = `${this.colors.dim}${timestamp}${this.colors.reset}`;
    const levelStr = `${levelColor}${this.colors.bright}[${levelBadge}]${this.colors.reset}`;
    const contextStr = `${this.colors.yellow}[${contextName}]${this.colors.reset}`;
    const messageStr = message;

    // 输出到控制台 (Output to console)
    console.log(`${timestampStr} ${levelStr} ${contextStr} ${messageStr}`);

    // 输出元数据 (Output metadata)
    if (metadata && Object.keys(metadata).length > 0) {
      // 过滤掉 trace 字段，单独处理
      const { trace, ...restMetadata } = metadata;

      if (Object.keys(restMetadata).length > 0) {
        console.log(
          `${this.colors.dim}  Metadata:${this.colors.reset}`,
          JSON.stringify(restMetadata, null, 2),
        );
      }

      // 输出错误堆栈 (Output error stack)
      if (trace) {
        console.log(`${this.colors.red}  ${trace}${this.colors.reset}`);
      }
    }
  }

  /**
   * 创建子日志记录器（带上下文）
   * Create child logger with preset context
   *
   * @param context - 上下文名称 (Context name)
   * @returns 带有预设上下文的子日志记录器
   *
   * @example
   * const radarLogger = logFactory.createChild('RadarService');
   * radarLogger.log('查询附近用户');
   */
  createChild(context: string): ChildLogger {
    return new ChildLogger(this, context);
  }
}

/**
 * 子日志记录器
 * Child logger with preset context
 *
 * 提供带有预设上下文的日志方法，简化日志调用
 */
export class ChildLogger {
  constructor(
    private readonly parent: LogFactory,
    private readonly context: string,
  ) {}

  debug(message: string, metadata?: Record<string, any>): void {
    this.parent.debug(message, this.context, metadata);
  }

  verbose(message: string, metadata?: Record<string, any>): void {
    this.parent.verbose(message, this.context, metadata);
  }

  log(message: string, metadata?: Record<string, any>): void {
    this.parent.log(message, this.context, metadata);
  }

  warn(message: string, metadata?: Record<string, any>): void {
    this.parent.warn(message, this.context, metadata);
  }

  error(message: string, trace?: string, metadata?: Record<string, any>): void {
    this.parent.error(message, trace, this.context, metadata);
  }

  performance(
    action: string,
    durationMs: number,
    metadata?: Record<string, any>,
  ): void {
    this.parent.performance(action, durationMs, metadata);
  }

  business(
    event: string,
    userId?: string,
    metadata?: Record<string, any>,
  ): void {
    this.parent.business(event, userId, metadata);
  }
}
