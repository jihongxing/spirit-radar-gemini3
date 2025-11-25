/**
 * 安全模块
 * Security Module
 *
 * 提供全局安全服务和守卫
 * Provide global security services and guards
 */

import { Module, Global } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { SensitiveWordFilter } from './sensitive-word.filter';
import { InputSanitizer } from './input-sanitizer';
import { RateLimitGuard } from './rate-limit.guard';
import { SensitiveWordAdminController } from './sensitive-word-admin.controller';

@Global()
@Module({
  controllers: [SensitiveWordAdminController],
  providers: [
    SensitiveWordFilter,
    InputSanitizer,
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
  ],
  exports: [SensitiveWordFilter, InputSanitizer],
})
export class SecurityModule {}
