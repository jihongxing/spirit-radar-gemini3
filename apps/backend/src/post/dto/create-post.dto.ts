import {
  IsString,
  IsOptional,
  IsArray,
  IsEnum,
  MaxLength,
} from 'class-validator';

/**
 * 动态可见性枚举
 * Post visibility enum
 */
export enum PostVisibility {
  PUBLIC = 'public', // 公开 (Public)
  FOLLOWERS = 'followers', // 仅关注者 (Followers only)
  MUTUAL = 'mutual', // 互相关注 (Mutual followers)
  PRIVATE = 'private', // 私密 (Private)
}

/**
 * 媒体类型枚举
 * Media type enum
 */
export enum MediaType {
  IMAGE = 'image', // 图片 (Image)
  VIDEO = 'video', // 视频 (Video)
}

/**
 * 创建动态 DTO
 * Create post DTO
 */
export class CreatePostDto {
  /**
   * 文字内容（可选）
   * Text content (optional)
   */
  @IsOptional()
  @IsString()
  @MaxLength(5000, {
    message: '内容不能超过5000字符 (Content cannot exceed 5000 characters)',
  })
  content?: string;

  /**
   * 媒体 URLs（图片/视频）
   * Media URLs (images/videos)
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];

  /**
   * 媒体类型
   * Media type
   */
  @IsOptional()
  @IsEnum(MediaType, {
    message:
      '媒体类型必须是 image 或 video (Media type must be image or video)',
  })
  mediaType?: MediaType;

  /**
   * 可见性
   * Visibility
   */
  @IsOptional()
  @IsEnum(PostVisibility, {
    message:
      '可见性必须是 public/followers/mutual/private (Visibility must be public/followers/mutual/private)',
  })
  visibility?: PostVisibility;
}
