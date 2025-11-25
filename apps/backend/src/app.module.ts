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
    PrismaModule,
    AuthModule,
    OpenimModule,
    MinioModule,
    RadarModule,
    GiftModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
