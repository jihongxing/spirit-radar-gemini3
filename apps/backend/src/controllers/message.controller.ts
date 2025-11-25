import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { MessageService } from '../services/message.service';
import { SearchService } from '../services/search.service';
import {
  FavoriteMessageDto,
  ForwardMessageDto,
  RecallMessageDto,
  SearchMessagesDto,
  GetFavoritesQueryDto,
} from '../dto/message.dto';

/**
 * MessageController - 消息功能API控制器
 * Message Features API Controller
 *
 * 提供消息收藏、转发、撤回、搜索等功能的API端点
 * Provides API endpoints for message favorites, forward, recall, search, etc.
 */
@Controller('api/messages')
export class MessageController {
  constructor(
    private readonly messageService: MessageService,
    private readonly searchService: SearchService,
  ) {}

  // ============================================
  // 消息收藏 API (Message Favorites API)
  // ============================================

  /**
   * 收藏消息
   * POST /api/messages/favorite
   */
  @Post('favorite')
  async favoriteMessage(@Request() req: any, @Body() dto: FavoriteMessageDto) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      const favorite = await this.messageService.favoriteMessage(userId, dto);

      return {
        success: true,
        data: favorite,
        message: '收藏成功',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '收藏失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 取消收藏
   * DELETE /api/messages/favorite/:messageId
   */
  @Delete('favorite/:messageId')
  async unfavoriteMessage(
    @Request() req: any,
    @Param('messageId') messageId: string,
  ) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      await this.messageService.unfavoriteMessage(userId, messageId);

      return {
        success: true,
        message: '取消收藏成功',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '取消收藏失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取收藏列表
   * GET /api/messages/favorites
   */
  @Get('favorites')
  async getFavorites(
    @Request() req: any,
    @Query() query: GetFavoritesQueryDto,
  ) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      // 解析tags参数（如果是字符串，转换为数组）
      const tags = query.tags ? query.tags.split(',') : undefined;

      const result = await this.messageService.getFavorites(userId, {
        category: query.category,
        tags,
        limit: query.limit ? Number(query.limit) : 20,
        offset: query.offset ? Number(query.offset) : 0,
      });

      return {
        success: true,
        data: result.favorites,
        pagination: {
          total: result.total,
          limit: query.limit || 20,
          offset: query.offset || 0,
          hasMore: result.hasMore,
        },
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '获取收藏列表失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ============================================
  // 消息转发 API (Message Forward API)
  // ============================================

  /**
   * 转发消息
   * POST /api/messages/forward
   */
  @Post('forward')
  async forwardMessage(@Request() req: any, @Body() dto: ForwardMessageDto) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      const result = await this.messageService.forwardMessage(userId, dto);

      return {
        success: true,
        data: result,
        message: `成功转发到 ${result.success} 个会话`,
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '转发失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ============================================
  // 消息撤回 API (Message Recall API)
  // ============================================

  /**
   * 撤回消息
   * POST /api/messages/recall
   */
  @Post('recall')
  async recallMessage(@Request() req: any, @Body() dto: RecallMessageDto) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      await this.messageService.recallMessage({
        ...dto,
        userId,
      });

      return {
        success: true,
        message: '撤回成功',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '撤回失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 检查消息是否可撤回
   * GET /api/messages/can-recall/:messageId
   */
  @Get('can-recall/:messageId')
  async canRecall(@Param('messageId') messageId: string) {
    try {
      // TODO: 获取消息详情
      // 这里需要从数据库或OpenIM获取消息信息
      const message = {
        id: messageId,
        sendTime: Date.now() - 60 * 1000, // 示例：1分钟前
      };

      const canRecall = this.messageService.canRecall(message);

      return {
        success: true,
        data: {
          canRecall,
          timeLeft: canRecall
            ? 180 - Math.floor((Date.now() - message.sendTime) / 1000)
            : 0,
        },
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '检查失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ============================================
  // 消息搜索 API (Message Search API)
  // ============================================

  /**
   * 搜索消息
   * GET /api/messages/search
   */
  @Get('search')
  async searchMessages(@Request() req: any, @Query() query: SearchMessagesDto) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      // 调用搜索服务
      const result = await this.searchService.searchMessages(userId, {
        query: query.query,
        conversationId: query.conversationId,
        messageTypes: query.messageTypes,
        startDate: query.startDate,
        endDate: query.endDate,
        limit: query.limit ? Number(query.limit) : 20,
        offset: query.offset ? Number(query.offset) : 0,
      });

      return {
        success: true,
        data: {
          messages: result.messages,
          total: result.total,
          hasMore: result.hasMore,
        },
        meta: {
          took: result.took,
        },
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '搜索失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ============================================
  // 统计 API (Statistics API)
  // ============================================

  /**
   * 获取用户收藏统计
   * GET /api/messages/favorites/stats
   */
  @Get('favorites/stats')
  async getFavoriteStats(@Request() req: any) {
    try {
      const userId = req.user?.userId || req.headers['x-user-id'];

      if (!userId) {
        throw new HttpException('未授权访问', HttpStatus.UNAUTHORIZED);
      }

      // TODO: 实现统计查询
      // const stats = await this.messageService.getFavoriteStats(userId);

      return {
        success: true,
        data: {
          totalFavorites: 0,
          byType: {},
          byCategory: {},
        },
        message: '统计功能开发中',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || '获取统计失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
