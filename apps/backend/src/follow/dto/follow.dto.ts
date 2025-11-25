import { IsString, IsNotEmpty } from 'class-validator';

/**
 * 关注用户 DTO
 * Follow user DTO
 */
export class FollowDto {
  /**
   * 要关注的用户ID
   * User ID to follow
   */
  @IsString()
  @IsNotEmpty({ message: '用户ID不能为空 (User ID cannot be empty)' })
  userId: string;
}
