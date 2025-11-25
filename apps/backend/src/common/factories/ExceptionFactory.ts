import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { LogFactory } from './LogFactory';
import {
  ErrorCode,
  IExceptionResponse,
} from '../interfaces/exception.interface';

/**
 * 业务异常类
 * Business exception class
 *
 * 继承自HttpException，添加业务错误码支持
 */
export class BusinessException extends HttpException {
  public readonly errorCode: ErrorCode;
  public readonly metadata?: Record<string, any>;

  constructor(
    errorCode: ErrorCode,
    message: string,
    statusCode: number = HttpStatus.BAD_REQUEST,
    metadata?: Record<string, any>,
  ) {
    const response: IExceptionResponse = {
      statusCode,
      errorCode,
      message,
      timestamp: new Date().toISOString(),
      metadata,
    };

    super(response, statusCode);
    this.errorCode = errorCode;
    this.metadata = metadata;
  }
}

/**
 * 异常工厂类 - 统一异常处理
 * Exception Factory - Unified exception handling
 *
 * 功能 (Features):
 * 1. 统一创建业务异常 (Unified business exception creation)
 * 2. 标准化错误响应格式 (Standardized error response format)
 * 3. 自动日志记录 (Automatic logging)
 * 4. 中英双语错误消息 (Bilingual error messages)
 *
 * 使用示例 (Usage Example):
 * ```typescript
 * constructor(private readonly exceptionFactory: ExceptionFactory) {}
 *
 * // 抛出用户不存在异常
 * throw this.exceptionFactory.userNotFound(userId);
 *
 * // 抛出余额不足异常
 * throw this.exceptionFactory.insufficientBalance(required, current);
 * ```
 */
@Injectable()
export class ExceptionFactory {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(private readonly logFactory: LogFactory) {
    this.logger = this.logFactory.createChild('ExceptionFactory');
  }

  // ==================== 用户相关异常 (User related exceptions) ====================

  /**
   * 用户不存在
   * User not found
   */
  userNotFound(userId: string): BusinessException {
    this.logger.warn(`User not found: ${userId}`);
    return new BusinessException(
      ErrorCode.USER_NOT_FOUND,
      '用户不存在 (User not found)',
      HttpStatus.NOT_FOUND,
      { userId },
    );
  }

  /**
   * 用户已存在
   * User already exists
   */
  userAlreadyExists(phone: string): BusinessException {
    this.logger.warn(`User already exists: ${phone}`);
    return new BusinessException(
      ErrorCode.USER_ALREADY_EXISTS,
      '用户已存在 (User already exists)',
      HttpStatus.CONFLICT,
      { phone },
    );
  }

  /**
   * 手机号已注册
   * Phone already registered
   */
  phoneAlreadyRegistered(phone: string): BusinessException {
    this.logger.warn(`Phone already registered: ${phone}`);
    return new BusinessException(
      ErrorCode.PHONE_ALREADY_REGISTERED,
      '该手机号已注册 (Phone number already registered)',
      HttpStatus.CONFLICT,
      { phone },
    );
  }

  /**
   * 用户已被封禁
   * User banned
   */
  userBanned(userId: string, reason?: string): BusinessException {
    this.logger.warn(`User banned: ${userId}`, { reason });
    return new BusinessException(
      ErrorCode.USER_BANNED,
      '账号已被封禁 (Account has been banned)',
      HttpStatus.FORBIDDEN,
      { userId, reason },
    );
  }

  // ==================== 认证相关异常 (Authentication related exceptions) ====================

  /**
   * 用户名或密码错误
   * Invalid credentials
   */
  invalidCredentials(): BusinessException {
    this.logger.warn('Invalid credentials attempt');
    return new BusinessException(
      ErrorCode.INVALID_CREDENTIALS,
      '手机号或密码错误 (Invalid phone number or password)',
      HttpStatus.UNAUTHORIZED,
    );
  }

