import { Module } from '@nestjs/common';
import { FollowController } from './follow.controller';
import { FollowService } from './follow.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonFactoryModule } from '../common/modules/common-factory.module';

/**
 * Follow Module - 关注模块
 * Follow Module
 */
@Module({
  imports: [PrismaModule, CommonFactoryModule],
  controllers: [FollowController],
  providers: [FollowService],
  exports: [FollowService],
})
export class FollowModule {}
