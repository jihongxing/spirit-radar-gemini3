import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

/**
 * OpenIM Service - OpenIM 集成服务
 * OpenIM Service - Integration Service for OpenIM Server
 * 
 * 功能 (Functions):
 * 1. 导入用户到 OpenIM (Import User to OpenIM)
 * 2. 获取用户 Token (Get User Token)
 */
@Injectable()
export class OpenimService {
    private readonly logger = new Logger(OpenimService.name);
    private readonly openimApiUrl: string;
    private readonly adminUserId: string;
    private readonly adminSecret: string;

    constructor(
        private configService: ConfigService,
        private httpService: HttpService,
    ) {
        this.openimApiUrl = this.configService.get<string>('OPENIM_API_URL') || 'http://localhost:10001';
        this.adminUserId = this.configService.get<string>('OPENIM_ADMIN_USER_ID') || 'admin';
        this.adminSecret = this.configService.get<string>('OPENIM_ADMIN_SECRET') || 'default-secret';
    }

    /**
     * 导入用户到 OpenIM
     * Import user to OpenIM system
     */
    async importUser(userId: string, nickname: string, avatar?: string): Promise<boolean> {
        try {
            const url = `${this.openimApiUrl}/user/user_register`;
            const payload = {
                secret: this.adminSecret,
                platform: 1, // Web
                users: [
                    {
                        userID: userId,
                        nickname: nickname || `User-${userId.slice(0, 8)}`,
                        faceURL: avatar || '',
                    },
                ],
            };

            const response = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: { 'Content-Type': 'application/json' },
                }),
            );

            this.logger.log(`User ${userId} imported to OpenIM successfully`);
            return response.data.errCode === 0;
        } catch (error) {
            this.logger.error(`Failed to import user ${userId} to OpenIM:`, error.message);
            return false;
        }
    }

    /**
     * 获取用户 OpenIM Token
     * Get user token from OpenIM
     */
    async getUserToken(userId: string, platformID: number = 1): Promise<string | null> {
        try {
            const url = `${this.openimApiUrl}/auth/user_token`;
            const payload = {
                secret: this.adminSecret,
                platformID,
                userID: userId,
            };

            const response = await firstValueFrom(
                this.httpService.post(url, payload, {
                    headers: { 'Content-Type': 'application/json' },
                }),
            );

            if (response.data.errCode === 0) {
                return response.data.data.token;
            }

            this.logger.error(`Failed to get token for user ${userId}`);
            return null;
        } catch (error) {
            this.logger.error(`Error getting token for user ${userId}:`, error.message);
            return null;
        }
    }
}
