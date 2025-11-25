import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Prisma Service - 数据库连接服务
 * Prisma Service - Database Connection Service
 *
 * 使用组合模式而非继承，避免 Prisma Client 运行时错误
 * Using composition instead of inheritance to avoid runtime errors
 */
@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private prismaClient: PrismaClient;

  constructor() {
    // 使用工厂模式创建 PrismaClient 实例
    // Create PrismaClient instance using factory pattern
    this.prismaClient = new PrismaClient({
      log: ['query', 'info', 'warn', 'error'],
    });

    this.logger.log('PrismaService initialized');
  }

  // 提供对 PrismaClient 方法的访问
  // Provide access to PrismaClient methods
  get user() {
    return this.prismaClient.user;
  }

  get post() {
    return this.prismaClient.post;
  }

  get gift() {
    return this.prismaClient.gift;
  }

  get giftTransaction() {
    return this.prismaClient.giftTransaction;
  }

  get userPersona() {
    return this.prismaClient.userPersona;
  }

  get comment() {
    return this.prismaClient.comment;
  }

  get like() {
    return this.prismaClient.like;
  }

  get follow() {
    return this.prismaClient.follow;
  }

  get audioWaveform() {
    return this.prismaClient.audioWaveform;
  }

  get messageFavorite() {
    return this.prismaClient.messageFavorite;
  }

  get messageForward() {
    return this.prismaClient.messageForward;
  }

  get messageRecall() {
    return this.prismaClient.messageRecall;
  }

  get messageSearchIndex() {
    return this.prismaClient.messageSearchIndex;
  }

  // 提供原始 $transaction 和其他方法
  // Provide raw $transaction and other methods
  get $transaction() {
    return this.prismaClient.$transaction.bind(this.prismaClient);
  }

  get $connect() {
    return this.prismaClient.$connect.bind(this.prismaClient);
  }

  get $disconnect() {
    return this.prismaClient.$disconnect.bind(this.prismaClient);
  }

  get $queryRaw() {
    return this.prismaClient.$queryRaw.bind(this.prismaClient);
  }

  get $queryRawUnsafe() {
    return this.prismaClient.$queryRawUnsafe.bind(this.prismaClient);
  }

  async onModuleInit() {
    try {
      await this.prismaClient.$connect();
      this.logger.log('Database connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to database:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.prismaClient.$disconnect();
    this.logger.log('Database disconnected');
  }
}
