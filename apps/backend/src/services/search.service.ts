import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

/**
 * SearchService - 消息搜索服务 (PostgreSQL版本)
 * Message Search Service (PostgreSQL Version)
 *
 * 使用PostgreSQL全文搜索功能实现高性能消息搜索
 * Implements high-performance message search using PostgreSQL full-text search
 */

// ============================================
// 搜索相关接口定义 (Search Interfaces)
// ============================================

export interface SearchMessagesQuery {
  query: string; // 搜索关键词 (Search query)
  conversationId?: string; // 限定会话 (Conversation filter)
  messageTypes?: string[]; // 消息类型过滤 (Message type filter)
  startDate?: Date; // 开始日期 (Start date)
  endDate?: Date; // 结束日期 (End date)
  limit?: number; // 返回数量 (Result limit)
  offset?: number; // 偏移量 (Offset)
}

export interface SearchResult {
  messages: any[]; // 搜索结果 (Search results)
  total: number; // 总数量 (Total count)
  hasMore: boolean; // 是否还有更多 (Has more)
  took: number; // 搜索耗时(ms) (Time taken in ms)
}

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // 全文搜索 (Full-text Search)
  // ============================================

  /**
   * 搜索消息
   * Search messages using PostgreSQL full-text search
   */
  async searchMessages(
    userId: string,
    query: SearchMessagesQuery,
  ): Promise<SearchResult> {
    const startTime = Date.now();

    try {
      const {
        query: searchQuery,
        conversationId,
        messageTypes,
        startDate,
        endDate,
        limit = 20,
        offset = 0,
      } = query;

      // 构建WHERE条件
      const whereConditions: string[] = [`user_id = '${userId}'`];

      // 会话过滤
      if (conversationId) {
        whereConditions.push(`conversation_id = '${conversationId}'`);
      }

      // 消息类型过滤
      if (messageTypes && messageTypes.length > 0) {
        const types = messageTypes.map((t) => `'${t}'`).join(',');
        whereConditions.push(`message_type IN (${types})`);
      }

      // 日期范围过滤
      if (startDate) {
        whereConditions.push(`message_time >= '${startDate.toISOString()}'`);
      }
      if (endDate) {
        whereConditions.push(`message_time <= '${endDate.toISOString()}'`);
      }

      const whereClause = whereConditions.join(' AND ');

      // PostgreSQL全文搜索查询
      // 使用to_tsvector和to_tsquery进行全文搜索
      const searchResults = await this.prisma.$queryRawUnsafe<any[]>(
        `
        SELECT 
          id,
          message_id,
          conversation_id,
          sender_id,
          message_type,
          content_text,
          content_keywords,
          has_attachment,
          attachment_type,
          file_name,
          message_time,
          created_at,
          ts_rank(
            to_tsvector('simple', COALESCE(content_text, '') || ' ' || COALESCE(content_keywords, '') || ' ' || COALESCE(file_name, '')),
            to_tsquery('simple', $1)
          ) as rank
        FROM message_search_index
        WHERE ${whereClause}
        AND (
          to_tsvector('simple', COALESCE(content_text, '') || ' ' || COALESCE(content_keywords, '') || ' ' || COALESCE(file_name, ''))
          @@ to_tsquery('simple', $1)
        )
        ORDER BY rank DESC, message_time DESC
        LIMIT $2 OFFSET $3
      `,
        this.prepareSearchQuery(searchQuery),
        limit,
        offset,
      );

      // 获取总数
      const countResult = await this.prisma.$queryRawUnsafe<
        Array<{ count: bigint }>
      >(
        `
        SELECT COUNT(*) as count
        FROM message_search_index
        WHERE ${whereClause}
        AND (
          to_tsvector('simple', COALESCE(content_text, '') || ' ' || COALESCE(content_keywords, '') || ' ' || COALESCE(file_name, ''))
          @@ to_tsquery('simple', $1)
        )
      `,
        this.prepareSearchQuery(searchQuery),
      );

      const total = Number(countResult[0]?.count || 0);
      const took = Date.now() - startTime;

      console.log(
        `[SearchService] Search completed: ${searchResults.length} results, ${took}ms`,
      );

      return {
        messages: searchResults,
        total,
        hasMore: offset + limit < total,
        took,
      };
    } catch (error) {
      console.error('[SearchService] Search failed:', error);
      throw error;
    }
  }

  /**
   * 简单搜索（用于自动补全）
   * Simple search for autocomplete
   */
  async simpleSearch(
    userId: string,
    query: string,
    limit: number = 10,
  ): Promise<any[]> {
    try {
      const results = await this.prisma.$queryRawUnsafe<any[]>(
        `
        SELECT DISTINCT
          content_text,
          message_type,
          message_time
        FROM message_search_index
        WHERE user_id = $1
        AND content_text ILIKE $2
        ORDER BY message_time DESC
        LIMIT $3
      `,
        userId,
        `%${query}%`,
        limit,
      );

      return results;
    } catch (error) {
      console.error('[SearchService] Simple search failed:', error);
      throw error;
    }
  }

  /**
   * 按类型搜索
   * Search by message type
   */
  async searchByType(
    userId: string,
    messageType: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<SearchResult> {
    const startTime = Date.now();

    try {
      const [messages, countResult] = await Promise.all([
        this.prisma.messageSearchIndex.findMany({
          where: {
            userId,
            messageType,
          },
          orderBy: {
            messageTime: 'desc',
          },
          take: limit,
          skip: offset,
        }),
        this.prisma.messageSearchIndex.count({
          where: {
            userId,
            messageType,
          },
        }),
      ]);

      const took = Date.now() - startTime;

      return {
        messages,
        total: countResult,
        hasMore: offset + limit < countResult,
        took,
      };
    } catch (error) {
      console.error('[SearchService] Search by type failed:', error);
      throw error;
    }
  }

  /**
   * 按会话搜索
   * Search by conversation
   */
  async searchByConversation(
    userId: string,
    conversationId: string,
    query: string,
    limit: number = 20,
  ): Promise<any[]> {
    try {
      const results = await this.prisma.$queryRawUnsafe<any[]>(
        `
        SELECT *
        FROM message_search_index
        WHERE user_id = $1
        AND conversation_id = $2
        AND (
          to_tsvector('simple', COALESCE(content_text, '') || ' ' || COALESCE(content_keywords, ''))
          @@ to_tsquery('simple', $3)
        )
        ORDER BY message_time DESC
        LIMIT $4
      `,
        userId,
        conversationId,
        this.prepareSearchQuery(query),
        limit,
      );

      return results;
    } catch (error) {
      console.error('[SearchService] Search by conversation failed:', error);
      throw error;
    }
  }

  // ============================================
  // 索引管理 (Index Management)
  // ============================================

  /**
   * 索引消息
   * Index a message for search
   */
  async indexMessage(data: {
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
  }): Promise<void> {
    try {
      // 检查是否已存在
      const existing = await this.prisma.messageSearchIndex.findUnique({
        where: { messageId: data.messageId },
      });

      if (existing) {
        // 更新现有索引
        await this.prisma.messageSearchIndex.update({
          where: { messageId: data.messageId },
          data: {
            contentText: data.contentText,
            contentKeywords: data.contentKeywords,
            hasAttachment: data.hasAttachment || false,
            attachmentType: data.attachmentType,
            fileName: data.fileName,
          },
        });
        console.log(
          '[SearchService] Updated index for message:',
          data.messageId,
        );
      } else {
        // 创建新索引
        await this.prisma.messageSearchIndex.create({
          data: {
            id: this.generateId(),
            messageId: data.messageId,
            conversationId: data.conversationId,
            userId: data.userId,
            senderId: data.senderId,
            messageType: data.messageType,
            contentText: data.contentText,
            contentKeywords: data.contentKeywords,
            hasAttachment: data.hasAttachment || false,
            attachmentType: data.attachmentType,
            fileName: data.fileName,
            messageTime: data.messageTime,
          },
        });
        console.log(
          '[SearchService] Created index for message:',
          data.messageId,
        );
      }
    } catch (error) {
      console.error('[SearchService] Index message failed:', error);
      throw error;
    }
  }

  /**
   * 更新索引
   * Update search index
   */
  async updateIndex(messageId: string, content: string): Promise<void> {
    try {
      await this.prisma.messageSearchIndex.update({
        where: { messageId },
        data: {
          contentText: content,
          contentKeywords: this.extractKeywords(content),
        },
      });

      console.log('[SearchService] Updated index for message:', messageId);
    } catch (error) {
      console.error('[SearchService] Update index failed:', error);
      throw error;
    }
  }

  /**
   * 删除索引
   * Delete search index
   */
  async deleteIndex(messageId: string): Promise<void> {
    try {
      await this.prisma.messageSearchIndex.delete({
        where: { messageId },
      });

      console.log('[SearchService] Deleted index for message:', messageId);
    } catch (error) {
      console.error('[SearchService] Delete index failed:', error);
      // 不抛出错误，因为索引可能不存在
    }
  }

  /**
   * 批量索引
   * Batch index messages
   */
  async batchIndex(
    messages: any[],
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const message of messages) {
      try {
        await this.indexMessage(message);
        success++;
      } catch (error) {
        console.error(
          '[SearchService] Batch index failed for:',
          message.messageId,
          error,
        );
        failed++;
      }
    }

    console.log(
      `[SearchService] Batch index completed: ${success} success, ${failed} failed`,
    );

    return { success, failed };
  }

  /**
   * 重建索引
   * Rebuild search index
   */
  async rebuildIndex(userId: string): Promise<void> {
    try {
      // 删除用户的所有索引
      await this.prisma.messageSearchIndex.deleteMany({
        where: { userId },
      });

      console.log('[SearchService] Deleted all indices for user:', userId);

      // TODO: 从消息表重新创建索引
      // 这里需要从实际的消息存储（OpenIM或本地表）获取消息并重新索引
      console.log('[SearchService] Rebuild index for user:', userId);
    } catch (error) {
      console.error('[SearchService] Rebuild index failed:', error);
      throw error;
    }
  }

  // ============================================
  // 搜索建议 (Search Suggestions)
  // ============================================

  /**
   * 获取热门搜索词
   * Get popular search terms
   */
  async getPopularSearchTerms(
    userId: string,
    limit: number = 10,
  ): Promise<string[]> {
    try {
      // 从用户的消息中提取最常见的关键词
      const results = await this.prisma.$queryRaw<
        Array<{ keyword: string; count: bigint }>
      >`
        SELECT 
          word as keyword,
          COUNT(*) as count
        FROM (
          SELECT unnest(string_to_array(content_keywords, ' ')) as word
          FROM message_search_index
          WHERE user_id = ${userId}
          AND content_keywords IS NOT NULL
        ) as words
        WHERE length(word) > 1
        GROUP BY word
        ORDER BY count DESC
        LIMIT ${limit}
      `;

      return results.map((r) => r.keyword);
    } catch (error) {
      console.error('[SearchService] Get popular terms failed:', error);
      return [];
    }
  }

  /**
   * 获取搜索建议
   * Get search suggestions
   */
  async getSuggestions(
    userId: string,
    query: string,
    limit: number = 5,
  ): Promise<string[]> {
    try {
      const results = await this.prisma.$queryRaw<Array<{ text: string }>>`
        SELECT DISTINCT content_text as text
        FROM message_search_index
        WHERE user_id = ${userId}
        AND content_text ILIKE ${`%${query}%`}
        LIMIT ${limit}
      `;

      return results.map((r) => r.text);
    } catch (error) {
      console.error('[SearchService] Get suggestions failed:', error);
      return [];
    }
  }

  // ============================================
  // 辅助方法 (Helper Methods)
  // ============================================

  /**
   * 准备搜索查询
   * Prepare search query for PostgreSQL
   */
  private prepareSearchQuery(query: string): string {
    // 将搜索词转换为PostgreSQL tsquery格式
    // 支持多个词的搜索，使用OR连接
    const words = query.trim().split(/\s+/);
    return words
      .map((word) => word.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, ''))
      .join(' | ');
  }

  /**
   * 提取关键词
   * Extract keywords from content
   */
  private extractKeywords(content: string): string {
    // 简单的关键词提取
    // TODO: 可以集成更复杂的中文分词库
    const words = content
      .split(/[\s,，。！!？?；;：:、]+/)
      .filter((word) => word.length > 1)
      .slice(0, 20); // 最多20个关键词

    return words.join(' ');
  }

  /**
   * 生成ID
   * Generate unique ID
   */
  private generateId(): string {
    return `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 高亮搜索结果
   * Highlight search results
   */
  highlightResults(text: string, query: string): string {
    const words = query.trim().split(/\s+/);
    let highlighted = text;

    words.forEach((word) => {
      const regex = new RegExp(`(${word})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });

    return highlighted;
  }
}
