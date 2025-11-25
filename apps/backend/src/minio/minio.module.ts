import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MinioService } from './minio.service';

/**
 * MinIO Module
 */
@Module({
    imports: [ConfigModule],
    providers: [MinioService],
    exports: [MinioService],
})
export class MinioModule { }
