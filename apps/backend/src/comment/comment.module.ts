import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonFactoryModule } from '../common/modules/common-factory.module';

/**
 * Comment Module - 评论模块
 * Comment Module
 */
@Module({
  imports: [PrismaModule, CommonFactoryModule],
  controllers: [CommentController],
  providers: [CommentService],
  exports: [CommentService],
})
export class CommentModule {}
