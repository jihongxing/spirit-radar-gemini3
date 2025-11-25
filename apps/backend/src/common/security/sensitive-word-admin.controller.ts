/**
 * 敏感词管理控制器
 * Sensitive Word Admin Controller
 * 提供敏感词管理API（仅限管理员）
 * Provide sensitive word management API (Admin only)
 */

import { Controller, Get, Post, UseGuards, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { SensitiveWordFilter } from './sensitive-word.filter';

@Controller('admin/sensitive-words')
@UseGuards(JwtAuthGuard)
export class SensitiveWordAdminController {
  constructor(private readonly sensitiveWordFilter: SensitiveWordFilter) {}

  /**
   * 获取敏感词统计信息
   * Get sensitive words statistics
   */
  @Get('statistics')
  getStatistics() {
    const stats = this.sensitiveWordFilter.getStatistics();

    return {
      success: true,
      data: {
        ...stats,
        message: `敏感词库共包含 ${stats.total} 个词，分为 ${Object.keys(stats.categories).length} 个类别`,
      },
    };
  }

  /**
   * 重新加载敏感词库（热更新）
   * Reload sensitive words dictionary (hot reload)
   */
  @Post('reload')
  async reloadSensitiveWords() {
    try {
      await this.sensitiveWordFilter.reloadSensitiveWords();
      const stats = this.sensitiveWordFilter.getStatistics();

      return {
        success: true,
        message: '敏感词库重载成功',
        data: stats,
      };
    } catch (error) {
      return {
        success: false,
        message: '敏感词库重载失败',
        error: (error as Error).message,
      };
    }
  }

  /**
   * 测试文本是否包含敏感词
   * Test if text contains sensitive words
   */
  @Post('test')
  testText(@Body() dto: { text: string }) {
    const validation = this.sensitiveWordFilter.validateText(dto.text);
    const byCategory = this.sensitiveWordFilter.detectByCategory(dto.text);

    return {
      success: true,
      data: {
        isValid: validation.valid,
        originalText: dto.text,
        filteredText: validation.filteredText,
        detectedWords: validation.detectedWords,
        detectedByCategory: byCategory,
        totalDetected: validation.detectedWords.length,
      },
    };
  }
}
