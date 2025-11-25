import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { OpenimModule } from './openim/openim.module';
import { MinioModule } from './minio/minio.module';
import { RadarModule } from './radar/radar.module';
import { GiftModule } from './gift/gift.module';
import { PostModule } from './post/post.module';
import { CommentModule } from './comment/comment.module';
import { LikeModule } from './like/like.module';
import { FollowModule } from './follow/follow.module';
import { CommonFactoryModule } from './common/modules/common-factory.module';
import { MessageModule } from './modules/message.module';

/**
 * App Module - 主模块
 * Main Application Module
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule, // 先加载 PrismaModule (Load PrismaModule first)
    CommonFactoryModule, // 通用工厂模块 (Common Factory Module)
    AuthModule,
    OpenimModule,
    MinioModule,
    RadarModule,
    GiftModule,
    PostModule, // 动态模块 (Post Module)
    CommentModule, // 评论模块 (Comment Module)
    LikeModule, // 点赞模块 (Like Module)
    FollowModule, // 关注模块 (Follow Module)
    MessageModule, // 消息功能模块 (Message Features Module)
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
