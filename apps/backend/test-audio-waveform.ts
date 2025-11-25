/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/**
 * AudioWaveformService 测试脚本
 * AudioWaveformService Test Script
 *
 * 演示音频波形生成和管理功能
 * Demonstrates audio waveform generation and management
 */

import { PrismaService } from './src/prisma/prisma.service';
import { CacheFactory } from './src/common/factories/CacheFactory';
import { LogFactory } from './src/common/factories/LogFactory';
import { AudioWaveformService } from './src/services/audio-waveform.service';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService() as any;
const logFactory = new LogFactory(configService) as any;
const prisma = new PrismaService() as any;
const cacheFactory = new CacheFactory(configService, logFactory) as any;
const waveformService = new AudioWaveformService(prisma, cacheFactory);

async function testAudioWaveformService() {
  console.log('\n=== 测试AudioWaveformService ===\n');

  try {
    // 初始化Prisma和CacheFactory
    await prisma.onModuleInit();

    // ============================================
    // 测试1: 生成音频波形
    // ============================================
    console.log('1. 测试生成音频波形...');

    const messageId = 'msg_audio_001';
    const audioUrl = 'https://example.com/audio/test.mp3';

    const waveformData = await waveformService.generateWaveform(
      audioUrl,
      messageId,
      {
        peaksCount: 100,
        sampleRate: 44100,
        normalize: true,
      },
    );

    console.log('✓ 波形生成成功');
    console.log(`  - 峰值数量: ${waveformData.peaksCount}`);
    console.log(`  - 时长: ${waveformData.duration}秒`);
    console.log(`  - 采样率: ${waveformData.sampleRate}Hz`);
    console.log(`  - 前5个峰值:`, waveformData.peaks.slice(0, 5));

    // ============================================
    // 测试2: 获取波形数据
    // ============================================
    console.log('\n2. 测试获取波形数据...');

    const retrievedWaveform = await waveformService.getWaveform(messageId);

    if (retrievedWaveform) {
      console.log('✓ 波形数据获取成功');
      console.log(`  - 峰值数量: ${retrievedWaveform.peaksCount}`);
    } else {
      console.log('✗ 波形数据不存在');
    }

    // ============================================
    // 测试3: 获取波形状态
    // ============================================
    console.log('\n3. 测试获取波形状态...');

    const status = await waveformService.getWaveformStatus(messageId);

    if (status) {
      console.log('✓ 状态获取成功');
      console.log(`  - 状态: ${status.status}`);
    }

    // ============================================
    // 测试4: 批量生成波形
    // ============================================
    console.log('\n4. 测试批量生成波形...');

    const audioMessages = [
      {
        messageId: 'msg_audio_002',
        audioUrl: 'https://example.com/audio/test2.mp3',
      },
      {
        messageId: 'msg_audio_003',
        audioUrl: 'https://example.com/audio/test3.mp3',
      },
      {
        messageId: 'msg_audio_004',
        audioUrl: 'https://example.com/audio/test4.mp3',
      },
    ];

    const batchResult = await waveformService.batchGenerateWaveforms(audioMessages);

    console.log('✓ 批量生成完成');
    console.log(`  - 成功: ${batchResult.success}`);
    console.log(`  - 失败: ${batchResult.failed}`);

    // ============================================
    // 测试5: 重新生成波形
    // ============================================
    console.log('\n5. 测试重新生成波形...');

    const regeneratedWaveform = await waveformService.regenerateWaveform(messageId);

    console.log('✓ 重新生成成功');
    console.log(`  - 峰值数量: ${regeneratedWaveform.peaksCount}`);

    // ============================================
    // 测试6: 获取失败的波形任务
    // ============================================
    console.log('\n6. 测试获取失败的波形任务...');

    const failedWaveforms = await waveformService.getFailedWaveforms(5);

    console.log(`✓ 获取失败任务: ${failedWaveforms.length} 条`);

    // ============================================
    // 测试7: 删除波形数据
    // ============================================
    console.log('\n7. 测试删除波形数据...');

    await waveformService.deleteWaveform('msg_audio_004');

    console.log('✓ 删除成功');

    // ============================================
    // 测试8: 清理过期波形
    // ============================================
    console.log('\n8. 测试清理过期波形...');

    const cleanedCount = await waveformService.cleanupExpiredWaveforms(30);

    console.log(`✓ 清理完成: ${cleanedCount} 条`);

    console.log('\n✓ 所有测试通过!\n');
  } catch (error: any) {
    console.error('\n✗ 测试失败:', error.message);
    console.error(error);
  } finally {
    // 清理测试数据
    console.log('清理测试数据...');

    try {
      await prisma.audioWaveform.deleteMany({
        where: {
          messageId: {
            startsWith: 'msg_audio_',
          },
        },
      });
      console.log('✓ 测试数据已清理\n');
    } catch (error) {
      console.error('清理失败:', error);
    }

    await prisma.$disconnect();
  }
}

// 运行测试
testAudioWaveformService();
