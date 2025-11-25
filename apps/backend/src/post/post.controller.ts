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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto, PostQueryDto } from './dto';

/**
 * Post Controller - 动态控制器
 * Post Controller - Social post endpoints
 */
@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  /**
   * 创建动态
   * Create post
   *
   * POST /posts
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPost(@Request() req: any, @Body() dto: CreatePostDto) {
    const userId = req.user.id;
    return await this.postService.createPost(userId, dto);
  }

  /**
   * 获取动态列表
   * Get posts list
   *
   * GET /posts/feed?type=feed&page=1&limit=20
   */
  @Get('feed')
  async getPosts(@Request() req: any, @Query() query: PostQueryDto) {
    const userId = req.user?.id || 'anonymous';
    return await this.postService.getPosts(userId, query);
  }

  /**
   * 获取用户动态列表
   * Get user posts
   *
   * GET /posts/user/:userId
   */
  @Get('user/:userId')
  async getUserPosts(
    @Request() req: any,
    @Param('userId') targetUserId: string,
    @Query() query: PostQueryDto,
  ) {
    const userId = req.user?.id || 'anonymous';
    return await this.postService.getPosts(userId, {
      ...query,
      type: 'user' as any,
      userId: targetUserId,
    });
  }

  /**
   * 获取动态详情
   * Get post detail
   *
   * GET /posts/:id
   */
  @Get(':id')
  async getPostById(@Request() req: any, @Param('id') postId: string) {
    const userId = req.user?.id || 'anonymous';
    return await this.postService.getPostById(postId, userId);
  }

  /**
   * 删除动态
   * Delete post
   *
   * DELETE /posts/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deletePost(@Request() req: any, @Param('id') postId: string) {
    const userId = req.user.id;
    return await this.postService.deletePost(postId, userId);
  }
}
