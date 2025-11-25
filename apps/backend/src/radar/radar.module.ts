import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RadarController } from './radar.controller';
import { RadarService } from './radar.service';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Radar 模块
 * Radar Module
 * 
 * 精神雷达核心功能模块，提供：
 * - 用户位置上报
 * - 附近用户查询
 * - 精神匹配算法
 */
@Module({
    imports: [
        ConfigModule, // 配置服务 (Configuration service)
        PrismaModule, // 数据库服务 (Database service)
    ],
    controllers: [RadarController],
    providers: [RadarService],
    exports: [RadarService], // 导出服务供其他模块使用 (Export service for other modules)
})
export class RadarModule { }
