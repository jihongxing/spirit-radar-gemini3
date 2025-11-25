/**
 * 敏感词过滤器
 * Sensitive Word Filter
 *
 * 用于过滤用户输入中的敏感词、违禁词
 * Filter sensitive and prohibited words from user input
 *
 * 支持从配置文件动态加载敏感词库
 * Support dynamic loading of sensitive words from configuration file
 */

import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

// 敏感词配置接口 (Sensitive words configuration interface)
interface SensitiveWordsConfig {
  version: string;
  lastUpdate: string;
  categories: {
    [key: string]: {
      name: string;
      enabled: boolean;
      words: string[];
    };
  };
}

@Injectable()
export class SensitiveWordFilter implements OnModuleInit {
  // 敏感词库 (Sensitive words dictionary)
  private sensitiveWords: Set<string> = new Set();

  // 按类别分类的敏感词 (Sensitive words by category)
  private categorizedWords: Map<string, Set<string>> = new Map();

  // 配置文件路径 (Configuration file path)
  private readonly configPath = path.join(
    process.cwd(),
    'config',
    'sensitive-words.json',
  );

  // 敏感词替换字符 (Replacement character)
  private readonly replacementChar = '*';

  /**
   * 模块初始化时加载敏感词库
   * Load sensitive words dictionary on module initialization
   */
  async onModuleInit() {
    await this.loadSensitiveWordsFromFile();
  }

  /**
   * 从配置文件加载敏感词
   * Load sensitive words from configuration file
   */
  private async loadSensitiveWordsFromFile(): Promise<void> {
    try {
      // 检查文件是否存在 (Check if file exists)
      if (!fs.existsSync(this.configPath)) {
        console.warn(`敏感词配置文件不存在: ${this.configPath}，使用空词库`);
        return;
      }

      // 读取配置文件 (Read configuration file)
      const fileContent = fs.readFileSync(this.configPath, 'utf-8');
      const config: SensitiveWordsConfig = JSON.parse(fileContent);

      // 清空现有词库 (Clear existing dictionary)
      this.sensitiveWords.clear();
      this.categorizedWords.clear();

      // 加载各类别的敏感词 (Load sensitive words by category)
      let totalLoaded = 0;
      for (const [categoryKey, category] of Object.entries(config.categories)) {
        if (!category.enabled) {
          console.log(`敏感词类别 [${category.name}] 已禁用`);
          continue;
        }

        const categorySet = new Set<string>();
        category.words.forEach((word) => {
          this.sensitiveWords.add(word.toLowerCase());
          categorySet.add(word.toLowerCase());
          totalLoaded++;
        });

        this.categorizedWords.set(categoryKey, categorySet);
        console.log(
          `已加载敏感词类别 [${category.name}]: ${category.words.length} 个词`,
        );
      }

      console.log(
        `✅ 敏感词库加载完成: 总计 ${totalLoaded} 个词，版本 ${config.version}`,
      );
    } catch (error) {
      console.error('加载敏感词配置文件失败:', error);
      // 加载失败时使用空词库，不影响系统运行 (Use empty dictionary on failure)
    }
  }

  /**
   * 重新加载敏感词库（支持热更新）
   * Reload sensitive words dictionary (support hot reload)
   */
  async reloadSensitiveWords(): Promise<void> {
    console.log('🔄 重新加载敏感词库...');
    await this.loadSensitiveWordsFromFile();
  }

  /**
   * 获取敏感词统计信息
   * Get sensitive words statistics
   */
  getStatistics(): {
    total: number;
    categories: { [key: string]: number };
  } {
    const stats = {
      total: this.sensitiveWords.size,
      categories: {} as { [key: string]: number },
    };

    for (const [category, words] of this.categorizedWords.entries()) {
      stats.categories[category] = words.size;
    }

    return stats;
  }

  /**
   * 按类别检测敏感词
   * Detect sensitive words by category
   */
  detectByCategory(text: string): { [category: string]: string[] } {
    if (!text || text.trim() === '') {
      return {};
    }

    const lowerText = text.toLowerCase();
    const result: { [category: string]: string[] } = {};

    for (const [category, words] of this.categorizedWords.entries()) {
      const foundWords: string[] = [];
      for (const word of words) {
        if (lowerText.includes(word)) {
          foundWords.push(word);
        }
      }
      if (foundWords.length > 0) {
        result[category] = foundWords;
      }
    }

    return result;
  }

