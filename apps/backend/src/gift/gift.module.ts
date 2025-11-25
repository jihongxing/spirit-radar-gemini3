import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { GiftService } from './gift.service';
import { GiftController } from './gift.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonFactoryModule } from '../common/modules/common-factory.module';

/**
 * Gift Module - 礼物系统模块
 * Gift Module - Gift system module
 */
@Module({
  imports: [
    PrismaModule,
    CommonFactoryModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [GiftController],
  providers: [GiftService],
  exports: [GiftService],
})
export class GiftModule {}
