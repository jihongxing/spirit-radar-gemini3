import { Injectable } from '@nestjs/common';
import * as nodejieba from 'nodejieba';

/**
 * JiebaService - 中文分词服务
 * Chinese Word Segmentation Service
 *
 * 使用nodejieba进行中文分词和关键词提取
 * Uses nodejieba for Chinese word segmentation and keyword extraction
 */
@Injectable()
export class JiebaService {
  constructor() {
    // 初始化结巴分词
    console.log('[JiebaService] Initializing nodejieba...');
  }

  /**
   * 中文分词
   * Chinese word segmentation
   */
  cut(text: string): string[] {
    if (!text || text.trim().length === 0) {
      return [];
    }

    try {
      return nodejieba.cut(text);
    } catch (error) {
      console.error('[JiebaService] Cut failed:', error);
      return this.fallbackCut(text);
    }
  }

  /**
   * 提取关键词
   * Extract keywords with weight
   */
  extract(
    text: string,
    topN: number = 20,
  ): Array<{ word: string; weight: number }> {
    if (!text || text.trim().length === 0) {
      return [];
    }

    try {
      return nodejieba.extract(text, topN);
    } catch (error) {
      console.error('[JiebaService] Extract failed:', error);
      return this.fallbackExtract(text, topN);
    }
  }

  /**
   * 提取标签（只返回关键词）
   * Extract tags (keywords only)
   */
  extractTags(text: string, topN: number = 20): string[] {
    const keywords = this.extract(text, topN);
    return keywords.map((k) => k.word);
  }

  /**
   * 搜索引擎模式分词
   * Search engine mode segmentation
   */
  cutForSearch(text: string): string[] {
    if (!text || text.trim().length === 0) {
      return [];
    }

    try {
      return nodejieba.cutForSearch(text);
    } catch (error) {
      console.error('[JiebaService] CutForSearch failed:', error);
      return this.fallbackCut(text);
    }
  }

  /**
   * 处理混合中英文
   * Process mixed Chinese and English
   */
  processMixedText(text: string): string[] {
    // 分离中文和英文
    const segments: string[] = [];

    // 匹配中文字符
    const chineseRegex = /[\u4e00-\u9fa5]+/g;
    // 匹配英文单词
    const englishRegex = /[a-zA-Z]+/g;

    const chineseMatches = text.match(chineseRegex) || [];
    const englishMatches = text.match(englishRegex) || [];

    // 对中文部分进行分词
    chineseMatches.forEach((chinese) => {
      segments.push(...this.cut(chinese));
    });

    // 英文单词直接添加（转小写）
    englishMatches.forEach((english) => {
      segments.push(english.toLowerCase());
    });

    return segments;
  }

  /**
   * 为搜索优化的分词
   * Optimized segmentation for search
   */
  segmentForSearch(text: string): {
    words: string[];
    keywords: string[];
    searchTerms: string;
  } {
    // 基本分词
    const words = this.cut(text);

    // 提取关键词
    const keywords = this.extractTags(text, 10);

    // 搜索引擎模式
    const searchWords = this.cutForSearch(text);

    // 去重并过滤
    const uniqueWords = [...new Set([...words, ...searchWords])].filter(
      (word) => word.length > 1 && !this.isStopWord(word),
    );

    return {
      words: uniqueWords,
      keywords,
      searchTerms: uniqueWords.join(' '),
    };
  }

  /**
   * 停用词过滤
   * Stop words filter
   */
  private isStopWord(word: string): boolean {
    const stopWords = new Set([
      '的',
      '了',
      '在',
      '是',
      '我',
      '有',
      '和',
      '就',
      '不',
      '人',
      '都',
      '一',
      '一个',
      '上',
      '也',
      '很',
      '到',
      '说',
      '要',
      '去',
      '你',
      '会',
      '着',
      '没有',
      '看',
      '好',
      '自己',
      '这',
      '那',
      '个',
      '们',
      '之',
    ]);

    return stopWords.has(word);
  }

  /**
   * 降级方案：简单分词
   * Fallback: simple segmentation
   */
  private fallbackCut(text: string): string[] {
    return text
      .split(/[\s,，。！!？?；;：:、]+/)
      .filter((word) => word.length > 0);
  }

  /**
   * 降级方案：简单关键词提取
   * Fallback: simple keyword extraction
   */
  private fallbackExtract(
    text: string,
    topN: number,
  ): Array<{ word: string; weight: number }> {
    const words = this.fallbackCut(text);
    const wordCount: Record<string, number> = {};

    words.forEach((word) => {
      if (word.length > 1) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });

    return Object.entries(wordCount)
      .map(([word, count]) => ({ word, weight: count }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, topN);
  }

  /**
   * 添加自定义词典
   * Add custom dictionary
   */
  loadUserDict(dictPath: string): void {
    try {
      nodejieba.load({
        userDict: dictPath,
      });
      console.log('[JiebaService] User dictionary loaded:', dictPath);
    } catch (error) {
      console.error('[JiebaService] Load user dict failed:', error);
    }
  }
}
