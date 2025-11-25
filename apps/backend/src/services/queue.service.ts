import { Injectable, OnModuleInit } from '@nestjs/common';
import { Queue, Worker, Job } from 'bullmq';
import { SearchService } from './search.service';
import { AudioWaveformService } from './audio-waveform.service';

/**
 * QueueService - 消息队列服务
 * Message Queue Service
 *
 * 使用BullMQ实现异步任务处理（索引 + 波形生成）
 * Uses BullMQ for async task processing (indexing + waveform generation)
 */

export interface IndexMessageJob {
  messageId: string;
  conversationId: string;
  userId: string;
  senderId: string;
  messageType: string;
  contentText?: string;
  contentKeywords?: string;
  hasAttachment?: boolean;
  attachmentType?: string;
  fileName?: string;
  messageTime: Date;
}

export interface WaveformGenerationJob {
  messageId: string;
  audioUrl: string;
  peaksCount?: number;
  sampleRate?: number;
  normalize?: boolean;
}

@Injectable()
export class QueueService implements OnModuleInit {
  private indexQueue: Queue<IndexMessageJob>;
  private indexWorker: Worker<IndexMessageJob>;
  private waveformQueue: Queue<WaveformGenerationJob>;
  private waveformWorker: Worker<WaveformGenerationJob>;

  constructor(
    private searchService: SearchService,
    private waveformService: AudioWaveformService,
  ) {
    const redisConnection = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    };

    // ============================================
    // 创建索引队列
    // ============================================
    this.indexQueue = new Queue<IndexMessageJob>('message-index', {
      connection: redisConnection,
    });

    this.indexWorker = new Worker<IndexMessageJob>(
      'message-index',
      async (job: Job<IndexMessageJob>) => {
        return this.processIndexMessage(job);
      },
      {
        connection: redisConnection,
        concurrency: 5, // 并发5个索引任务
      },
    );

    // 索引Worker事件监听
    this.indexWorker.on('completed', (job) => {
      console.log(`[QueueService] Index job ${job.id} completed`);
    });

    this.indexWorker.on('failed', (job, err) => {
      console.error(`[QueueService] Index job ${job?.id} failed:`, err);
    });

    // ============================================
    // 创建波形生成队列
    // ============================================
    this.waveformQueue = new Queue<WaveformGenerationJob>(
      'waveform-generation',
      {
        connection: redisConnection,
      },
    );

    this.waveformWorker = new Worker<WaveformGenerationJob>(
      'waveform-generation',
      async (job: Job<WaveformGenerationJob>) => {
        return this.processWaveformGeneration(job);
      },
      {
        connection: redisConnection,
        concurrency: 3, // 并发3个波形任务
      },
    );

    // 波形Worker事件监听
    this.waveformWorker.on('completed', (job) => {
      console.log(`[QueueService] Waveform job ${job.id} completed`);
    });

