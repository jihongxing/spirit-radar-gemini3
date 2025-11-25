import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LogFactory } from '../factories/LogFactory';
import { BusinessException } from '../factories/ExceptionFactory';
import { IExceptionResponse } from '../interfaces/exception.interface';

/**
 * 全局异常过滤器
 * Global exception filter
 *
 * 功能 (Features):
 * 1. 捕获所有未处理的异常 (Catch all unhandled exceptions)
 * 2. 统一错误响应格式 (Unified error response format)
 * 3. 自动记录错误日志 (Automatic error logging)
 * 4. 区分业务异常和系统异常 (Distinguish business and system exceptions)
 *
 * 使用方式 (Usage):
 * 在 main.ts 中注册: app.useGlobalFilters(new GlobalExceptionFilter(logFactory))
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(private readonly logFactory: LogFactory) {
    this.logger = this.logFactory.createChild('GlobalExceptionFilter');
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // 获取状态码和错误信息 (Get status code and error info)
    let status: number;
    let errorResponse: IExceptionResponse;

    if (exception instanceof BusinessException) {
      // 业务异常 (Business exception)
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as IExceptionResponse;

      errorResponse = {
        ...exceptionResponse,
        path: request.url,
      };

      // 记录业务异常（警告级别）(Log business exception at warn level)
      this.logger.warn(
        `Business exception: ${exceptionResponse.errorCode} - ${exceptionResponse.message}`,
        {
          path: request.url,
          method: request.method,
          errorCode: exceptionResponse.errorCode,
          metadata: exceptionResponse.metadata,
        },
      );
    } else if (exception instanceof HttpException) {
      // HTTP异常 (HTTP exception)
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      errorResponse = {
        statusCode: status,
        errorCode: 'HTTP_EXCEPTION' as any,
        message:
          typeof exceptionResponse === 'string'
            ? exceptionResponse
            : (exceptionResponse as any).message || 'HTTP Exception',
        timestamp: new Date().toISOString(),
        path: request.url,
        metadata:
          typeof exceptionResponse === 'object' ? exceptionResponse : undefined,
      };

      // 记录HTTP异常 (Log HTTP exception)
      this.logger.warn(`HTTP exception: ${status} - ${errorResponse.message}`, {
        path: request.url,
        method: request.method,
      });
    } else if (exception instanceof Error) {
      // 系统错误 (System error)
      status = HttpStatus.INTERNAL_SERVER_ERROR;

      errorResponse = {
        statusCode: status,
        errorCode: 'INTERNAL_ERROR' as any,
        message: '服务器内部错误 (Internal server error)',
        timestamp: new Date().toISOString(),
        path: request.url,
      };

      // 记录系统错误（错误级别，包含堆栈）(Log system error at error level with stack)
      this.logger.error(`System error: ${exception.message}`, exception.stack, {
        path: request.url,
        method: request.method,
        name: exception.name,
      });
    } else {
      // 未知错误 (Unknown error)
      status = HttpStatus.INTERNAL_SERVER_ERROR;

      errorResponse = {
        statusCode: status,
        errorCode: 'UNKNOWN_ERROR' as any,
        message: '未知错误 (Unknown error)',
        timestamp: new Date().toISOString(),
        path: request.url,
      };

      // 记录未知错误 (Log unknown error)
      this.logger.error('Unknown error', String(exception), {
        path: request.url,
        method: request.method,
      });
    }

    // 记录性能日志 (Record performance log)
    this.logger.performance('exceptionHandling', 0, {
      status,
      path: request.url,
      errorCode: errorResponse.errorCode,
    });

    // 发送响应 (Send response)
    response.status(status).json(errorResponse);
  }
}
