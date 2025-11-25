import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { CreateCommentDto, CommentQueryDto } from './dto';

/**
 * Comment Controller - 评论控制器
 * Comment Controller - Comment endpoints
 */
@Controller('comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  /**
   * 创建评论或回复
   * Create comment or reply
   *
   * POST /comments
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createComment(@Request() req: any, @Body() dto: CreateCommentDto) {
    const userId = req.user.id;
    return await this.commentService.createComment(userId, dto);
  }

  /**
   * 获取动态的评论列表（顶级评论）
   * Get post comments list (top-level comments)
   *
   * GET /comments/post/:postId
   */
  @Get('post/:postId')
  async getPostComments(
    @Param('postId') postId: string,
    @Query() query: CommentQueryDto,
  ) {
    return await this.commentService.getPostComments(postId, query);
  }

  /**
   * 获取评论的回复列表
   * Get comment replies list
   *
   * GET /comments/:commentId/replies
   */
  @Get(':commentId/replies')
  async getCommentReplies(
    @Param('commentId') commentId: string,
    @Query() query: CommentQueryDto,
  ) {
    return await this.commentService.getCommentReplies(commentId, query);
  }

  /**
   * 获取评论详情
   * Get comment detail
   *
   * GET /comments/:id
   */
  @Get(':id')
  async getCommentById(@Param('id') commentId: string) {
    return await this.commentService.getCommentById(commentId);
  }

  /**
   * 删除评论
   * Delete comment
   *
   * DELETE /comments/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteComment(@Request() req: any, @Param('id') commentId: string) {
    const userId = req.user.id;
    return await this.commentService.deleteComment(commentId, userId);
  }
}