  /**
   * 未授权访问
   * Unauthorized
   */
  unauthorized(message?: string): BusinessException {
    this.logger.warn(`Unauthorized access: ${message || 'No token provided'}`);
    return new BusinessException(
      ErrorCode.UNAUTHORIZED,
      message || '未授权访问 (Unauthorized access)',
      HttpStatus.UNAUTHORIZED,
    );
  }

  /**
   * Token已过期
   * Token expired
   */
  tokenExpired(): BusinessException {
    this.logger.warn('Token expired');
    return new BusinessException(
      ErrorCode.TOKEN_EXPIRED,
      '登录已过期，请重新登录 (Token expired, please login again)',
      HttpStatus.UNAUTHORIZED,
    );
  }

  /**
   * Token无效
   * Token invalid
   */
  tokenInvalid(): BusinessException {
    this.logger.warn('Invalid token');
    return new BusinessException(
      ErrorCode.TOKEN_INVALID,
      'Token无效 (Invalid token)',
      HttpStatus.UNAUTHORIZED,
    );
  }

  /**
   * 权限不足
   * Permission denied
   */
  permissionDenied(action?: string): BusinessException {
    this.logger.warn(`Permission denied: ${action || 'unknown action'}`);
    return new BusinessException(
      ErrorCode.PERMISSION_DENIED,
      '权限不足 (Permission denied)',
      HttpStatus.FORBIDDEN,
      { action },
    );
  }

  // ==================== 资源相关异常 (Resource related exceptions) ====================

  /**
   * 资源不存在
   * Resource not found
   */
  resourceNotFound(
    resourceType: string,
    resourceId: string,
  ): BusinessException {
    this.logger.warn(`Resource not found: ${resourceType}:${resourceId}`);
    return new BusinessException(
      ErrorCode.RESOURCE_NOT_FOUND,
      `${resourceType}不存在 (${resourceType} not found)`,
      HttpStatus.NOT_FOUND,
      { resourceType, resourceId },
    );
  }

  /**
   * 礼物不存在
   * Gift not found
   */
  giftNotFound(giftId: string): BusinessException {
    this.logger.warn(`Gift not found: ${giftId}`);
    return new BusinessException(
      ErrorCode.GIFT_NOT_FOUND,
      '礼物不存在 (Gift not found)',
      HttpStatus.NOT_FOUND,
      { giftId },
    );
  }

  /**
   * 动态不存在
   * Post not found
   */
  postNotFound(postId: string): BusinessException {
    this.logger.warn(`Post not found: ${postId}`);
    return new BusinessException(
      ErrorCode.POST_NOT_FOUND,
      '动态不存在 (Post not found)',
      HttpStatus.NOT_FOUND,
      { postId },
    );
  }

  /**
   * 评论不存在
   * Comment not found
   */
  commentNotFound(commentId: string): BusinessException {
    this.logger.warn(`Comment not found: ${commentId}`);
    return new BusinessException(
      ErrorCode.COMMENT_NOT_FOUND,
      '评论不存在 (Comment not found)',
      HttpStatus.NOT_FOUND,
      { commentId },
    );
  }

  // ==================== 业务逻辑异常 (Business logic exceptions) ====================

  /**
   * 金币余额不足
   * Insufficient balance
   */
  insufficientBalance(required: number, current: number): BusinessException {
    this.logger.warn(
      `Insufficient balance: required=${required}, current=${current}`,
    );
    return new BusinessException(
      ErrorCode.INSUFFICIENT_BALANCE,
      `金币余额不足，需要${required}金币，当前余额${current}金币 (Insufficient balance: need ${required} coins, current ${current} coins)`,
      HttpStatus.BAD_REQUEST,
      { required, current },
    );
  }

