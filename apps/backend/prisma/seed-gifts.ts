import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * 礼物系统种子数据
 * Gift System Seed Data
 */
const gifts = [
    { emoji: '💖', name: 'OYI~', price: 1, category: 'common', sortOrder: 1 },
    { emoji: '🧋', name: '雪王', price: 6, category: 'common', sortOrder: 2 },
    { emoji: '🚬', name: '利群', price: 20, category: 'common', sortOrder: 3 },
    { emoji: '☕', name: '星巴克', price: 35, category: 'premium', sortOrder: 4 },
    { emoji: '💐', name: '爱的谢礼', price: 200, category: 'premium', sortOrder: 5 },
    { emoji: '🚀', name: '星际永恒', price: 500, category: 'luxury', sortOrder: 6 },
    { emoji: '🛸', name: '星际守护', price: 888, category: 'luxury', sortOrder: 7 },
];

async function main() {
    console.log('🎁 开始初始化礼物系统种子数据...');

    // 1. 清空现有礼物数据（可选）
    await prisma.giftTransaction.deleteMany({});
    await prisma.gift.deleteMany({});
    console.log('✅ 清空现有礼物数据');

    // 2. 创建礼物商品
    for (const gift of gifts) {
        await prisma.gift.create({
            data: gift,
        });
        console.log(`  ✅ 创建礼物：${gift.emoji} ${gift.name} - ${gift.price}金币`);
    }

    // 3. 为开发环境的测试用户添加初始余额
    if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
        const testUsers = await prisma.user.findMany({
            where: {
                phone: {
                    in: ['13800138001', '13800138002'], // 测试用户
                },
            },
        });

        for (const user of testUsers) {
            await prisma.user.update({
                where: { id: user.id },
                data: { coinBalance: 1000 }, // 测试用户初始1000金币
            });
            console.log(`  ✅ 为测试用户 ${user.nickname || user.phone} 充值 1000 金币`);
        }
    }

    console.log('\n🎉 礼物系统种子数据初始化完成！');
}

main()
    .catch((e) => {
        console.error('❌ 种子数据初始化失败:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
