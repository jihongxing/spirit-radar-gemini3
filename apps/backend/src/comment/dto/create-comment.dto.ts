import { IsString, IsOptional, IsNotEmpty, MaxLength } from 'class-validator';

/**
 * 创建评论 DTO
 * Create comment DTO
 */
export class CreateCommentDto {
  /**
   * 动态ID
   * Post ID
   */
  @IsString()
  @IsNotEmpty({ message: '动态ID不能为空 (Post ID cannot be empty)' })
  postId: string;

  /**
   * 评论内容
   * Comment content
   */
  @IsString()
  @IsNotEmpty({ message: '评论内容不能为空 (Comment content cannot be empty)' })
  @MaxLength(1000, {
    message:
      '评论内容不能超过1000字符 (Comment content cannot exceed 1000 characters)',
  })
  content: string;

  /**
   * 回复的评论ID（可选，null表示顶级评论）
   * Reply to comment ID (optional, null means top-level comment)
   */
  @IsOptional()
  @IsString()
  replyToId?: string;
}
