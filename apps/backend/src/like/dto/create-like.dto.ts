import { IsString, IsEnum, IsNotEmpty } from 'class-validator';

/**
 * 点赞目标类型枚举
 * Like target type enum
 */
export enum LikeTargetType {
  POST = 'post', // 动态 (Post)
  COMMENT = 'comment', // 评论 (Comment)
}

/**
 * 创建点赞 DTO
 * Create like DTO
 */
export class CreateLikeDto {
  /**
   * 目标类型
   * Target type
   */
  @IsEnum(LikeTargetType, {
    message:
      '目标类型必须是 post 或 comment (Target type must be post or comment)',
  })
  targetType: LikeTargetType;

  /**
   * 目标ID
   * Target ID
   */
  @IsString()
  @IsNotEmpty({ message: '目标ID不能为空 (Target ID cannot be empty)' })
  targetId: string;
}