    this.waveformWorker.on('failed', (job, err) => {
      console.error(`[QueueService] Waveform job ${job?.id} failed:`, err);
    });
  }

  async onModuleInit() {
    console.log('[QueueService] Queue service initialized');
    console.log('[QueueService] - Message Index Queue: Ready');
    console.log('[QueueService] - Waveform Generation Queue: Ready');
  }

  // ============================================
  // 索引队列方法
  // ============================================

  /**
   * 添加索引任务到队列
   * Add index task to queue
   */
  async addIndexJob(data: IndexMessageJob): Promise<void> {
    try {
      await this.indexQueue.add('index', data, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      });

      console.log('[QueueService] Index job added:', data.messageId);
    } catch (error) {
      console.error('[QueueService] Add index job failed:', error);
      throw error;
    }
  }

  /**
   * 批量添加索引任务
   * Batch add index jobs
   */
  async addBatchIndexJobs(messages: IndexMessageJob[]): Promise<void> {
    try {
      const jobs = messages.map((data) => ({
        name: 'index',
        data,
        opts: {
          attempts: 3,
          backoff: {
            type: 'exponential' as const,
            delay: 1000,
          },
          removeOnComplete: true,
          removeOnFail: false,
        },
      }));

      await this.indexQueue.addBulk(jobs);
      console.log(`[QueueService] Batch added ${messages.length} index jobs`);
    } catch (error) {
      console.error('[QueueService] Batch add index jobs failed:', error);
      throw error;
    }
  }

  /**
   * 处理索引任务
   * Process index task
   */
  private async processIndexMessage(job: Job<IndexMessageJob>): Promise<void> {
    const { data } = job;

    try {
      console.log(`[QueueService] Processing index job: ${data.messageId}`);
      await this.searchService.indexMessage(data);
      console.log(`[QueueService] Index job completed: ${data.messageId}`);
    } catch (error) {
      console.error(
        `[QueueService] Index job failed: ${data.messageId}`,
        error,
      );
      throw error;
    }
  }

  // ============================================
  // 波形生成队列方法
  // ============================================

  /**
   * 添加波形生成任务（异步）
   * Add waveform generation task (async)
   */
  async addWaveformJob(data: WaveformGenerationJob): Promise<void> {
    try {
      await this.waveformQueue.add('generate', data, {
        attempts: 2, // 波形生成重试2次（FFmpeg可能失败）
        backoff: {
          type: 'exponential',
          delay: 2000, // 初始延迟2秒
        },
        removeOnComplete: true,
        removeOnFail: false,
      });

      console.log('[QueueService] Waveform job added:', data.messageId);
    } catch (error) {
      console.error('[QueueService] Add waveform job failed:', error);
      throw error;
    }
  }

  /**
   * 批量添加波形生成任务
   * Batch add waveform generation jobs
   */
  async addBatchWaveformJobs(
    audioMessages: WaveformGenerationJob[],
  ): Promise<void> {
    try {
      const jobs = audioMessages.map((data) => ({
        name: 'generate',
        data,
        opts: {
          attempts: 2,
          backoff: {
            type: 'exponential' as const,
            delay: 2000,
          },
          removeOnComplete: true,
          removeOnFail: false,
          timeout: 120000,
        },
      }));

      await this.waveformQueue.addBulk(jobs);
      console.log(
        `[QueueService] Batch added ${audioMessages.length} waveform jobs`,
      );
    } catch (error) {
      console.error('[QueueService] Batch add waveform jobs failed:', error);
      throw error;
    }
  }

  /**
   * 处理波形生成任务
   * Process waveform generation task
   */
  private async processWaveformGeneration(
    job: Job<WaveformGenerationJob>,
  ): Promise<void> {
    const { data } = job;

    try {
      console.log(`[QueueService] Processing waveform job: ${data.messageId}`);

      await this.waveformService.generateWaveform(
        data.audioUrl,
        data.messageId,
        {
          peaksCount: data.peaksCount,
          sampleRate: data.sampleRate,
          normalize: data.normalize,
        },
      );

      console.log(`[QueueService] Waveform job completed: ${data.messageId}`);
    } catch (error) {
      console.error(
        `[QueueService] Waveform job failed: ${data.messageId}`,
        error,
      );
      throw error;
    }
  }

  // ============================================
  // 队列管理方法
  // ============================================

  /**
   * 获取索引队列统计
   * Get index queue statistics
   */
  async getIndexQueueStats(): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
  }> {
    try {
      const [waiting, active, completed, failed] = await Promise.all([
        this.indexQueue.getWaitingCount(),
        this.indexQueue.getActiveCount(),
        this.indexQueue.getCompletedCount(),
        this.indexQueue.getFailedCount(),
      ]);

      return { waiting, active, completed, failed };
    } catch (error) {
      console.error('[QueueService] Get index stats failed:', error);
      return { waiting: 0, active: 0, completed: 0, failed: 0 };
    }
  }

  /**
   * 获取波形队列统计
   * Get waveform queue statistics
   */
  async getWaveformQueueStats(): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
  }> {
    try {
      const [waiting, active, completed, failed] = await Promise.all([
        this.waveformQueue.getWaitingCount(),
        this.waveformQueue.getActiveCount(),
        this.waveformQueue.getCompletedCount(),
        this.waveformQueue.getFailedCount(),
      ]);

      return { waiting, active, completed, failed };
    } catch (error) {
      console.error('[QueueService] Get waveform stats failed:', error);
      return { waiting: 0, active: 0, completed: 0, failed: 0 };
    }
  }

  /**
   * 获取所有队列统计
   * Get all queue statistics
   */
  async getAllQueueStats() {
    const [indexStats, waveformStats] = await Promise.all([
      this.getIndexQueueStats(),
      this.getWaveformQueueStats(),
    ]);

    return {
      index: indexStats,
      waveform: waveformStats,
    };
  }

  /**
   * 获取失败的波形任务
   * Get failed waveform jobs
   */
  async getFailedWaveformJobs(limit: number = 10): Promise<Job[]> {
    try {
      return await this.waveformQueue.getFailed(0, limit - 1);
    } catch (error) {
      console.error('[QueueService] Get failed waveform jobs error:', error);
      return [];
    }
  }

  /**
   * 重试失败的波形任务
   * Retry failed waveform jobs
   */
  async retryFailedWaveformJobs(): Promise<number> {
    try {
      const failed = await this.waveformQueue.getFailed();
      let retried = 0;

      for (const job of failed) {
        await job.retry();
        retried++;
      }

      console.log(`[QueueService] Retried ${retried} failed waveform jobs`);
      return retried;
    } catch (error) {
      console.error('[QueueService] Retry failed waveform jobs error:', error);
      return 0;
    }
  }

  /**
   * 关闭队列服务
   * Close queue service
   */
  async close(): Promise<void> {
    try {
      await Promise.all([
        this.indexWorker.close(),
        this.indexQueue.close(),
        this.waveformWorker.close(),
        this.waveformQueue.close(),
      ]);
      console.log('[QueueService] Queue service closed');
    } catch (error) {
      console.error('[QueueService] Close error:', error);
    }
  }
}
