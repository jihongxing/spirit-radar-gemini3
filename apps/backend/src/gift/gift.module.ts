import { Module } from '@nestjs/common';
import { GiftService } from './gift.service';
import { GiftController } from './gift.controller';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Gift Module - 礼物系统模块
 * Gift Module - Gift system module
 */
@Module({
    imports: [PrismaModule],
    controllers: [GiftController],
    providers: [GiftService],
    exports: [GiftService],
})
export class GiftModule { }
