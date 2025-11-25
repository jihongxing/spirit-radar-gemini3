import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CacheFactory } from '../common/factories/CacheFactory';
import axios from 'axios';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

// 设置FFmpeg路径
ffmpeg.setFfmpegPath(ffmpegPath.path);

/**
 * AudioWaveformService - 音频波形服务
 * Audio Waveform Service
 *
 * 提供音频波形数据生成、存储和查询功能
 * Provides audio waveform data generation, storage and query functions
 */

export interface WaveformData {
  peaks: number[]; // 波形峰值数组 (Waveform peaks array)
  duration: number; // 音频时长(秒) (Audio duration in seconds)
  sampleRate: number; // 采样率 (Sample rate)
  peaksCount: number; // 峰值数量 (Number of peaks)
  channels: number; // 声道数 (Number of channels)
}

export interface GenerateWaveformOptions {
  peaksCount?: number; // 峰值数量，默认100 (Number of peaks, default 100)
  sampleRate?: number; // 采样率，默认44100 (Sample rate, default 44100)
  normalize?: boolean; // 是否归一化，默认true (Normalize, default true)
}

@Injectable()
export class AudioWaveformService {
  private readonly DEFAULT_PEAKS_COUNT = 100;
  private readonly DEFAULT_SAMPLE_RATE = 44100;

  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheFactory: CacheFactory,
  ) {}

  // ============================================
  // 波形生成 (Waveform Generation)
  // ============================================

  /**
   * 生成音频波形数据
   * Generate audio waveform data
   */
  async generateWaveform(
    audioUrl: string,
    messageId: string,
    options: GenerateWaveformOptions = {},
  ): Promise<WaveformData> {
    const {
      peaksCount = this.DEFAULT_PEAKS_COUNT,
      sampleRate = this.DEFAULT_SAMPLE_RATE,
      normalize = true,
    } = options;

    try {
      console.log(`[AudioWaveform] Generating waveform for ${messageId}`);

      // 1. 创建待处理记录
      await this.createPendingWaveform(
        messageId,
        audioUrl,
        peaksCount,
        sampleRate,
      );

      // 2. 下载音频文件（可选，取决于实现）
      // const audioBuffer = await this.downloadAudio(audioUrl);

      // 3. 生成波形数据
      // 实际实现需要使用音频处理库（如 fluent-ffmpeg, node-wav 等）
      // 这里提供模拟实现
      const waveformData = await this.extractWaveformData(
        audioUrl,
        peaksCount,
        sampleRate,
        normalize,
      );

      // 4. 保存到数据库
      await this.saveWaveform(messageId, waveformData);

      console.log(
        `[AudioWaveform] Waveform generated successfully for ${messageId}`,
      );

      return waveformData;
    } catch (error) {
      console.error(
        `[AudioWaveform] Failed to generate waveform for ${messageId}:`,
        error,
      );

      // 更新状态为失败
      await this.updateWaveformStatus(
        messageId,
        'failed',
        (error as Error).message,
      );

      throw error;
    }
  }

  /**
   * 提取波形数据（核心算法 - FFmpeg实现）
   * Extract waveform data (core algorithm - FFmpeg implementation)
   */
  private async extractWaveformData(
    audioUrl: string,
    peaksCount: number,
    sampleRate: number,
    normalize: boolean,
  ): Promise<WaveformData> {
    let tempAudioPath: string | null = null;
    let tempWavPath: string | null = null;

    try {
      console.log('[AudioWaveform] Downloading audio from:', audioUrl);

      // 1. 下载音频文件到临时目录
      tempAudioPath = await this.downloadAudio(audioUrl);

      // 2. 使用FFmpeg转换为WAV格式并提取音频数据
      tempWavPath = await this.convertToWav(tempAudioPath, sampleRate);

      // 3. 获取音频时长
      const duration = await this.getAudioDurationWithFFmpeg(tempWavPath);

      // 4. 从WAV文件提取峰值数据
      const peaks = await this.extractPeaksFromWav(tempWavPath, peaksCount);

      const waveformData: WaveformData = {
        peaks: normalize ? this.normalizePeaks(peaks) : peaks,
        duration,
        sampleRate,
        peaksCount,
        channels: 1,
      };

      console.log('[AudioWaveform] Waveform extracted successfully');
      return waveformData;
    } catch (error) {
      console.error('[AudioWaveform] Extract waveform data failed:', error);
      throw error;
    } finally {
      // 清理临时文件
      if (tempAudioPath) this.cleanupTempFile(tempAudioPath);
      if (tempWavPath) this.cleanupTempFile(tempWavPath);
    }
  }

  /**
   * 下载音频文件到临时目录
   * Download audio file to temp directory
   */
  private async downloadAudio(audioUrl: string): Promise<string> {
    const tempDir = os.tmpdir();
    const fileName = `audio_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const ext = path.extname(audioUrl) || '.mp3';
    const tempPath = path.join(tempDir, fileName + ext);

    const response = await axios({
      method: 'GET',
      url: audioUrl,
      responseType: 'stream',
    });

    const writer = fs.createWriteStream(tempPath);
    (response.data as any).pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', () => resolve(tempPath));
      writer.on('error', reject);
    });
  }

  /**
   * 使用FFmpeg转换为WAV格式
   * Convert to WAV format using FFmpeg
   */
  private async convertToWav(
    inputPath: string,
    sampleRate: number,
  ): Promise<string> {
    const outputPath = inputPath.replace(path.extname(inputPath), '.wav');

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .toFormat('wav')
        .audioFrequency(sampleRate)
        .audioChannels(1) // 转为单声道
        .on('end', () => {
          console.log('[AudioWaveform] Converted to WAV successfully');
          resolve(outputPath);
        })
        .on('error', (err) => {
          console.error('[AudioWaveform] FFmpeg conversion error:', err);
          reject(err);
        })
        .save(outputPath);
    });
  }

  /**
   * 使用FFmpeg获取音频时长
   * Get audio duration using FFmpeg
   */
  private async getAudioDurationWithFFmpeg(filePath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }
        const duration = metadata.format.duration || 0;
        resolve(duration);
      });
    });
  }

  /**
   * 从WAV文件提取峰值数据
   * Extract peaks from WAV file
   */
  private async extractPeaksFromWav(
    wavPath: string,
    peaksCount: number,
  ): Promise<number[]> {
    return new Promise((resolve, reject) => {
      try {
        // 读取WAV文件
        const buffer = fs.readFileSync(wavPath);

        // WAV文件格式：44字节头部 + PCM数据
        const headerSize = 44;
        const dataSize = buffer.length - headerSize;

        // 假设16位PCM (2字节per sample)
        const sampleSize = 2;
        const totalSamples = dataSize / sampleSize;

        // 计算每个峰值需要的样本数
        const samplesPerPeak = Math.floor(totalSamples / peaksCount);

        const peaks: number[] = [];

        for (let i = 0; i < peaksCount; i++) {
          const startSample = i * samplesPerPeak;
          const endSample = Math.min(
            startSample + samplesPerPeak,
            totalSamples,
          );

          let maxAmplitude = 0;

          // 在这个区间内找到最大振幅
          for (let j = startSample; j < endSample; j++) {
            const offset = headerSize + j * sampleSize;
            if (offset + 1 < buffer.length) {
              // 读取16位有符号整数 (little-endian)
              const sample = buffer.readInt16LE(offset);
              const amplitude = Math.abs(sample) / 32768.0; // 归一化到0-1
              maxAmplitude = Math.max(maxAmplitude, amplitude);
            }
          }

          peaks.push(maxAmplitude);
        }

        console.log('[AudioWaveform] Extracted peaks:', peaks.length);
        resolve(peaks);
      } catch (error) {
        console.error('[AudioWaveform] Extract peaks error:', error);
        reject(error);
      }
    });
  }

  /**
   * 清理临时文件
   * Clean up temporary file
   */
  private cleanupTempFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('[AudioWaveform] Cleaned up temp file:', filePath);
      }
    } catch (error) {
      console.error('[AudioWaveform] Cleanup temp file failed:', error);
    }
  }

  /**
   * 生成模拟波形峰值（用于演示）
   * Generate mock waveform peaks (for demo)
   */
  private generateMockPeaks(count: number): number[] {
    const peaks: number[] = [];
    for (let i = 0; i < count; i++) {
      // 生成0-1之间的随机值，模拟波形
      const peak = Math.random() * Math.sin(i / 10) * 0.8 + 0.2;
      peaks.push(Math.abs(peak));
    }
    return peaks;
  }

  /**
   * 归一化峰值数据
   * Normalize peaks data
   */
  private normalizePeaks(peaks: number[]): number[] {
    const max = Math.max(...peaks);
    if (max === 0) return peaks;

    return peaks.map((peak) => peak / max);
  }

  // ============================================
  // 数据库操作 (Database Operations)
  // ============================================

  /**
   * 创建待处理波形记录
   * Create pending waveform record
   */
  private async createPendingWaveform(
    messageId: string,
    audioUrl: string,
    peaksCount: number,
    sampleRate: number,
  ): Promise<void> {
    try {
      await this.prisma.audioWaveform.upsert({
        where: { messageId },
        create: {
          id: this.generateId(),
          messageId,
          audioUrl,
          waveformData: { peaks: [] },
          sampleRate,
          duration: 0,
          peaksCount,
          status: 'pending',
        },
        update: {
          audioUrl,
          sampleRate,
          peaksCount,
          status: 'pending',
          errorMessage: null,
        },
      });
    } catch (error) {
      console.error('[AudioWaveform] Create pending waveform failed:', error);
      throw error;
    }
  }

  /**
   * 保存波形数据
   * Save waveform data
   */
  private async saveWaveform(
    messageId: string,
    waveformData: WaveformData,
  ): Promise<void> {
    try {
      await this.prisma.audioWaveform.update({
        where: { messageId },
        data: {
          waveformData: waveformData as any,
          duration: waveformData.duration,
          sampleRate: waveformData.sampleRate,
          peaksCount: waveformData.peaksCount,
          status: 'completed',
          errorMessage: null,
        },
      });

      // 缓存波形数据 (1小时)
      await this.cacheFactory.set(`waveform:${messageId}`, waveformData, 3600);
    } catch (error) {
      console.error('[AudioWaveform] Save waveform failed:', error);
      throw error;
    }
  }

  /**
   * 更新波形状态
   * Update waveform status
   */
  private async updateWaveformStatus(
    messageId: string,
    status: string,
    errorMessage?: string,
  ): Promise<void> {
    try {
      await this.prisma.audioWaveform.update({
        where: { messageId },
        data: {
          status,
          errorMessage,
        },
      });
    } catch (error) {
      console.error('[AudioWaveform] Update status failed:', error);
    }
  }

  /**
   * 获取波形数据
   * Get waveform data
   */
  async getWaveform(messageId: string): Promise<WaveformData | null> {
    try {
      // 1. 尝试从缓存获取
      const cached = await this.cacheFactory.get<WaveformData>(
        `waveform:${messageId}`,
      );
      if (cached) {
        console.log(`[AudioWaveform] Cache hit for ${messageId}`);
        return cached;
      }

      // 2. 从数据库获取
      const record = await this.prisma.audioWaveform.findUnique({
        where: { messageId },
      });

      if (!record) {
        return null;
      }

      if (record.status !== 'completed') {
        // 返回状态信息
        return {
          peaks: [],
          duration: 0,
          sampleRate: record.sampleRate,
          peaksCount: record.peaksCount,
          channels: 1,
        };
      }

      const waveformData = record.waveformData as unknown as WaveformData;

      // 3. 写入缓存
      await this.cacheFactory.set(`waveform:${messageId}`, waveformData, 3600);

      return waveformData;
    } catch (error) {
      console.error('[AudioWaveform] Get waveform failed:', error);
      return null;
    }
  }

  /**
   * 获取波形状态
   * Get waveform status
   */
  async getWaveformStatus(messageId: string): Promise<{
    status: string;
    progress?: number;
    errorMessage?: string;
  } | null> {
    try {
      const record = await this.prisma.audioWaveform.findUnique({
        where: { messageId },
        select: {
          status: true,
          errorMessage: true,
        },
      });

      if (!record) {
        return null;
      }

      return {
        status: record.status,
        errorMessage: record.errorMessage || undefined,
      };
    } catch (error) {
      console.error('[AudioWaveform] Get status failed:', error);
      return null;
    }
  }

  /**
   * 删除波形数据
   * Delete waveform data
   */
  async deleteWaveform(messageId: string): Promise<void> {
    try {
      // 1. 删除数据库记录
      await this.prisma.audioWaveform.delete({
        where: { messageId },
      });

      // 2. 删除缓存
      await this.cacheFactory.del(`waveform:${messageId}`);

      console.log(`[AudioWaveform] Deleted waveform for ${messageId}`);
    } catch (error) {
      console.error('[AudioWaveform] Delete waveform failed:', error);
      throw error;
    }
  }

  /**
   * 批量生成波形
   * Batch generate waveforms
   */
  async batchGenerateWaveforms(
    audioMessages: Array<{ messageId: string; audioUrl: string }>,
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const message of audioMessages) {
      try {
        await this.generateWaveform(message.audioUrl, message.messageId);
        success++;
      } catch (error) {
        console.error(
          `[AudioWaveform] Batch generate failed for ${message.messageId}:`,
          error,
        );
        failed++;
      }
    }

    console.log(
      `[AudioWaveform] Batch generation completed: ${success} success, ${failed} failed`,
    );

    return { success, failed };
  }

  /**
   * 重新生成波形（用于修复）
   * Regenerate waveform (for fixing)
   */
  async regenerateWaveform(messageId: string): Promise<WaveformData> {
    try {
      // 1. 获取音频URL
      const record = await this.prisma.audioWaveform.findUnique({
        where: { messageId },
        select: { audioUrl: true, peaksCount: true, sampleRate: true },
      });

      if (!record) {
        throw new Error('Waveform record not found');
      }

      // 2. 删除旧缓存
      await this.cacheFactory.del(`waveform:${messageId}`);

      // 3. 重新生成
      return await this.generateWaveform(record.audioUrl, messageId, {
        peaksCount: record.peaksCount,
        sampleRate: record.sampleRate,
      });
    } catch (error) {
      console.error('[AudioWaveform] Regenerate waveform failed:', error);
      throw error;
    }
  }

  /**
   * 获取失败的波形任务
   * Get failed waveform tasks
   */
  async getFailedWaveforms(limit: number = 10): Promise<any[]> {
    try {
      return await this.prisma.audioWaveform.findMany({
        where: { status: 'failed' },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    } catch (error) {
      console.error('[AudioWaveform] Get failed waveforms error:', error);
      return [];
    }
  }

  /**
   * 清理过期波形数据
   * Clean up expired waveform data
   */
  async cleanupExpiredWaveforms(daysOld: number = 30): Promise<number> {
    try {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() - daysOld);

      const result = await this.prisma.audioWaveform.deleteMany({
        where: {
          createdAt: {
            lt: expiryDate,
          },
        },
      });

      console.log(
        `[AudioWaveform] Cleaned up ${result.count} expired waveforms`,
      );

      return result.count;
    } catch (error) {
      console.error('[AudioWaveform] Cleanup failed:', error);
      return 0;
    }
  }

  // ============================================
  // 辅助方法 (Helper Methods)
  // ============================================

  /**
   * 生成唯一ID
   * Generate unique ID
   */
  private generateId(): string {
    return `waveform_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 验证音频URL
   * Validate audio URL
   */
  private async validateAudioUrl(audioUrl: string): Promise<boolean> {
    try {
      const response = await axios.head(audioUrl);
      const contentType = response.headers['content-type'];

      return (
        contentType?.includes('audio') ||
        audioUrl.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i) !== null
      );
    } catch (error) {
      console.error('[AudioWaveform] Validate URL failed:', error);
      return false;
    }
  }
}
