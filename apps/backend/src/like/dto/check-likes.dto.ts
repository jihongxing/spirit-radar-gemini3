import { IsString, IsEnum, IsArray } from 'class-validator';
import { LikeTargetType } from './create-like.dto';

/**
 * 批量检查点赞状态 DTO
 * Check likes status DTO
 */
export class CheckLikesDto {
  /**
   * 目标类型
   * Target type
   */
  @IsEnum(LikeTargetType)
  targetType: LikeTargetType;

  /**
   * 目标ID列表
   * Target ID list
   */
  @IsArray()
  @IsString({ each: true })
  targetIds: string[];
}
