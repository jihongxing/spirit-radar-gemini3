import { IsString, IsOptional, IsInt, Min, Max, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 动态查询类型枚举
 * Post query type enum
 */
export enum PostQueryType {
  FEED = 'feed', // 推荐动态流 (Recommended feed)
  FOLLOWING = 'following', // 关注的人的动态 (Following feed)
  NEARBY = 'nearby', // 附近的动态 (Nearby feed)
  USER = 'user', // 指定用户的动态 (User's posts)
}

/**
 * 动态查询 DTO
 * Post query DTO
 */
export class PostQueryDto {
  /**
   * 查询类型
   * Query type
   */
  @IsOptional()
  @IsEnum(PostQueryType)
  type?: PostQueryType = PostQueryType.FEED;

  /**
   * 页码（从1开始）
   * Page number (starting from 1)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  /**
   * 每页数量
   * Items per page
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 20;

  /**
   * 用户ID（当 type=user 时必填）
   * User ID (required when type=user)
   */
  @IsOptional()
  @IsString()
  userId?: string;
}
