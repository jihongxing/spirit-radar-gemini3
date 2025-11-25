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
import { FollowService } from './follow.service';
import { FollowDto, FollowQueryDto } from './dto';

/**
 * Follow Controller - 关注控制器
 * Follow Controller - Follow endpoints
 */
@Controller('follow')
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  /**
   * 关注用户
   * Follow user
   *
   * POST /follow
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async follow(@Request() req: any, @Body() dto: FollowDto) {
    const userId = req.user.id;
    return await this.followService.follow(userId, dto);
  }

  /**
   * 取消关注
   * Unfollow user
   *
   * DELETE /follow/:userId
   */
  @Delete(':userId')
  @HttpCode(HttpStatus.OK)
  async unfollow(@Request() req: any, @Param('userId') followingId: string) {
    const userId = req.user.id;
    return await this.followService.unfollow(userId, followingId);
  }

  /**
   * 获取我的关注列表
   * Get my following list
   *
   * GET /follow/following
   */
  @Get('following')
  async getMyFollowing(@Request() req: any, @Query() query: FollowQueryDto) {
    const userId = req.user.id;
    return await this.followService.getFollowing(userId, query);
  }

  /**
   * 获取我的粉丝列表
   * Get my followers list
   *
   * GET /follow/followers
   */
  @Get('followers')
  async getMyFollowers(@Request() req: any, @Query() query: FollowQueryDto) {
    const userId = req.user.id;
    return await this.followService.getFollowers(userId, query);
  }

  /**
   * 获取互相关注列表
   * Get mutual following list
   *
   * GET /follow/mutual
   */
  @Get('mutual')
  async getMyMutualFollowing(
    @Request() req: any,
    @Query() query: FollowQueryDto,
  ) {
    const userId = req.user.id;
    return await this.followService.getMutualFollowing(userId, query);
  }

  /**
   * 获取指定用户的关注列表
   * Get user's following list
   *
   * GET /follow/following/:userId
   */
  @Get('following/:userId')
  async getUserFollowing(
    @Param('userId') userId: string,
    @Query() query: FollowQueryDto,
  ) {
    return await this.followService.getFollowing(userId, query);
  }

  /**
   * 获取指定用户的粉丝列表
   * Get user's followers list
   *
   * GET /follow/followers/:userId
   */
  @Get('followers/:userId')
  async getUserFollowers(
    @Param('userId') userId: string,
    @Query() query: FollowQueryDto,
  ) {
    return await this.followService.getFollowers(userId, query);
  }

  /**
   * 检查是否关注某用户
   * Check if following a user
   *
   * GET /follow/check/:userId
   */
  @Get('check/:userId')
  async checkFollow(@Request() req: any, @Param('userId') followingId: string) {
    const userId = req.user?.id || 'anonymous';
    const isFollowing = await this.followService.checkFollow(
      userId,
      followingId,
    );
    return { isFollowing };
  }

  /**
   * 检查是否互相关注
   * Check if mutual following
   *
   * GET /follow/check-mutual/:userId
   */
  @Get('check-mutual/:userId')
  async checkMutualFollow(
    @Request() req: any,
    @Param('userId') targetUserId: string,
  ) {
    const userId = req.user?.id || 'anonymous';
    const isMutual = await this.followService.checkMutualFollow(
      userId,
      targetUserId,
    );
    return { isMutual };
  }
}
