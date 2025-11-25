/**
 * 错误码枚举
 * Error code enum
 *
 * 统一的错误码定义，便于前端识别和处理
 */
export enum ErrorCode {
  // 用户相关错误 (User related errors)
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  USER_BANNED = 'USER_BANNED',
  PHONE_ALREADY_REGISTERED = 'PHONE_ALREADY_REGISTERED',

  // 认证相关错误 (Authentication related errors)
  UNAUTHORIZED = 'UNAUTHORIZED',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  PERMISSION_DENIED = 'PERMISSION_DENIED',

  // 资源相关错误 (Resource related errors)
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  GIFT_NOT_FOUND = 'GIFT_NOT_FOUND',
  POST_NOT_FOUND = 'POST_NOT_FOUND',
  COMMENT_NOT_FOUND = 'COMMENT_NOT_FOUND',

  // 业务逻辑错误 (Business logic errors)
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  CANNOT_SEND_GIFT_TO_SELF = 'CANNOT_SEND_GIFT_TO_SELF',
  CANNOT_FOLLOW_SELF = 'CANNOT_FOLLOW_SELF',
  ALREADY_FOLLOWED = 'ALREADY_FOLLOWED',
  NOT_FOLLOWING = 'NOT_FOLLOWING',
  ALREADY_LIKED = 'ALREADY_LIKED',
  NOT_LIKED = 'NOT_LIKED',

  // 验证错误 (Validation errors)
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_PHONE_NUMBER = 'INVALID_PHONE_NUMBER',
  INVALID_COORDINATES = 'INVALID_COORDINATES',
  INVALID_PARAMETER = 'INVALID_PARAMETER',

  // 限流和安全 (Rate limit and security)
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  SENSITIVE_CONTENT = 'SENSITIVE_CONTENT',

  // 系统错误 (System errors)
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR = 'DATABASE_ERROR',
  REDIS_ERROR = 'REDIS_ERROR',
  THIRD_PARTY_ERROR = 'THIRD_PARTY_ERROR',
}

/**
 * 业务异常响应接口
 * Business exception response interface
 */
export interface IExceptionResponse {
  statusCode: number; // HTTP状态码 (HTTP status code)
  errorCode: ErrorCode; // 业务错误码 (Business error code)
  message: string; // 错误消息 (Error message)
  timestamp: string; // 时间戳 (Timestamp)
  path?: string; // 请求路径 (Request path)
  metadata?: Record<string, any>; // 附加元数据 (Additional metadata)
}