  /**
   * 检查文本是否包含敏感词
   * Check if text contains sensitive words
   */
  containsSensitiveWord(text: string): boolean {
    if (!text || text.trim() === '') {
      return false;
    }

    const lowerText = text.toLowerCase();

    for (const word of this.sensitiveWords) {
      if (lowerText.includes(word.toLowerCase())) {
        return true;
      }
    }

    return false;
  }

  /**
   * 过滤敏感词，用***替换
   * Filter sensitive words, replace with ***
   */
  filterSensitiveWords(text: string): string {
    if (!text || text.trim() === '') {
      return text;
    }

    let filteredText = text;

    for (const word of this.sensitiveWords) {
      const regex = new RegExp(word, 'gi');
      const replacement = this.replacementChar.repeat(word.length);
      filteredText = filteredText.replace(regex, replacement);
    }

    return filteredText;
  }

  /**
   * 检测并返回找到的敏感词列表
   * Detect and return list of found sensitive words
   */
  detectSensitiveWords(text: string): string[] {
    if (!text || text.trim() === '') {
      return [];
    }

    const lowerText = text.toLowerCase();
    const foundWords: string[] = [];

    for (const word of this.sensitiveWords) {
      if (lowerText.includes(word.toLowerCase())) {
        foundWords.push(word);
      }
    }

    return foundWords;
  }

  /**
   * 添加敏感词
   * Add sensitive word
   */
  addSensitiveWord(word: string): void {
    if (word && word.trim() !== '') {
      this.sensitiveWords.add(word.trim());
    }
  }

  /**
   * 批量添加敏感词
   * Add sensitive words in batch
   */
  addSensitiveWords(words: string[]): void {
    words.forEach((word) => this.addSensitiveWord(word));
  }

  /**
   * 移除敏感词
   * Remove sensitive word
   */
  removeSensitiveWord(word: string): void {
    this.sensitiveWords.delete(word);
  }

  /**
   * 获取敏感词数量
   * Get count of sensitive words
   */
  getSensitiveWordCount(): number {
    return this.sensitiveWords.size;
  }

  /**
   * 验证文本安全性
   * Validate text security
   * @returns { valid: boolean, filteredText: string, detectedWords: string[] }
   */
  validateText(text: string): {
    valid: boolean;
    filteredText: string;
    detectedWords: string[];
  } {
    const detectedWords = this.detectSensitiveWords(text);
    const filteredText = this.filterSensitiveWords(text);

    return {
      valid: detectedWords.length === 0,
      filteredText,
      detectedWords,
    };
  }

  /**
   * 使用DFA算法优化的敏感词检测（适用于大量敏感词）
   * Optimized sensitive word detection using DFA algorithm
   */
  private dfaMap: Map<string, any> = new Map();

  /**
   * 构建DFA状态机
   * Build DFA state machine
   */
  buildDFA(): void {
    this.dfaMap.clear();

    for (const word of this.sensitiveWords) {
      let currentMap = this.dfaMap;

      for (let i = 0; i < word.length; i++) {
        const char = word[i];

        if (!currentMap.has(char)) {
          if (i === word.length - 1) {
            currentMap.set(char, { isEnd: true });
          } else {
            currentMap.set(char, { isEnd: false });
          }
        }

        currentMap = currentMap.get(char);
      }
    }
  }

  /**
   * 使用DFA快速检测敏感词
   * Fast detection using DFA
   */
  fastContainsSensitiveWord(text: string): boolean {
    if (this.dfaMap.size === 0) {
      this.buildDFA();
    }

    for (let i = 0; i < text.length; i++) {
      let currentMap: any = this.dfaMap;
      let matchLength = 0;

      for (let j = i; j < text.length; j++) {
        const char = text[j];

        if (currentMap.has(char)) {
          matchLength++;
          currentMap = currentMap.get(char);

          if (currentMap && currentMap.isEnd) {
            return true;
          }
        } else {
          break;
        }
      }
    }

    return false;
  }
}
