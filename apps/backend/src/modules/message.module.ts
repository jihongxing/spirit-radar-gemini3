import { Module } from '@nestjs/common';
import { MessageController } from '../controllers/message.controller';
import { AudioWaveformController } from '../controllers/audio-waveform.controller';
import { MessageService } from '../services/message.service';
import { SearchService } from '../services/search.service';
import { AudioWaveformService } from '../services/audio-waveform.service';
import { QueueService } from '../services/queue.service';
import { PreGenerationService } from '../services/pre-generation.service';
import { PrismaService } from '../services/prisma.service';
import { RedisService } from '../services/redis.service';

/**
 * MessageModule - 消息功能模块
 * Message Features Module
 *
 * 整合消息相关的Controller、Service和Provider
 * Integrates message-related Controllers, Services, and Providers
 * 
 * 新增功能:
 * - 异步队列处理 (QueueService)
 * - 预生成策略 (PreGenerationService)
 */
@Module({
  controllers: [MessageController, AudioWaveformController],
  providers: [
    MessageService,
    SearchService,
    AudioWaveformService,
    QueueService,
    PreGenerationService,
    PrismaService,
    RedisService,
  ],
  exports: [
    MessageService,
    SearchService,
    AudioWaveformService,
    QueueService,
    PreGenerationService,
  ],
})
export class MessageModule {}
