import { Module } from '@nestjs/common';
import { PostController } from './post.controller';
import { PostService } from './post.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonFactoryModule } from '../common/modules/common-factory.module';

/**
 * Post Module - 动态模块
 * Post Module
 */
@Module({
  imports: [PrismaModule, CommonFactoryModule],
  controllers: [PostController],
  providers: [PostService],
  exports: [PostService],
})
export class PostModule {}
