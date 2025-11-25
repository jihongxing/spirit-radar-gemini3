import { Module } from '@nestjs/common';
import { LikeController } from './like.controller';
import { LikeService } from './like.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonFactoryModule } from '../common/modules/common-factory.module';

/**
 * Like Module - 点赞模块
 * Like Module
 */
@Module({
  imports: [PrismaModule, CommonFactoryModule],
  controllers: [LikeController],
  providers: [LikeService],
  exports: [LikeService],
})
export class LikeModule {}
