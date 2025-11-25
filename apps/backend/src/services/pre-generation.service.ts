import { Injectable } from '@nestjs/common';
import { QueueService } from './queue.service';
import { AudioWaveformService } from './audio-waveform.service';

/**
 * PreGenerationService - 预生成策略服务
 * Pre-generation Strategy Service
 *
 * 在音频上传时自动触发波形生成，提升用户体验
 * Automatically triggers waveform generation on audio upload to improve UX
 */

export interface AudioUploadEvent {
  messageId: string;
  audioUrl: string;
  userId: string;
  uploadTime: Date;
}

@Injectable()
export class PreGenerationService {
  constructor(
    private queueService: QueueService,
    private waveformService: AudioWaveformService,
  ) {}

  /**
   * 音频上传时触发（异步队列模式）
   * Trigger on audio upload (async queue mode)
   *
   * 推荐：使用异步队列，不阻塞上传响应
   * Recommended: Use async queue, no blocking
   */
  async onAudioUploadedAsync(event: AudioUploadEvent): Promise<void> {
    try {
      console.log(
        `[PreGeneration] Audio uploaded, queuing waveform generation: ${event.messageId}`,
      );

      // 添加到异步队列
      await this.queueService.addWaveformJob({
        messageId: event.messageId,
        audioUrl: event.audioUrl,
        peaksCount: 100,
        sampleRate: 44100,
        normalize: true,
      });

      console.log(
        `[PreGeneration] Waveform job queued for: ${event.messageId}`,
      );
    } catch (error) {
      console.error(
        `[PreGeneration] Failed to queue waveform job: ${event.messageId}`,
        error,
      );
      // 不抛出错误，避免影响音频上传流程
    }
  }

  /**
   * 音频上传时触发（同步模式 - 仅用于小文件）
   * Trigger on audio upload (sync mode - for small files only)
   *
   * 不推荐：会阻塞响应，仅用于小文件或测试
   * Not recommended: Blocks response, only for small files or testing
   */
  async onAudioUploadedSync(event: AudioUploadEvent): Promise<void> {
    try {
      console.log(
        `[PreGeneration] Audio uploaded, generating waveform immediately: ${event.messageId}`,
      );

      // 立即生成（阻塞）
      await this.waveformService.generateWaveform(
        event.audioUrl,
        event.messageId,
        {
          peaksCount: 100,
          sampleRate: 44100,
          normalize: true,
        },
      );

      console.log(
        `[PreGeneration] Waveform generated immediately for: ${event.messageId}`,
      );
    } catch (error) {
      console.error(
        `[PreGeneration] Failed to generate waveform: ${event.messageId}`,
        error,
      );
      // 不抛出错误，避免影响音频上传流程
    }
  }

  /**
   * 批量预生成（用于历史数据补全）
   * Batch pre-generation (for historical data completion)
   */
  async batchPreGenerate(audioMessages: AudioUploadEvent[]): Promise<{
    queued: number;
    failed: number;
  }> {
    let queued = 0;
    let failed = 0;

    console.log(
      `[PreGeneration] Starting batch pre-generation for ${audioMessages.length} messages`,
    );

    // 批量添加到队列
    const jobs = audioMessages.map((msg) => ({
      messageId: msg.messageId,
      audioUrl: msg.audioUrl,
      peaksCount: 100,
      sampleRate: 44100,
      normalize: true,
    }));

    try {
      await this.queueService.addBatchWaveformJobs(jobs);
      queued = jobs.length;
      console.log(`[PreGeneration] Batch queued: ${queued} jobs`);
    } catch (error) {
      console.error('[PreGeneration] Batch pre-generation failed:', error);
      failed = jobs.length;
    }

    return { queued, failed };
  }

  /**
   * 智能预生成策略
   * Smart pre-generation strategy
   *
   * 根据文件大小和服务器负载决定使用同步还是异步
   * Decides sync vs async based on file size and server load
   */
  async smartPreGenerate(
    event: AudioUploadEvent,
    fileSizeBytes: number,
  ): Promise<void> {
    const FILE_SIZE_THRESHOLD = 500 * 1024; // 500KB

    if (fileSizeBytes < FILE_SIZE_THRESHOLD) {
      // 小文件：同步生成（立即可用）
      console.log(
        `[PreGeneration] Small file detected (${fileSizeBytes} bytes), using sync mode`,
      );
      await this.onAudioUploadedSync(event);
    } else {
      // 大文件：异步生成（不阻塞）
      console.log(
        `[PreGeneration] Large file detected (${fileSizeBytes} bytes), using async mode`,
      );
      await this.onAudioUploadedAsync(event);
    }
  }

  /**
   * 预热缓存策略
   * Warm-up cache strategy
   *
   * 生成后立即预热Redis缓存
   * Warms up Redis cache immediately after generation
   */
  async preGenerateWithCacheWarmup(event: AudioUploadEvent): Promise<void> {
    try {
      console.log(
        `[PreGeneration] Pre-generating with cache warmup: ${event.messageId}`,
      );

      // 1. 添加到异步队列
      await this.queueService.addWaveformJob({
        messageId: event.messageId,
        audioUrl: event.audioUrl,
        peaksCount: 100,
        sampleRate: 44100,
        normalize: true,
      });

      // 2. 队列Worker会自动：
      //    - 生成波形
      //    - 存储到PostgreSQL
      //    - 写入Redis缓存（由AudioWaveformService自动完成）

      console.log(
        `[PreGeneration] Waveform job queued with cache warmup: ${event.messageId}`,
      );
    } catch (error) {
      console.error(
        `[PreGeneration] Cache warmup failed: ${event.messageId}`,
        error,
      );
    }
  }

  /**
   * 获取预生成统计
   * Get pre-generation statistics
   */
  async getPreGenerationStats() {
    const waveformStats = await this.queueService.getWaveformQueueStats();

    return {
      waveformQueue: waveformStats,
      totalPending: waveformStats.waiting + waveformStats.active,
      completionRate:
        waveformStats.completed /
          (waveformStats.completed + waveformStats.failed) || 0,
    };
  }

  /**
   * 检查波形是否已生成
   * Check if waveform已 generated
   */
  async isWaveformReady(messageId: string): Promise<boolean> {
    try {
      const waveform = await this.waveformService.getWaveform(messageId);
      return waveform !== null && waveform.peaks.length > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * 等待波形生成完成（轮询模式）
   * Wait for waveform generation (polling mode)
   *
   * 用于需要立即获取波形的场景
   * For scenarios that need immediate waveform
   */
  async waitForWaveform(
    messageId: string,
    maxWaitMs: number = 30000,
    pollIntervalMs: number = 1000,
  ): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitMs) {
      const isReady = await this.isWaveformReady(messageId);

      if (isReady) {
        console.log(
          `[PreGeneration] Waveform ready for ${messageId} after ${Date.now() - startTime}ms`,
        );
        return true;
      }

      // 等待后重试
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    console.log(
      `[PreGeneration] Waveform timeout for ${messageId} after ${maxWaitMs}ms`,
    );
    return false;
  }
}
