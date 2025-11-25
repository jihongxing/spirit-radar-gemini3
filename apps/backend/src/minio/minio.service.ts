import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

/**
 * MinIO Service - MinIO 对象存储服务
 * MinIO Service - Object Storage Service
 * 
 * 功能 (Functions):
 * 1. 生成预签名上传 URL (Generate Presigned Upload URL)
 * 2. 生成预签名下载 URL (Generate Presigned Download URL)
 */
@Injectable()
export class MinioService {
    private readonly logger = new Logger(MinioService.name);
    private readonly minioClient: Minio.Client;
    private readonly bucketName: string;

    constructor(private configService: ConfigService) {
        const endpoint = this.configService.get<string>('MINIO_ENDPOINT') || 'localhost';
        const port = this.configService.get<number>('MINIO_PORT') || 9000;
        const useSSLString = this.configService.get<string>('MINIO_USE_SSL');
        const useSSL = useSSLString === 'true'; // 字符串转布尔值 (String to boolean)
        const accessKey = this.configService.get<string>('MINIO_ACCESS_KEY') || 'root';
        const secretKey = this.configService.get<string>('MINIO_SECRET_KEY') || 'Password123!';
        this.bucketName = this.configService.get<string>('MINIO_BUCKET_NAME') || 'spirit-radar';

        this.minioClient = new Minio.Client({
            endPoint: endpoint,
            port,
            useSSL,
            accessKey,
            secretKey,
        });

        this.ensureBucketExists();
    }

    /**
     * 确保 Bucket 存在
     * Ensure bucket exists
     */
    private async ensureBucketExists() {
        try {
            const exists = await this.minioClient.bucketExists(this.bucketName);
            if (!exists) {
                await this.minioClient.makeBucket(this.bucketName, 'us-east-1');
                this.logger.log(`Created bucket: ${this.bucketName}`);
            }
        } catch (error) {
            this.logger.error(`Error checking/creating bucket:`, error.message);
        }
    }

    /**
     * 生成预签名上传 URL
     * Generate presigned URL for uploading
     */
    async getPresignedUploadUrl(
        objectName: string,
        expiresIn: number = 300, // 5 minutes
    ): Promise<string> {
        try {
            const url = await this.minioClient.presignedPutObject(
                this.bucketName,
                objectName,
                expiresIn,
            );
            return url;
        } catch (error) {
            this.logger.error(`Error generating upload URL:`, error.message);
            throw error;
        }
    }

    /**
     * 生成预签名下载 URL (用于权限控制)
     * Generate presigned URL for downloading (for access control)
     */
    async getPresignedDownloadUrl(
        objectName: string,
        expiresIn: number = 300, // 5 minutes
    ): Promise<string> {
        try {
            const url = await this.minioClient.presignedGetObject(
                this.bucketName,
                objectName,
                expiresIn,
            );
            return url;
        } catch (error) {
            this.logger.error(`Error generating download URL:`, error.message);
            throw error;
        }
    }
}