  /**
   * 不能给自己发送礼物
   * Cannot send gift to self
   */
  cannotSendGiftToSelf(): BusinessException {
    this.logger.warn('Attempt to send gift to self');
    return new BusinessException(
      ErrorCode.CANNOT_SEND_GIFT_TO_SELF,
      '不能给自己发送礼物 (Cannot send gift to yourself)',
      HttpStatus.BAD_REQUEST,
    );
  }

  /**
   * 不能关注自己
   * Cannot follow self
   */
  cannotFollowSelf(): BusinessException {
    this.logger.warn('Attempt to follow self');
    return new BusinessException(
      ErrorCode.CANNOT_FOLLOW_SELF,
      '不能关注自己 (Cannot follow yourself)',
      HttpStatus.BAD_REQUEST,
    );
  }

  /**
   * 已经关注
   * Already followed
   */
  alreadyFollowed(targetUserId: string): BusinessException {
    this.logger.warn(`Already followed: ${targetUserId}`);
    return new BusinessException(
      ErrorCode.ALREADY_FOLLOWED,
      '已经关注该用户 (Already followed this user)',
      HttpStatus.BAD_REQUEST,
      { targetUserId },
    );
  }

  /**
   * 未关注
   * Not following
   */
  notFollowing(targetUserId: string): BusinessException {
    this.logger.warn(`Not following: ${targetUserId}`);
    return new BusinessException(
      ErrorCode.NOT_FOLLOWING,
      '未关注该用户 (Not following this user)',
      HttpStatus.BAD_REQUEST,
      { targetUserId },
    );
  }

  /**
   * 已经点赞
   * Already liked
   */
  alreadyLiked(targetType: string, targetId: string): BusinessException {
    this.logger.warn(`Already liked: ${targetType}:${targetId}`);
    return new BusinessException(
      ErrorCode.ALREADY_LIKED,
      '已经点赞 (Already liked)',
      HttpStatus.BAD_REQUEST,
      { targetType, targetId },
    );
  }

  /**
   * 未点赞
   * Not liked
   */
  notLiked(targetType: string, targetId: string): BusinessException {
    this.logger.warn(`Not liked: ${targetType}:${targetId}`);
    return new BusinessException(
      ErrorCode.NOT_LIKED,
      '未点赞 (Not liked)',
      HttpStatus.BAD_REQUEST,
      { targetType, targetId },
    );
  }

  // ==================== 验证相关异常 (Validation related exceptions) ====================

  /**
   * 验证错误
   * Validation error
   */
  validationError(errors: string[]): BusinessException {
    this.logger.warn('Validation error', { errors });
    return new BusinessException(
      ErrorCode.VALIDATION_ERROR,
      `参数验证失败 (Validation failed)`,
      HttpStatus.BAD_REQUEST,
      { errors },
    );
  }

  /**
   * 手机号格式无效
   * Invalid phone number
   */
  invalidPhoneNumber(phone: string): BusinessException {
    this.logger.warn(`Invalid phone number: ${phone}`);
    return new BusinessException(
      ErrorCode.INVALID_PHONE_NUMBER,
      '手机号格式无效 (Invalid phone number format)',
      HttpStatus.BAD_REQUEST,
      { phone },
    );
  }

  /**
   * 坐标无效
   * Invalid coordinates
   */
  invalidCoordinates(lat?: number, lng?: number): BusinessException {
    this.logger.warn(`Invalid coordinates: lat=${lat}, lng=${lng}`);
    return new BusinessException(
      ErrorCode.INVALID_COORDINATES,
      '坐标无效 (Invalid coordinates)',
      HttpStatus.BAD_REQUEST,
      { lat, lng },
    );
  }

  /**
   * 参数无效
   * Invalid parameter
   */
  invalidParameter(paramName: string, reason?: string): BusinessException {
    this.logger.warn(`Invalid parameter: ${paramName}, reason: ${reason}`);
    return new BusinessException(
      ErrorCode.INVALID_PARAMETER,
      `参数无效: ${paramName} (Invalid parameter: ${paramName})`,
      HttpStatus.BAD_REQUEST,
      { paramName, reason },
    );
  }

