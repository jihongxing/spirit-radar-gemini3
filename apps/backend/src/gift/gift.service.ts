import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendGiftDto, GiftHistoryQueryDto } from './dto';

/**
 * Gift Service - 礼物系统核心业务逻辑
 * Gift Service - Core business logic for gift system
 */
@Injectable()
export class GiftService {
    private readonly logger = new Logger(GiftService.name);

    constructor(private readonly prisma: PrismaService) { }

    /**
     * 获取礼物列表
     * Get gift list
     */
    async getGiftList() {
        try {
            const gifts = await this.prisma.gift.findMany({
                where: { isActive: true },
                orderBy: { sortOrder: 'asc' },
                select: {
                    id: true,
                    emoji: true,
                    name: true,
                    price: true,
                    category: true,
                    sortOrder: true,
                },
            });

            this.logger.debug(`获取礼物列表: ${gifts.length} 个礼物`);
            return gifts;
        } catch (error) {
            this.logger.error('获取礼物列表失败:', error);
            throw error;
        }
    }

    /**
     * 发送礼物
     * Send gift
     */
    async sendGift(senderId: string, dto: SendGiftDto) {
        const { giftId, receiverId, quantity = 1, message } = dto;

        try {
            // 1. 验证礼物是否存在
            const gift = await this.prisma.gift.findUnique({
                where: { id: giftId },
            });

            if (!gift || !gift.isActive) {
                throw new NotFoundException('礼物不存在或已下架 (Gift not found or inactive)');
            }

            // 2. 验证接收者是否存在
            const receiver = await this.prisma.user.findUnique({
                where: { id: receiverId },
            });

            if (!receiver) {
                throw new NotFoundException('接收者不存在 (Receiver not found)');
            }

            // 3. 不能给自己送礼物
            if (senderId === receiverId) {
                throw new BadRequestException('不能给自己送礼物 (Cannot send gift to yourself)');
            }

            // 4. 计算总价
            const totalPrice = gift.price * quantity;

            // 5. 检查余额
            const sender = await this.prisma.user.findUnique({
                where: { id: senderId },
                select: { coinBalance: true },
            });

            if (!sender || sender.coinBalance < totalPrice) {
                throw new BadRequestException('金币余额不足 (Insufficient coin balance)');
            }

            // 6. 执行事务：扣费 + 记录交易
            const result = await this.prisma.$transaction(async (prisma) => {
                // 扣除发送者金币
                await prisma.user.update({
                    where: { id: senderId },
                    data: {
                        coinBalance: {
                            decrement: totalPrice,
                        },
                    },
                });

                // 创建交易记录
                const transaction = await prisma.giftTransaction.create({
                    data: {
                        giftId,
                        senderId,
                        receiverId,
                        quantity,
                        totalPrice,
                        message,
                    },
                    include: {
                        gift: {
                            select: {
                                emoji: true,
                                name: true,
                                price: true,
                            },
                        },
                        sender: {
                            select: {
                                id: true,
                                nickname: true,
                                avatar: true,
                            },
                        },
                        receiver: {
                            select: {
                                id: true,
                                nickname: true,
                                avatar: true,
                            },
                        },
                    },
                });

                return transaction;
            });

            this.logger.log(
                `礼物发送成功: ${result.sender.nickname} -> ${result.receiver.nickname} 送出 ${result.gift.name} x${quantity}`
            );

            return result;
        } catch (error) {
            this.logger.error('发送礼物失败:', error);
            throw error;
        }
    }

    /**
     * 获取礼物记录
     * Get gift history
     */
    async getGiftHistory(userId: string, dto: GiftHistoryQueryDto) {
        const { type = 'all', limit = 20, offset = 0 } = dto;

        try {
            const whereClause: any = {};

            if (type === 'sent') {
                whereClause.senderId = userId;
            } else if (type === 'received') {
                whereClause.receiverId = userId;
            } else {
                // all: 发送或接收的都展示
                whereClause.OR = [{ senderId: userId }, { receiverId: userId }];
            }

            const [transactions, total] = await Promise.all([
                this.prisma.giftTransaction.findMany({
                    where: whereClause,
                    orderBy: { createdAt: 'desc' },
                    take: limit,
                    skip: offset,
                    include: {
                        gift: {
                            select: {
                                emoji: true,
                                name: true,
                                price: true,
                            },
                        },
                        sender: {
                            select: {
                                id: true,
                                nickname: true,
                                avatar: true,
                            },
                        },
                        receiver: {
                            select: {
                                id: true,
                                nickname: true,
                                avatar: true,
                            },
                        },
                    },
                }),
                this.prisma.giftTransaction.count({ where: whereClause }),
            ]);

            this.logger.debug(`获取礼物记录: ${transactions.length} 条`);

            return {
                transactions,
                total,
                hasMore: offset + limit < total,
            };
        } catch (error) {
            this.logger.error('获取礼物记录失败:', error);
            throw error;
        }
    }

    /**
     * 查询用户余额
     * Get user balance
     */
    async getUserBalance(userId: string) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { coinBalance: true },
            });

            if (!user) {
                throw new NotFoundException('用户不存在 (User not found)');
            }

            return { balance: user.coinBalance };
        } catch (error) {
            this.logger.error('查询余额失败:', error);
            throw error;
        }
    }
}
