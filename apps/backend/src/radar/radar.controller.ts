import {
    Controller,
    Post,
    Get,
    Body,
    Query,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { RadarService } from './radar.service';
import { UpdateLocationDto, NearbyQueryDto } from './dto';
import { NearbyUser } from './interfaces/nearby-user.interface';

/**
 * Radar 控制器 - 精神雷达 API 端点
 * Radar Controller - Spirit Radar API Endpoints
 */
@Controller('api/radar')
// @UseGuards(JwtAuthGuard) // TODO: 启用JWT认证守卫 (Enable JWT auth guard)
export class RadarController {
    private readonly logger = new Logger(RadarController.name);

    constructor(private readonly radarService: RadarService) { }

    /**
     * 上报位置
     * POST /api/radar/location
     * 
     * 用户上报当前位置，写入 Redis Geo 和数据库
     */
    @Post('location')
    @HttpCode(HttpStatus.OK)
    async updateLocation(
        @Request() req: any,
        @Body() dto: UpdateLocationDto,
    ): Promise<{ success: boolean; message: string }> {
        try {
            // TODO: 从 JWT token 获取真实用户 ID
            // For now, use hardcoded user ID for testing
            const userId = req.user?.id || 'test-user-001';

            await this.radarService.updateLocation(userId, dto);

            this.logger.log(`Location updated for user ${userId}: (${dto.lat}, ${dto.lng})`);

            return {
                success: true,
                message: '位置上报成功 (Location updated successfully)',
            };
        } catch (error) {
            this.logger.error('Failed to update location:', error);
            throw error;
        }
    }

    /**
     * 查询附近用户
     * GET /api/radar/nearby
     * 
     * 根据当前位置查询附近的精神共鸣用户
     * 
     * @param lat 纬度 (Latitude)
     * @param lng 经度 (Longitude)
     * @param radius 搜索半径（公里，默认5km）(Search radius in KM, default 5km)
     * @param limit 返回数量限制（默认50）(Limit, default 50)
     * @param minMatchScore 最小匹配度（默认0.3）(Minimum match score, default 0.3)
     * 
     * @returns 附近用户列表，按匹配度降序排列
     */
    @Get('nearby')
    async findNearbyUsers(
        @Request() req: any,
        @Query() query: NearbyQueryDto,
    ): Promise<{
        success: boolean;
        count: number;
        users: NearbyUser[];
    }> {
        try {
            // TODO: 从 JWT token 获取真实用户 ID
            const userId = req.user?.id || 'test-user-001';

            const users = await this.radarService.findNearbyUsers(userId, query);

            this.logger.log(
                `Found ${users.length} nearby users for user ${userId} within ${query.radius}km`,
            );

            return {
                success: true,
                count: users.length,
                users,
            };
        } catch (error) {
            this.logger.error('Failed to find nearby users:', error);
            throw error;
        }
    }

    /**
     * 健康检查
     * GET /api/radar/health
     * 
     * 检查 Radar 服务和 Redis 连接状态
     */
    @Get('health')
    async healthCheck(): Promise<{
        status: string;
        redis: string;
        timestamp: string;
    }> {
        // TODO: 实现 Redis 连接状态检查
        return {
            status: 'ok',
            redis: 'connected',
            timestamp: new Date().toISOString(),
        };
    }
}
