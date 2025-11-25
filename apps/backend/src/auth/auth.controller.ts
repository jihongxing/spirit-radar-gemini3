import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

/**
 * Auth Controller - 认证控制器
 * Auth Controller - Authentication Controller
 */
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    /**
     * 用户注册
     * POST /auth/register
     */
    @Post('register')
    async register(
        @Body('phone') phone: string,
        @Body('password') password: string,
        @Body('nickname') nickname?: string,
    ) {
        return this.authService.register(phone, password, nickname);
    }

    /**
     * 用户登录
     * POST /auth/login
     */
    @Post('login')
    async login(
        @Body('phone') phone: string,
        @Body('password') password: string,
    ) {
        return this.authService.login(phone, password);
    }
}
