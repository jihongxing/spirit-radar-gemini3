import {
  IsString,
  IsArray,
  IsOptional,
  IsNotEmpty,
  IsBoolean,
} from 'class-validator';

/**
 * 收藏消息DTO
 * Favorite Message DTO
 */
export class FavoriteMessageDto {
  @IsString()
  @IsNotEmpty()
  messageId: string;

  @IsString()
  @IsNotEmpty()
  messageType: string;

  @IsOptional()
  @IsString()
  messageContent?: string;

  @IsOptional()
  messageData?: any;

  @IsString()
  @IsNotEmpty()
  senderId: string;

  @IsOptional()
  @IsString()
  senderName?: string;

  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * 转发消息DTO
 * Forward Message DTO
 */
export class ForwardMessageDto {
  @IsString()
  @IsNotEmpty()
  messageId: string;

  @IsArray()
  @IsString({ each: true })
  conversationIds: string[];
}

/**
 * 撤回消息DTO
 * Recall Message DTO
 */
export class RecallMessageDto {
  @IsString()
  @IsNotEmpty()
  messageId: string;

  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

/**
 * 搜索消息DTO
 * Search Messages DTO
 */
export class SearchMessagesDto {
  @IsString()
  @IsNotEmpty()
  query: string;

  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  messageTypes?: string[];

  @IsOptional()
  startDate?: Date;

  @IsOptional()
  endDate?: Date;

  @IsOptional()
  limit?: number;

  @IsOptional()
  offset?: number;
}

/**
 * 获取收藏列表查询参数DTO
 * Get Favorites Query DTO
 */
export class GetFavoritesQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  tags?: string;

  @IsOptional()
  limit?: number;

  @IsOptional()
  offset?: number;
}
