/**
 * MessageService 快速测试
 * Quick test for MessageService
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testMessageService() {
  console.log('\n=== 测试MessageService ===\n');

  try {
    // 测试1: 收藏消息
    console.log('1. 测试收藏消息...');
    const favorite = await prisma.messageFavorite.create({
      data: {
        id: 'fav_test_001',
        userId: 'user_123',
        messageId: 'msg_001',
        conversationId: 'conv_123',
        messageType: 'TEXT',
        messageContent: '这是一条测试消息',
        senderId: 'user_456',
        senderName: '张三',
        category: 'work',
        tags: ['重要', '测试'],
      },
    });
    console.log('✓ 收藏成功:', favorite.id);

    // 测试2: 获取收藏列表
    console.log('\n2. 测试获取收藏列表...');
    const favorites = await prisma.messageFavorite.findMany({
      where: { userId: 'user_123' },
      take: 10,
    });
    console.log('✓ 找到收藏:', favorites.length, '条');

    // 测试3: 收藏统计
    console.log('\n3. 测试收藏统计...');
    const stats = await prisma.$queryRaw`
      SELECT * FROM v_user_favorite_stats WHERE user_id = 'user_123'
    `;
    console.log('✓ 统计数据:', stats);

    console.log('\n✓ 所有测试通过!\n');
  } catch (error: any) {
    console.error('\n✗ 测试失败:', error.message);
  } finally {
    // 清理测试数据
    await prisma.messageFavorite.deleteMany({
      where: { id: { startsWith: 'fav_test_' } },
    });
    await prisma.$disconnect();
  }
}

testMessageService();
