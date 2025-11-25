import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AudioWaveformService } from '../services/audio-waveform.service';

/**
 * AudioWaveformController - 音频波形API控制器
 * Audio Waveform API Controller
 */
@Controller('api/audio/waveform')
export class AudioWaveformController {
  constructor(private readonly waveformService: AudioWaveformService) {}

  /**
   * 生成音频波形
   * POST /api/audio/waveform
   */
  @Post()
  async generateWaveform(
    @Body()
    dto: {
      audioUrl: string;
      messageId: string;
      peaksCount?: number;
      sampleRate?: number;
    },
  ) {
    try {
      const waveformData = await this.waveformService.generateWaveform(
        dto.audioUrl,
        dto.messageId,
        {
          peaksCount: dto.peaksCount,
          sampleRate: dto.sampleRate,
        },
      );

      return {
        success: true,
        data: waveformData,
        message: '波形生成成功',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '波形生成失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取波形数据
   * GET /api/audio/waveform/:messageId
   */
  @Get(':messageId')
  async getWaveform(@Param('messageId') messageId: string) {
    try {
      const waveformData = await this.waveformService.getWaveform(messageId);

      if (!waveformData) {
        throw new HttpException('波形数据不存在', HttpStatus.NOT_FOUND);
      }

      return {
        success: true,
        data: waveformData,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '获取波形失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取波形状态
   * GET /api/audio/waveform/:messageId/status
   */
  @Get(':messageId/status')
  async getWaveformStatus(@Param('messageId') messageId: string) {
    try {
      const status = await this.waveformService.getWaveformStatus(messageId);

      if (!status) {
        throw new HttpException('波形记录不存在', HttpStatus.NOT_FOUND);
      }

      return {
        success: true,
        data: status,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '获取状态失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 删除波形数据
   * DELETE /api/audio/waveform/:messageId
   */
  @Delete(':messageId')
  async deleteWaveform(@Param('messageId') messageId: string) {
    try {
      await this.waveformService.deleteWaveform(messageId);

      return {
        success: true,
        message: '删除成功',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '删除失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 重新生成波形
   * POST /api/audio/waveform/:messageId/regenerate
   */
  @Post(':messageId/regenerate')
  async regenerateWaveform(@Param('messageId') messageId: string) {
    try {
      const waveformData =
        await this.waveformService.regenerateWaveform(messageId);

      return {
        success: true,
        data: waveformData,
        message: '重新生成成功',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '重新生成失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 批量生成波形
   * POST /api/audio/waveform/batch
   */
  @Post('batch')
  async batchGenerateWaveforms(
    @Body()
    dto: {
      audioMessages: Array<{ messageId: string; audioUrl: string }>;
    },
  ) {
    try {
      const result = await this.waveformService.batchGenerateWaveforms(
        dto.audioMessages,
      );

      return {
        success: true,
        data: result,
        message: `批量生成完成: ${result.success} 成功, ${result.failed} 失败`,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '批量生成失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取失败的波形任务
   * GET /api/audio/waveform/failed
   */
  @Get('failed/list')
  async getFailedWaveforms(@Query('limit') limit?: string) {
    try {
      const failedList = await this.waveformService.getFailedWaveforms(
        limit ? parseInt(limit) : 10,
      );

      return {
        success: true,
        data: failedList,
        total: failedList.length,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '获取失败列表错误',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 清理过期波形数据
   * DELETE /api/audio/waveform/cleanup
   */
  @Delete('cleanup/expired')
  async cleanupExpiredWaveforms(@Query('daysOld') daysOld?: string) {
    try {
      const count = await this.waveformService.cleanupExpiredWaveforms(
        daysOld ? parseInt(daysOld) : 30,
      );

      return {
        success: true,
        data: { count },
        message: `已清理 ${count} 条过期波形数据`,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '清理失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
