import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { OpenimService } from '../openim/openim.service';
import * as bcrypt from 'bcrypt';

/**
 * Auth Service - 用户认证服务
 * Auth Service - User Authentication Service
 */
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private openimService: OpenimService,
    ) { }

    /**
     * 用户注册
     * User Registration
     */
    async register(phone: string, password: string, nickname?: string) {
        // 检查手机号是否已注册 (Check if phone exists)
        const existing = await this.prisma.user.findUnique({ where: { phone } });
        if (existing) {
            throw new UnauthorizedException('Phone number already registered');
        }

        // 加密密码 (Hash password)
        const hashedPassword = await bcrypt.hash(password, 10);

        // 创建用户 (Create user)
        const user = await this.prisma.user.create({
            data: {
                phone,
                password: hashedPassword,
                nickname: nickname || `User-${phone.slice(-4)}`,
            },
        });

        // 导入用户到 OpenIM (Import to OpenIM)
        await this.openimService.importUser(
            user.id,
            user.nickname || `User-${user.id.slice(0, 8)}`,
            user.avatar || undefined
        );

        // 更新 openimUserId
        await this.prisma.user.update({
            where: { id: user.id },
            data: { openimUserId: user.id },
        });

        // 生成 JWT Token
        const token = this.generateToken(user.id);

        // 获取 OpenIM Token
        const openimToken = await this.openimService.getUserToken(user.id);

        return {
            token,
            openimToken,
            user: {
                id: user.id,
                phone: user.phone,
                nickname: user.nickname,
                avatar: user.avatar,
            },
        };
    }

    /**
     * 用户登录
     * User Login
     */
    async login(phone: string, password: string) {
        // 查找用户 (Find user)
        const user = await this.prisma.user.findUnique({ where: { phone } });
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // 验证密码 (Verify password)
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // 生成 JWT Token
        const token = this.generateToken(user.id);

        // 获取 OpenIM Token
        const openimToken = await this.openimService.getUserToken(user.id);

        return {
            token,
            openimToken,
            user: {
                id: user.id,
                phone: user.phone,
                nickname: user.nickname,
                avatar: user.avatar,
                vipLevel: user.vipLevel,
                spiritLevel: user.spiritLevel,
            },
        };
    }

    /**
     * 生成 JWT Token
     * Generate JWT Token
     */
    private generateToken(userId: string): string {
        return this.jwtService.sign({ sub: userId });
    }

    /**
     * 验证 Token 并返回用户
     * Validate token and return user
     */
    async validateUser(userId: string) {
        return this.prisma.user.findUnique({ where: { id: userId } });
    }
}
