import { Injectable } from '@nestjs/common';
import { LogFactory } from './LogFactory';
import {
  EventType,
  EventPriority,
  IEvent,
  EventListener,
  IEventListenerConfig,
} from '../interfaces/event.interface';

/**
 * 事件工厂类 - 统一事件管理
 * Event Factory - Unified event management
 *
 * 功能 (Features):
 * 1. 事件发布/订阅机制 (Event publish/subscribe mechanism)
 * 2. 同步/异步事件处理 (Sync/async event handling)
 * 3. 事件优先级支持 (Event priority support)
 * 4. 事件监听器管理 (Event listener management)
 * 5. 自动日志记录 (Automatic logging)
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * constructor(private readonly eventFactory: EventFactory) {}
 *
 * // 监听事件
 * this.eventFactory.on(EventType.USER_REGISTERED, async (event) => {
 *   console.log('User registered:', event.data);
 * });
 *
 * // 发射事件
 * await this.eventFactory.emit(EventType.USER_REGISTERED, {
 *   userId: '123',
 *   phone: '13800138000',
 * });
 * ```
 */
@Injectable()
export class EventFactory {
  private readonly logger: ReturnType<LogFactory['createChild']>;
  private readonly listeners: Map<
    EventType,
    Array<{ listener: EventListener; config: IEventListenerConfig }>
  >;

  constructor(private readonly logFactory: LogFactory) {
    this.logger = this.logFactory.createChild('EventFactory');
    this.listeners = new Map();

    this.logger.log('EventFactory initialized');
  }

