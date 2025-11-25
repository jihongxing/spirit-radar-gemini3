import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * MessageService - 消息服务
 * Message Service
 *
 * 处理消息相关的所有业务逻辑
 * Handles all message-related business logic
 */

// ============================================
// DTO接口定义 (DTO Interfaces)
// ============================================

export interface FavoriteMessageDto {
  messageId: string;
  messageType: string;
  messageContent?: string;
  messageData?: any;
  senderId: string;
  senderName?: string;
  conversationId: string;
  tags?: string[];
  category?: string;
  notes?: string;
}

export interface ForwardMessageDto {
  messageId: string;
  conversationIds: string[];
}

export interface SearchMessagesDto {
  query: string;
  conversationId?: string;
  messageTypes?: string[];
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface RecallMessageDto {
  messageId: string;
  conversationId: string;
  userId: string;
  reason?: string;
}

@Injectable()
export class MessageService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // 消息收藏功能 (Message Favorite Functions)
  // ============================================

  /**
   * 收藏消息
   * Favorite a message
   */
  async favoriteMessage(userId: string, dto: FavoriteMessageDto) {
    try {
      // 检查是否已收藏
      const existing = await this.prisma.messageFavorite.findUnique({
        where: {
          userId_messageId: {
            userId,
            messageId: dto.messageId,
          },
        },
      });

      if (existing) {
        throw new Error('消息已收藏');
      }

      // 创建收藏记录
      const favorite = await this.prisma.messageFavorite.create({
        data: {
          userId,
          messageId: dto.messageId,
          conversationId: dto.conversationId,
          messageType: dto.messageType,
          messageContent: dto.messageContent,
          messageData: dto.messageData,
          senderId: dto.senderId,
          senderName: dto.senderName,
          tags: dto.tags,
          category: dto.category,
          notes: dto.notes,
        },
      });

      console.log('[MessageService] Message favorited:', favorite.id);
      return favorite;
    } catch (error) {
      console.error('[MessageService] Favorite message failed:', error);
      throw error;
    }
  }

  /**
   * 取消收藏
   * Unfavorite a message
   */
  async unfavoriteMessage(userId: string, messageId: string) {
    try {
      await this.prisma.messageFavorite.delete({
        where: {
          userId_messageId: {
            userId,
            messageId,
          },
        },
      });

      console.log('[MessageService] Message unfavorited:', messageId);
    } catch (error) {
      console.error('[MessageService] Unfavorite message failed:', error);
      throw error;
    }
  }

  /**
   * 获取收藏列表
   * Get favorite messages
   */
  async getFavorites(
    userId: string,
    options: {
      category?: string;
      tags?: string[];
      limit?: number;
      offset?: number;
    } = {},
  ) {
    try {
      const { category, tags, limit = 20, offset = 0 } = options;

      const where: any = { userId };

      if (category) {
        where.category = category;
      }

      if (tags && tags.length > 0) {
        where.tags = {
          array_contains: tags,
        };
      }

      const [favorites, total] = await Promise.all([
        this.prisma.messageFavorite.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        this.prisma.messageFavorite.count({ where }),
      ]);

      return {
        favorites,
        total,
        hasMore: offset + limit < total,
      };
    } catch (error) {
      console.error('[MessageService] Get favorites failed:', error);
      throw error;
    }
  }

  // ============================================
  // 消息转发功能 (Message Forward Functions)
  // ============================================

  /**
   * 转发消息
   * Forward a message
   */
  async forwardMessage(userId: string, dto: ForwardMessageDto) {
    try {
      const { messageId, conversationIds } = dto;

      // 获取原始消息
      const originalMessage = await this.getMessageById(messageId);
      if (!originalMessage) {
        throw new Error('原始消息不存在');
      }

      // 批量创建转发记录
      const forwardRecords = await Promise.all(
        conversationIds.map(async (conversationId) => {
          // 创建转发记录
          const record = await this.prisma.messageForward.create({
            data: {
              originalMessageId: messageId,
              originalConversationId: originalMessage.conversationId,
              forwardToConversationId: conversationId,
              forwardByUserId: userId,
            },
          });

          // TODO: 调用OpenIM SDK发送消息到目标会话
          // const forwardedMsg = await openIMService.sendMessage(...)

          return record;
        }),
      );

      console.log(
        '[MessageService] Message forwarded to',
        conversationIds.length,
        'conversations',
      );

      return {
        success: forwardRecords.length,
        failed: conversationIds.length - forwardRecords.length,
      };
    } catch (error) {
      console.error('[MessageService] Forward message failed:', error);
      throw error;
    }
  }

  // ============================================
  // 消息撤回功能 (Message Recall Functions)
  // ============================================

  /**
   * 检查是否可以撤回
   * Check if message can be recalled
   */
  canRecall(message: any): boolean {
    const now = Date.now();
    const sentTime = message.sendTime;
    const elapsed = now - sentTime;

    // 3分钟内可撤回 (Can recall within 3 minutes)
    return elapsed < 3 * 60 * 1000;
  }

  /**
   * 撤回消息
   * Recall a message
   */
  async recallMessage(dto: RecallMessageDto) {
    try {
      const { messageId, conversationId, userId, reason } = dto;

      // 获取原始消息
      const originalMessage = await this.getMessageById(messageId);
      if (!originalMessage) {
        throw new Error('消息不存在');
      }

      // 检查是否可撤回
      if (!this.canRecall(originalMessage)) {
        throw new Error('超过撤回时限');
      }

      // 检查是否是消息发送者
      if (originalMessage.senderId !== userId) {
        throw new Error('只能撤回自己的消息');
      }

      // 创建撤回记录
      await this.prisma.messageRecall.create({
        data: {
          messageId,
          conversationId,
          userId,
          messageContent: originalMessage.content,
          messageData: originalMessage.data,
          recallReason: reason,
          originalSendTime: new Date(originalMessage.sendTime),
        },
      });

      // TODO: 调用OpenIM SDK撤回消息
      // await openIMService.revokeMessage(conversationId, messageId);

      console.log('[MessageService] Message recalled:', messageId);
    } catch (error) {
      console.error('[MessageService] Recall message failed:', error);
      throw error;
    }
  }

  // ============================================
  // 辅助方法 (Helper Methods)
  // ============================================

  /**
   * 根据ID获取消息
   * Get message by ID
   */
  private async getMessageById(messageId: string) {
    // TODO: 从OpenIM或本地数据库获取消息
    // 这里需要根据实际的消息存储方案实现
    return {
      id: messageId,
      conversationId: 'conv_123',
      senderId: 'user_123',
      content: 'Test message',
      data: {},
      sendTime: Date.now(),
    };
  }
}
