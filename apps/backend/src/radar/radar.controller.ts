import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Request,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { RadarService } from './radar.service';
import {
  UpdateLocationDto,
  NearbyQueryDto,
  SendSignalDto,
  SendGiftDto,
} from './dto';
import { NearbyUser } from './interfaces/nearby-user.interface';

/**
 * Radar 控制器 - 精神雷达 API 端点
 * Radar Controller - Spirit Radar API Endpoints
 */
@Controller('api/radar')
// @UseGuards(JwtAuthGuard) // TODO: 启用JWT认证守卫 (Enable JWT auth guard)
export class RadarController {
  private readonly logger = new Logger(RadarController.name);

  constructor(private readonly radarService: RadarService) {}

  /**
   * 上报位置
   * POST /api/radar/location
   *
   * 用户上报当前位置，写入 Redis Geo 和数据库
   * 
   * 开发环境下不更新位置，只使用种子数据中的位置
   * In development, location updates are skipped to preserve seed data
   */
  @Post('location')
  @HttpCode(HttpStatus.OK)
  async updateLocation(
    @Request() req: any,
    @Body() dto: UpdateLocationDto,
  ): Promise<{ success: boolean; message: string }> {
    try {
      // 开发环境下跳过位置更新 (Skip location update in development)
      if (process.env.NODE_ENV !== 'production') {
        this.logger.debug(
          `[DEV] Location update skipped (using seed data): (${dto.lat}, ${dto.lng})`,
        );
        return {
          success: true,
          message: '开发环境下使用种子数据位置 (Using seed data location in dev)',
        };
      }

      // TODO: 从 JWT token 获取真实用户 ID
      // For now, use hardcoded user ID for testing
      const userId = req.user?.id || 'test-user-001';

      await this.radarService.updateLocation(userId, dto);

      this.logger.log(
        `Location updated for user ${userId}: (${dto.lat}, ${dto.lng})`,
      );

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
      // 调试日志 (Debug logging)
      this.logger.debug(`Query params: ${JSON.stringify(query)}`);
      this.logger.debug(`Request user: ${JSON.stringify(req.user)}`);

      // TODO: 从 JWT token 获取真实用户 ID
      const userId = req.user?.id || 'test-user-001';

      this.logger.debug(`Using userId: ${userId}`);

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
      // 返回更详细的错误信息而不是抛出异常
      return {
        success: false,
        count: 0,
        users: [],
      };
    }
  }

  /**
   * 健康检查
   * GET /api/radar/health
   *
   * 检查 Radar 服务和 Redis 连接状态
   */
  @Get('health')
  async healthCheck(): Promise<any> {
    try {
      // 获取数据库中有位置数据的用户数
      const usersWithLocation = await this.radarService.getUsersWithLocationStats();

      return {
        status: 'ok',
        redis: 'connected',
        timestamp: new Date().toISOString(),
        ...usersWithLocation,
      };
    } catch (error) {
      this.logger.error('Health check failed:', error);
      return {
        status: 'error',
        redis: 'disconnected',
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * 获取用户雷达等级
   * GET /api/radar/user-tier
   *
   * 返回用户的会员等级和允许的最大搜索范围
   * Returns user's membership tier and allowed max search radius
   */
  @Get('user-tier')
  async getUserTier(
    @Request() req: any,
  ): Promise<{
    success: boolean;
    tier: 'free' | 'member' | 'vip';
    maxRadius: number;
    availableRadii: number[];
  }> {
    try {
      // TODO: 从 JWT token 获取真实用户 ID
      const userId = req.user?.id || 'test-user-001';

      // 获取用户等级信息
      const tierInfo = await this.radarService.getUserTier(userId);

      return {
        success: true,
        ...tierInfo,
      };
    } catch (error) {
      this.logger.error('Failed to get user tier:', error);
      return {
        success: false,
        tier: 'free',
        maxRadius: 10,
        availableRadii: [3, 5, 10],
      };
    }
  }

  /**
   * 调试端点 - 查看北京附近的用户
   * Debug endpoint - Show users near Beijing
   * GET /api/radar/debug/beijing
   */
  @Get('debug/beijing')
  async debugBeijing(): Promise<any> {
    try {
      this.logger.log('[DEBUG] Querying users near Beijing');

      // 北京中心坐标
      const lat = 39.9042;
      const lng = 116.4074;
      const radius = 20;

      // 直接从数据库查询所有有位置的用户
      const allUsers = await this.radarService.getAllUsersWithLocation();

      // 计算距离
      const usersWithDistance = allUsers.map((user) => ({
        id: user.id,
        nickname: user.nickname,
        lastLat: user.lastLat,
        lastLng: user.lastLng,
        distance: this.calculateDistance(
          lat,
          lng,
          user.lastLat,
          user.lastLng,
        ),
      }));

      // 过滤 20 km 范围内的用户
      const nearbyUsers = usersWithDistance
        .filter((u) => u.distance <= radius)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 20);

      return {
        totalUsers: allUsers.length,
        nearbyCount: nearbyUsers.length,
        queryLocation: { lat, lng, radius },
        nearbyUsers,
        sampleUsers: usersWithDistance.slice(0, 10),
      };
    } catch (error) {
      this.logger.error('[DEBUG] Error:', error);
      return {
        error: (error as Error).message,
      };
    }
  }

  /**
   * 发送信号
   * POST /api/radar/signal
   *
   * 用户向附近的用户发送信号
   */
  @Post('signal')
  @HttpCode(HttpStatus.OK)
  async sendSignal(
    @Request() req: any,
    @Body() dto: SendSignalDto,
  ): Promise<{ success: boolean; signalId: string; message: string }> {
    try {
      const userId = req.user?.id || 'test-user-001';
      const result = await this.radarService.sendSignal(
        userId,
        dto.recipientId,
        dto.signalType,
        dto.message,
        dto.lat,
        dto.lng,
      );
      return result;
    } catch (error) {
      this.logger.error('[Signal] Error:', error);
      return {
        success: false,
        signalId: '',
        message: '发送信号失败',
      };
    }
  }

  /**
   * 发送礼物
   * POST /api/radar/gift
   *
   * 用户向附近的用户发送礼物（使用已定义的礼物系统）
   */
  @Post('gift')
  @HttpCode(HttpStatus.OK)
  async sendGift(
    @Request() req: any,
    @Body() dto: SendGiftDto,
  ): Promise<{ success: boolean; giftId: string; message: string }> {
    try {
      const userId = req.user?.id || 'test-user-001';
      const result = await this.radarService.sendGift(
        userId,
        dto.recipientId,
        dto.giftId,
        dto.quantity,
        dto.message,
        dto.lat,
        dto.lng,
      );
      return result;
    } catch (error) {
      this.logger.error('[Gift] Error:', error);
      return {
        success: false,
        giftId: '',
        message: '发送礼物失败',
      };
    }
  }

  /**
   * 获取接收到的信号
   * GET /api/radar/signals
   *
   * 获取用户接收到的所有信号
   */
  @Get('signals')
  async getReceivedSignals(
    @Request() req: any,
    @Query('limit') limit?: string,
  ): Promise<any[]> {
    try {
      const userId = req.user?.id || 'test-user-001';
      const limitNum = limit ? parseInt(limit, 10) : 20;
      const signals = await this.radarService.getReceivedSignals(userId, limitNum);
      return signals;
    } catch (error) {
      this.logger.error('[Signal] Error getting signals:', error);
      return [];
    }
  }

  /**
   * 计算两点距离（辅助方法）
   */
  private calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
