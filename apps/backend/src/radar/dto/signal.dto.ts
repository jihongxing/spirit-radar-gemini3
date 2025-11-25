import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  Max,
} from 'class-validator';

/**
 * 信号类型枚举
 * Signal Type Enum
 */
export enum SignalType {
  SOS = 'sos', // 求救信号 (SOS signal)
  HELLO = 'hello', // 打招呼 (Say hello)
  INTERESTED = 'interested', // 感兴趣 (Interested)
  GIFT = 'gift', // 送礼物 (Send gift)
}

/**
 * 发送信号 DTO
 * Send Signal DTO
 *
 * 用户向附近的用户发送信号
 * User sends signal to nearby users
 */
export class SendSignalDto {
  /**
   * 接收者用户 ID
   * Recipient user ID
   */
  @IsString()
  recipientId: string;

  /**
   * 信号类型
   * Signal type
   */
  @IsEnum(SignalType)
  signalType: SignalType;

  /**
   * 信号内容（可选）
   * Signal content (optional)
   */
  @IsOptional()
  @IsString()
  message?: string;

  /**
   * 发送者位置纬度
   * Sender latitude
   */
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  /**
   * 发送者位置经度
   * Sender longitude
   */
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;
}

/**
 * 物资类型枚举
 * Resource Type Enum
 */
export enum ResourceType {
  FOOD = 'food', // 食物 (Food)
  WATER = 'water', // 水 (Water)
  MEDICINE = 'medicine', // 药物 (Medicine)
  TOOLS = 'tools', // 工具 (Tools)
  CLOTHING = 'clothing', // 衣服 (Clothing)
  OTHER = 'other', // 其他 (Other)
}

/**
 * 传送物资 DTO
 * Send Resource DTO
 *
 * 用户向附近的用户传送物资
 * User sends resource to nearby users
 */
export class SendResourceDto {
  /**
   * 接收者用户 ID
   * Recipient user ID
   */
  @IsString()
  recipientId: string;

  /**
   * 物资类型
   * Resource type
   */
  @IsEnum(ResourceType)
  resourceType: ResourceType;

  /**
   * 物资数量
   * Resource quantity
   */
  @IsNumber()
  @Min(1)
  quantity: number;

  /**
   * 物资描述
   * Resource description
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * 发送者位置纬度
   * Sender latitude
   */
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  /**
   * 发送者位置经度
   * Sender longitude
   */
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;
}
