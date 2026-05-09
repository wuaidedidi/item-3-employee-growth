import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务器错误，请稍后重试';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse() as any;
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body?.message) && body.message.length > 0) {
        message = body.message[0];
      } else if (status === HttpStatus.UNAUTHORIZED) {
        message = '登录已过期，请重新登录';
      } else if (status === HttpStatus.FORBIDDEN) {
        message = '没有权限访问该功能';
      }
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    }

    this.logger.warn(`${request.method} ${request.url} -> ${status} ${message}`);

    response.status(status).json({
      code: status,
      message,
      data: null,
    });
  }
}
