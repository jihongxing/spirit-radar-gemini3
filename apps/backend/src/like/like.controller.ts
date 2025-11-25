import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Param,
  Query,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LikeService } from './like.service';
import { CreateLikeDto, CheckLikesDto } from './dto';

/**
 * Like Controller - 点赞控制器
 * Like Controller - Like endpoints
 */
@Controller('likes')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  /**
   * 点赞
   * Like
   *
   * POST /likes
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async like(@Request() req: any, @Body() dto: CreateLikeDto) {
    const userId = req.user.id;
    return await this.likeService.like(userId, dto);
  }

  /**
   * 取消点赞
   * Unlike
   *
   * DELETE /likes/:targetType/:targetId
   */
  @Delete(':targetType/:targetId')
  @HttpCode(HttpStatus.OK)
  async unlike(
    @Request() req: any,
    @Param('targetType') targetType: string,
    @Param('targetId') targetId: string,
  ) {
    const userId = req.user.id;
    return await this.likeService.unlike(userId, targetType, targetId);
  }

  /**
   * 检查是否已点赞
   * Check if liked
   *
   * GET /likes/check/:targetType/:targetId
   */
  @Get('check/:targetType/:targetId')
  async checkLike(
    @Request() req: any,
    @Param('targetType') targetType: string,
    @Param('targetId') targetId: string,
  ) {
    const userId = req.user?.id || 'anonymous';
    const isLiked = await this.likeService.checkLike(
      userId,
      targetType,
      targetId,
    );
    return { isLiked };
  }

  /**
   * 批量检查点赞状态
   * Check likes status in batch
   *
   * POST /likes/check
   */
  @Post('check')
  async checkLikes(@Request() req: any, @Body() dto: CheckLikesDto) {
    const userId = req.user?.id || 'anonymous';
    return await this.likeService.checkLikes(userId, dto);
  }

  /**
   * 获取点赞列表
   * Get like list
   *
   * GET /likes/:targetType/:targetId
   */
  @Get(':targetType/:targetId')
  async getLikes(
    @Param('targetType') targetType: string,
    @Param('targetId') targetId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return await this.likeService.getLikes(targetType, targetId, page, limit);
  }
}