  /**
   * Forbidden - 没有权限
   * Forbidden - No permission
   */
  forbidden(): BusinessException {
    this.logger.warn('Forbidden access attempt');
    return new BusinessException(
      ErrorCode.PERMISSION_DENIED,
      '没有权限访问此资源 (Forbidden: No permission to access this resource)',
      HttpStatus.FORBIDDEN,
    );
  }

  // ==================== 限流和安全相关异常 (Rate limit and security exceptions) ====================

  /**
   * 请求过于频繁
   * Rate limit exceeded
   */
  rateLimitExceeded(limit: number, windowSeconds: number): BusinessException {
    this.logger.warn(
      `Rate limit exceeded: ${limit} requests per ${windowSeconds} seconds`,
    );
    return new BusinessException(
      ErrorCode.RATE_LIMIT_EXCEEDED,
      `请求过于频繁，请${windowSeconds}秒后再试 (Too many requests, please try again after ${windowSeconds} seconds)`,
      HttpStatus.TOO_MANY_REQUESTS,
      { limit, windowSeconds },
    );
  }

  /**
   * 可疑活动
   * Suspicious activity
   */
  suspiciousActivity(reason: string): BusinessException {
    this.logger.warn(`Suspicious activity detected: ${reason}`);
    return new BusinessException(
      ErrorCode.SUSPICIOUS_ACTIVITY,
      '检测到可疑活动，账号已被临时限制 (Suspicious activity detected, account temporarily restricted)',
      HttpStatus.FORBIDDEN,
      { reason },
    );
  }

  /**
   * 包含敏感内容
   * Sensitive content
   */
  sensitiveContent(content: string): BusinessException {
    this.logger.warn('Sensitive content detected');
    return new BusinessException(
      ErrorCode.SENSITIVE_CONTENT,
      '内容包含敏感词，请修改后重试 (Content contains sensitive words, please modify and try again)',
      HttpStatus.BAD_REQUEST,
      { contentLength: content.length },
    );
  }

  // ==================== 系统错误相关异常 (System error exceptions) ====================

  /**
   * 内部服务器错误
   * Internal server error
   */
  internalError(error: Error): BusinessException {
    this.logger.error('Internal server error', error.stack);
    return new BusinessException(
      ErrorCode.INTERNAL_ERROR,
      '服务器内部错误，请稍后重试 (Internal server error, please try again later)',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  /**
   * 服务不可用
   * Service unavailable
   */
  serviceUnavailable(serviceName: string): BusinessException {
    this.logger.error(`Service unavailable: ${serviceName}`);
    return new BusinessException(
      ErrorCode.SERVICE_UNAVAILABLE,
      `${serviceName}服务暂时不可用 (${serviceName} service temporarily unavailable)`,
      HttpStatus.SERVICE_UNAVAILABLE,
      { serviceName },
    );
  }

  /**
   * 数据库错误
   * Database error
   */
  databaseError(error?: Error): BusinessException {
    if (error) {
      this.logger.error('Database error', error.stack);
    }
    return new BusinessException(
      ErrorCode.DATABASE_ERROR,
      '数据库操作失败 (Database operation failed)',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  /**
   * Redis错误
   * Redis error
   */
  redisError(error: Error): BusinessException {
    this.logger.error('Redis error', error.stack);
    return new BusinessException(
      ErrorCode.REDIS_ERROR,
      '缓存服务异常 (Cache service error)',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  /**
   * 第三方服务错误
   * Third party service error
   */
  thirdPartyError(serviceName: string, error: Error): BusinessException {
    this.logger.error(`Third party error: ${serviceName}`, error.stack);
    return new BusinessException(
      ErrorCode.THIRD_PARTY_ERROR,
      `第三方服务${serviceName}调用失败 (Third party service ${serviceName} call failed)`,
      HttpStatus.BAD_GATEWAY,
      { serviceName },
    );
  }
}
