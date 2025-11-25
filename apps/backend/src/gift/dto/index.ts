import { IsString, IsInt, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 发送礼物 DTO
 * Send Gift DTO
 */
export class SendGiftDto {
    @ApiProperty({ description: '礼物ID (Gift ID)' })
    @IsString()
    giftId: string;

    @ApiProperty({ description: '接收者ID (Receiver ID)' })
    @IsString()
    receiverId: string;

    @ApiProperty({ description: '数量 (Quantity)', example: 1, required: false })
    @IsInt()
    @Min(1)
    @IsOptional()
    quantity?: number;

    @ApiProperty({ description: '附加消息 (Message)', required: false })
    @IsString()
    @IsOptional()
    message?: string;
}

/**
 * 查询礼物记录 DTO
 * Query Gift History DTO
 */
export class GiftHistoryQueryDto {
    @ApiProperty({ description: '查询类型：sent/received/all', required: false })
    @IsString()
    @IsOptional()
    type?: 'sent' | 'received' | 'all';

    @ApiProperty({ description: '分页大小 (Page size)', example: 20, required: false })
    @IsInt()
    @Min(1)
    @IsOptional()
    limit?: number;

    @ApiProperty({ description: '偏移量 (Offset)', example: 0, required: false })
    @IsInt()
    @Min(0)
    @IsOptional()
    offset?: number;
}
