import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 评论查询 DTO
 * Comment query DTO
 */
export class CommentQueryDto {
  /**
   * 动态ID（查询动态的评论时必填）
   * Post ID (required when querying post comments)
   */
  @IsOptional()
  @IsString()
  postId?: string;

  /**
   * 评论ID（查询评论的回复时必填）
   * Comment ID (required when querying comment replies)
   */
  @IsOptional()
  @IsString()
  commentId?: string;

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
  @Max(100)
  limit?: number = 20;
}
