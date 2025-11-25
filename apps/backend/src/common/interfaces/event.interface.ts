/**
 * 事件类型枚举
 * Event type enum
 *
 * 定义所有系统事件类型
 */
export enum EventType {
  // 用户事件 (User events)
  USER_REGISTERED = 'user.registered',
  USER_LOGIN = 'user.login',
  USER_LOGOUT = 'user.logout',
  USER_PROFILE_UPDATED = 'user.profile_updated',
  USER_BANNED = 'user.banned',

  // 位置事件 (Location events)
  LOCATION_UPDATED = 'location.updated',
  NEARBY_USER_FOUND = 'location.nearby_user_found',

  // 社交事件 (Social events)
  USER_FOLLOWED = 'social.user_followed',
  USER_UNFOLLOWED = 'social.user_unfollowed',
  POST_CREATED = 'social.post_created',
  POST_LIKED = 'social.post_liked',
  POST_COMMENTED = 'social.post_commented',

  // 礼物事件 (Gift events)
  GIFT_SENT = 'gift.sent',
  GIFT_RECEIVED = 'gift.received',
  COINS_PURCHASED = 'gift.coins_purchased',
  COINS_CONSUMED = 'gift.coins_consumed',

  // 聊天事件 (Chat events)
  MESSAGE_SENT = 'chat.message_sent',
  MESSAGE_RECEIVED = 'chat.message_received',

  // VIP事件 (VIP events)
  VIP_UPGRADED = 'vip.upgraded',
  VIP_EXPIRED = 'vip.expired',

  // 系统事件 (System events)
  SYSTEM_NOTIFICATION = 'system.notification',
  SYSTEM_MAINTENANCE = 'system.maintenance',
  SYSTEM_ERROR = 'system.error',
}

/**
 * 事件优先级
 * Event priority
 */
export enum EventPriority {
  LOW = 1,
  NORMAL = 5,
  HIGH = 10,
  CRITICAL = 20,
}

/**
 * 事件接口
 * Event interface
 */
export interface IEvent<T = any> {
  type: EventType; // 事件类型 (Event type)
  timestamp: Date; // 时间戳 (Timestamp)
  userId?: string; // 用户ID (User ID)
  data: T; // 事件数据 (Event data)
  priority?: EventPriority; // 优先级 (Priority)
  metadata?: Record<string, any>; // 元数据 (Metadata)
}

/**
 * 事件监听器函数类型
 * Event listener function type
 */
export type EventListener<T = any> = (event: IEvent<T>) => void | Promise<void>;

/**
 * 事件监听器配置
 * Event listener configuration
 */
export interface IEventListenerConfig {
  priority?: EventPriority; // 优先级 (Priority)
  once?: boolean; // 是否只执行一次 (Execute only once)
  async?: boolean; // 是否异步执行 (Execute asynchronously)
}