  /**
   * 注册事件监听器
   * Register event listener
   *
   * @param eventType - 事件类型 (Event type)
   * @param listener - 监听器函数 (Listener function)
   * @param config - 监听器配置 (Listener configuration)
   *
   * @example
   * eventFactory.on(EventType.USER_REGISTERED, async (event) => {
   *   console.log('New user:', event.data);
   * }, { priority: EventPriority.HIGH });
   */
  on<T = any>(
    eventType: EventType,
    listener: EventListener<T>,
    config: IEventListenerConfig = {},
  ): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }

    const listeners = this.listeners.get(eventType)!;

    // 添加监听器 (Add listener)
    listeners.push({
      listener: listener as EventListener,
      config: {
        priority: config.priority || EventPriority.NORMAL,
        once: config.once || false,
        async: config.async !== false, // 默认异步 (Default async)
      },
    });

    // 按优先级排序 (Sort by priority)
    listeners.sort(
      (a, b) => (b.config.priority || 0) - (a.config.priority || 0),
    );

    this.logger.debug(`Event listener registered: ${eventType}`, {
      totalListeners: listeners.length,
      priority: config.priority || EventPriority.NORMAL,
    });
  }

  /**
   * 注册一次性事件监听器
   * Register one-time event listener
   *
   * @param eventType - 事件类型 (Event type)
   * @param listener - 监听器函数 (Listener function)
   *
   * @example
   * eventFactory.once(EventType.USER_LOGIN, (event) => {
   *   console.log('User logged in:', event.data);
   * });
   */
  once<T = any>(eventType: EventType, listener: EventListener<T>): void {
    this.on(eventType, listener, { once: true });
  }

  /**
   * 移除事件监听器
   * Remove event listener
   *
   * @param eventType - 事件类型 (Event type)
   * @param listener - 监听器函数 (Listener function to remove)
   *
   * @example
   * const handler = (event) => console.log(event);
   * eventFactory.on(EventType.USER_LOGIN, handler);
   * eventFactory.off(EventType.USER_LOGIN, handler);
   */
  off<T = any>(eventType: EventType, listener?: EventListener<T>): void {
    if (!this.listeners.has(eventType)) {
      return;
    }

    if (!listener) {
      // 移除所有监听器 (Remove all listeners)
      this.listeners.delete(eventType);
      this.logger.debug(`All listeners removed for event: ${eventType}`);
      return;
    }

    // 移除特定监听器 (Remove specific listener)
    const listeners = this.listeners.get(eventType)!;
    const index = listeners.findIndex((l) => l.listener === listener);

    if (index !== -1) {
      listeners.splice(index, 1);
      this.logger.debug(`Listener removed for event: ${eventType}`);

      // 如果没有监听器了，删除整个事件类型 (If no listeners left, remove event type)
      if (listeners.length === 0) {
        this.listeners.delete(eventType);
      }
    }
  }

  /**
   * 发射事件（异步）
   * Emit event (async)
   *
   * @param eventType - 事件类型 (Event type)
   * @param data - 事件数据 (Event data)
   * @param options - 事件选项 (Event options)
   *
   * @example
   * await eventFactory.emit(EventType.USER_REGISTERED, {
   *   userId: '123',
   *   username: 'john',
   * }, {
   *   userId: '123',
   *   priority: EventPriority.HIGH
   * });
   */
  async emit<T = any>(
    eventType: EventType,
    data: T,
    options: {
      userId?: string;
      priority?: EventPriority;
      metadata?: Record<string, any>;
    } = {},
  ): Promise<void> {
    const startTime = Date.now();

    // 创建事件对象 (Create event object)
    const event: IEvent<T> = {
      type: eventType,
      timestamp: new Date(),
      userId: options.userId,
      data,
      priority: options.priority || EventPriority.NORMAL,
      metadata: options.metadata,
    };

    // 记录事件日志 (Log event)
    this.logger.debug(`Event emitted: ${eventType}`, {
      userId: options.userId,
      priority: options.priority,
    });

    // 记录业务日志 (Record business log)
    this.logger.business(eventType, options.userId, {
      eventData: data,
      ...options.metadata,
    });

    // 获取监听器 (Get listeners)
    const listeners = this.listeners.get(eventType);
    if (!listeners || listeners.length === 0) {
      this.logger.debug(`No listeners for event: ${eventType}`);
      return;
    }

    // 执行监听器 (Execute listeners)
    const promises: Promise<void>[] = [];
    const listenersToRemove: Array<{
      listener: EventListener;
      config: IEventListenerConfig;
    }> = [];

    for (const { listener, config } of listeners) {
      try {
        if (config.async) {
          // 异步执行 (Async execution)
          const promise = Promise.resolve(listener(event)).catch((error) => {
            this.logger.error(
              `Error in event listener for ${eventType}`,
              (error as Error).stack,
              { eventType },
            );
          });
          promises.push(promise);
        } else {
          // 同步执行 (Sync execution)
          await listener(event);
        }

        // 如果是一次性监听器，标记为待移除 (Mark for removal if once)
        if (config.once) {
          listenersToRemove.push({ listener, config });
        }
      } catch (error) {
        this.logger.error(
          `Error in event listener for ${eventType}`,
          (error as Error).stack,
          { eventType },
        );
      }
    }

    // 等待所有异步监听器完成 (Wait for all async listeners)
    if (promises.length > 0) {
      await Promise.all(promises);
    }

    // 移除一次性监听器 (Remove one-time listeners)
    for (const { listener } of listenersToRemove) {
      this.off(eventType, listener);
    }

    // 记录性能日志 (Record performance log)
    this.logger.performance('emitEvent', Date.now() - startTime, {
      eventType,
      listenerCount: listeners.length,
    });
  }

  /**
   * 发射同步事件
   * Emit synchronous event
   *
   * @param eventType - 事件类型 (Event type)
   * @param data - 事件数据 (Event data)
   * @param options - 事件选项 (Event options)
   *
   * @example
   * eventFactory.emitSync(EventType.USER_LOGIN, {
   *   userId: '123',
   *   loginTime: new Date(),
   * });
   */
  emitSync<T = any>(
    eventType: EventType,
    data: T,
    options: {
      userId?: string;
      priority?: EventPriority;
      metadata?: Record<string, any>;
    } = {},
  ): void {
    const startTime = Date.now();

    // 创建事件对象 (Create event object)
    const event: IEvent<T> = {
      type: eventType,
      timestamp: new Date(),
      userId: options.userId,
      data,
      priority: options.priority || EventPriority.NORMAL,
      metadata: options.metadata,
    };

    // 记录事件日志 (Log event)
    this.logger.debug(`Event emitted (sync): ${eventType}`, {
      userId: options.userId,
    });

    // 获取监听器 (Get listeners)
    const listeners = this.listeners.get(eventType);
    if (!listeners || listeners.length === 0) {
      return;
    }

    // 同步执行监听器 (Execute listeners synchronously)
    const listenersToRemove: Array<{
      listener: EventListener;
      config: IEventListenerConfig;
    }> = [];

    for (const { listener, config } of listeners) {
      try {
        // 强制同步执行 (Force sync execution)
        const result = listener(event);

        // 如果返回Promise，警告 (Warn if returns Promise)
        if (result instanceof Promise) {
          this.logger.warn(
            `Listener for ${eventType} returned Promise in sync mode, use emit() for async`,
          );
        }

        // 如果是一次性监听器，标记为待移除 (Mark for removal if once)
        if (config.once) {
          listenersToRemove.push({ listener, config });
        }
      } catch (error) {
        this.logger.error(
          `Error in event listener for ${eventType}`,
          (error as Error).stack,
          { eventType },
        );
      }
    }

    // 移除一次性监听器 (Remove one-time listeners)
    for (const { listener } of listenersToRemove) {
      this.off(eventType, listener);
    }

    // 记录性能日志 (Record performance log)
    this.logger.performance('emitEventSync', Date.now() - startTime, {
      eventType,
      listenerCount: listeners.length,
    });
  }

  /**
   * 获取事件监听器数量
   * Get event listener count
   *
   * @param eventType - 事件类型（可选，不传则返回总数）(Event type, optional)
   * @returns 监听器数量 (Listener count)
   *
   * @example
   * const count = eventFactory.listenerCount(EventType.USER_REGISTERED);
   * const totalCount = eventFactory.listenerCount();
   */
  listenerCount(eventType?: EventType): number {
    if (eventType) {
      const listeners = this.listeners.get(eventType);
      return listeners ? listeners.length : 0;
    }

    // 返回所有事件的监听器总数 (Return total listener count)
    let total = 0;
    for (const listeners of this.listeners.values()) {
      total += listeners.length;
    }
    return total;
  }

  /**
   * 获取所有已注册的事件类型
   * Get all registered event types
   *
   * @returns 事件类型数组 (Array of event types)
   *
   * @example
   * const eventTypes = eventFactory.eventTypes();
   * console.log('Registered events:', eventTypes);
   */
  eventTypes(): EventType[] {
    return Array.from(this.listeners.keys());
  }

  /**
   * 清除所有监听器
   * Clear all listeners
   *
   * @example
   * eventFactory.removeAllListeners();
   */
  removeAllListeners(): void {
    const eventCount = this.listeners.size;
    this.listeners.clear();
    this.logger.log(`All event listeners removed (${eventCount} event types)`);
  }

  /**
   * 检查是否有监听器
   * Check if has listeners
   *
   * @param eventType - 事件类型 (Event type)
   * @returns 是否有监听器 (Whether has listeners)
   *
   * @example
   * if (eventFactory.hasListeners(EventType.USER_REGISTERED)) {
   *   console.log('Has listeners');
   * }
   */
  hasListeners(eventType: EventType): boolean {
    const listeners = this.listeners.get(eventType);
    return listeners !== undefined && listeners.length > 0;
  }

  /**
   * 获取统计信息
   * Get statistics
   *
   * @returns 统计信息 (Statistics)
   *
   * @example
   * const stats = eventFactory.getStats();
   * console.log('Event stats:', stats);
   */
  getStats(): {
    totalEventTypes: number;
    totalListeners: number;
    eventTypes: Array<{ type: EventType; listenerCount: number }>;
  } {
    const eventTypes: Array<{ type: EventType; listenerCount: number }> = [];

    for (const [type, listeners] of this.listeners.entries()) {
      eventTypes.push({
        type,
        listenerCount: listeners.length,
      });
    }

    return {
      totalEventTypes: this.listeners.size,
      totalListeners: this.listenerCount(),
      eventTypes: eventTypes.sort((a, b) => b.listenerCount - a.listenerCount),
    };
  }
}
