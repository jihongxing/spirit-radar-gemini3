import {
    Controller,
    Get,
    Post,
    Body,
    Query,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GiftService } from './gift.service';
import { SendGiftDto, GiftHistoryQueryDto } from './dto';

/**
 * Gift Controller - 礼物系统API端点
 * Gift Controller - Gift system API endpoints
 */
@ApiTags('礼物系统 (Gift System)')
@Controller('api/gifts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GiftController {
    constructor(private readonly giftService: GiftService) { }

    /**
     * 获取礼物列表
     * Get gift list
     */
    @Get()
    @ApiOperation({ summary: '获取礼物列表 (Get gift list)' })
    @ApiResponse({ status: 200, description: '成功返回礼物列表 (Successfully returned gift list)' })
    async getGiftList() {
        const gifts = await this.giftService.getGiftList();
        return {
            success: true,
            data: gifts,
        };
    }

    /**
     * 发送礼物
     * Send gift
     */
    @Post('send')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: '发送礼物 (Send gift)' })
    @ApiResponse({ status: 200, description: '礼物发送成功 (Gift sent successfully)' })
    @ApiResponse({ status: 400, description: '余额不足或参数错误 (Insufficient balance or invalid params)' })
    @ApiResponse({ status: 404, description: '礼物或接收者不存在 (Gift or receiver not found)' })
    async sendGift(@Request() req, @Body() dto: SendGiftDto) {
        const userId = req.user.userId;
        const result = await this.giftService.sendGift(userId, dto);

        return {
            success: true,
            message: '礼物发送成功 (Gift sent successfully)',
            data: result,
        };
    }

    /**
     * 获取礼物记录
     * Get gift history
     */
    @Get('history')
    @ApiOperation({ summary: '获取礼物记录 (Get gift history)' })
    @ApiResponse({ status: 200, description: '成功返回礼物记录 (Successfully returned gift history)' })
    async getGiftHistory(@Request() req, @Query() dto: GiftHistoryQueryDto) {
        const userId = req.user.userId;
        const result = await this.giftService.getGiftHistory(userId, dto);

        return {
            success: true,
            data: result,
        };
    }

    /**
     * 查询用户余额
     * Get user balance
     */
    @Get('balance')
    @ApiOperation({ summary: '查询金币余额 (Get coin balance)' })
    @ApiResponse({ status: 200, description: '成功返回余额 (Successfully returned balance)' })
    async getUserBalance(@Request() req) {
        const userId = req.user.userId;
        const result = await this.giftService.getUserBalance(userId);

        return {
            success: true,
            data: result,
        };
    }
}
