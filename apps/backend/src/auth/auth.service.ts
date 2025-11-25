import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { OpenimService } from '../openim/openim.service';
import { LogFactory } from '../common/factories/LogFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { ValidatorFactory } from '../common/factories/ValidatorFactory';
import { EventFactory } from '../common/factories/EventFactory';
import { EventType } from '../common/interfaces/event.interface';
import * as bcrypt from 'bcrypt';

/**
 * Auth Service - 用户认证服务
 * Auth Service - User Authentication Service
 */
@Injectable()
export class AuthService {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private openimService: OpenimService,
    private readonly logFactory: LogFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly validatorFactory: ValidatorFactory,
    private readonly eventFactory: EventFactory,
  ) {
    this.logger = this.logFactory.createChild('AuthService');
  }

  /**
   * 用户注册
   * User Registration
   */
  async register(phone: string, password: string, nickname?: string) {
    const startTime = Date.now();

    // 验证手机号格式 (Validate phone format)
    this.validatorFactory.validatePhoneOrThrow(phone);

    // 验证密码强度 (Validate password strength)
    this.validatorFactory.validatePasswordOrThrow(password);

    // 验证昵称格式（如果提供）(Validate nickname format if provided)
    if (nickname) {
      this.validatorFactory.validateNicknameOrThrow(nickname);
    }

    // 检查手机号是否已注册 (Check if phone exists)
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw this.exceptionFactory.phoneAlreadyRegistered(phone);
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
      user.avatar || undefined,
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

    // 记录性能和业务日志 (Log performance and business logs)
    this.logger.performance('register', Date.now() - startTime, {
      userId: user.id,
    });
    this.logger.business('user_registered', user.id, { phone });

    // 发射用户注册事件 (Emit user registered event)
    await this.eventFactory.emit(
      EventType.USER_REGISTERED,
      {
        userId: user.id,
        phone: user.phone,
        nickname: user.nickname,
        registeredAt: new Date(),
      },
      { userId: user.id },
    );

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
    const startTime = Date.now();

    // 验证手机号格式 (Validate phone format)
    this.validatorFactory.validatePhoneOrThrow(phone);

    // 查找用户 (Find user)
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      throw this.exceptionFactory.invalidCredentials();
    }

    // 验证密码 (Verify password)
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw this.exceptionFactory.invalidCredentials();
    }

    // 生成 JWT Token
    const token = this.generateToken(user.id);

    // 获取 OpenIM Token
    const openimToken = await this.openimService.getUserToken(user.id);

    // 记录性能和业务日志 (Log performance and business logs)
    this.logger.performance('login', Date.now() - startTime, {
      userId: user.id,
    });
    this.logger.business('user_login', user.id, { phone });

    // 发射用户登录事件 (Emit user login event)
    await this.eventFactory.emit(
      EventType.USER_LOGIN,
      {
        userId: user.id,
        phone: user.phone,
        loginTime: new Date(),
        vipLevel: user.vipLevel,
      },
      { userId: user.id },
    );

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
