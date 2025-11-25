/**
 * MessageService 使用示例
 * MessageService Usage Examples
 *
 * 演示如何使用MessageService的各项功能
 * Demonstrates how to use MessageService features
 */

import { PrismaService } from '../prisma/prisma.service';
import { MessageService } from '../services/message.service';

const prisma = new PrismaService() as any;
const messageService = new MessageService(prisma);

// ============================================
// 示例1: 收藏消息
// Example 1: Favorite a message
// ============================================
async function example1_favoriteMessage() {
  console.log('\n=== 示例1: 收藏消息 ===\n');

  const userId = 'user_123';

  try {
    const favorite = await messageService.favoriteMessage(userId, {
      messageId: 'msg_001',
      messageType: 'TEXT',
      messageContent: '这是一条重要的消息',
      conversationId: 'conv_123',
      senderId: 'user_456',
      senderName: '张三',
      category: 'work', // 工作分类
      tags: ['重要', '项目'], // 标签
      notes: '需要跟进的项目消息', // 备注
    });

    console.log('✓ 收藏成功:', favorite.id);
    console.log('  消息ID:', favorite.messageId);
    console.log('  分类:', favorite.category);
    console.log('  标签:', favorite.tags);
  } catch (error: any) {
    console.error('✗ 收藏失败:', error.message);
  }
}

// ============================================
// 示例2: 获取收藏列表
// Example 2: Get favorites list
// ============================================
async function example2_getFavorites() {
  console.log('\n=== 示例2: 获取收藏列表 ===\n');

  const userId = 'user_123';

  try {
    // 获取所有收藏
    const result1 = await messageService.getFavorites(userId, {
      limit: 10,
      offset: 0,
    });

    console.log('✓ 获取全部收藏:');
    console.log('  总数:', result1.total);
    console.log('  当前页:', result1.favorites.length);
    console.log('  还有更多:', result1.hasMore);

    // 按分类获取
    const result2 = await messageService.getFavorites(userId, {
      category: 'work',
      limit: 10,
    });

    console.log('\n✓ 工作分类收藏:');
    console.log('  总数:', result2.total);

    // 按标签获取
    const result3 = await messageService.getFavorites(userId, {
      tags: ['重要'],
      limit: 10,
    });

    console.log('\n✓ "重要"标签收藏:');
    console.log('  总数:', result3.total);
  } catch (error: any) {
    console.error('✗ 获取失败:', error.message);
  }
}

// ============================================
// 示例3: 取消收藏
// Example 3: Unfavorite a message
// ============================================
async function example3_unfavoriteMessage() {
  console.log('\n=== 示例3: 取消收藏 ===\n');

  const userId = 'user_123';
  const messageId = 'msg_001';

  try {
    await messageService.unfavoriteMessage(userId, messageId);
    console.log('✓ 取消收藏成功');
  } catch (error: any) {
    console.error('✗ 取消收藏失败:', error.message);
  }
}

// ============================================
// 示例4: 转发消息
// Example 4: Forward messages
// ============================================
async function example4_forwardMessage() {
  console.log('\n=== 示例4: 转发消息 ===\n');

  const userId = 'user_123';

  try {
    const result = await messageService.forwardMessage(userId, {
      messageId: 'msg_002',
      conversationIds: [
        'conv_456', // 转发到会话1
        'conv_789', // 转发到会话2
        'conv_012', // 转发到会话3
      ],
    });

    console.log('✓ 转发完成:');
    console.log('  成功:', result.success);
    console.log('  失败:', result.failed);
  } catch (error: any) {
    console.error('✗ 转发失败:', error.message);
  }
}

// ============================================
// 示例5: 检查是否可撤回
// Example 5: Check if can recall
// ============================================
async function example5_canRecall() {
  console.log('\n=== 示例5: 检查是否可撤回 ===\n');

  // 模拟一条刚发送的消息
  const recentMessage = {
    id: 'msg_003',
    sendTime: Date.now() - 60 * 1000, // 1分钟前
  };

  // 模拟一条很久之前的消息
  const oldMessage = {
    id: 'msg_004',
    sendTime: Date.now() - 5 * 60 * 1000, // 5分钟前
  };

  console.log('消息1 (1分钟前):');
  console.log(
    '  可撤回:',
    messageService.canRecall(recentMessage) ? '是 ✓' : '否 ✗',
  );

  console.log('\n消息2 (5分钟前):');
  console.log(
    '  可撤回:',
    messageService.canRecall(oldMessage) ? '是 ✓' : '否 ✗',
  );
}

// ============================================
// 示例6: 撤回消息
// Example 6: Recall a message
// ============================================
async function example6_recallMessage() {
  console.log('\n=== 示例6: 撤回消息 ===\n');

  try {
    await messageService.recallMessage({
      messageId: 'msg_003',
      conversationId: 'conv_123',
      userId: 'user_123',
      reason: '发错了',
    });

    console.log('✓ 撤回成功');
  } catch (error: any) {
    console.error('✗ 撤回失败:', error.message);
  }
}

// ============================================
// 示例7: 批量收藏多条消息
// Example 7: Batch favorite messages
// ============================================
async function example7_batchFavorite() {
  console.log('\n=== 示例7: 批量收藏 ===\n');

  const userId = 'user_123';
  const messages = [
    {
      messageId: 'msg_101',
      messageType: 'TEXT',
      messageContent: '会议纪要',
      conversationId: 'conv_123',
      senderId: 'user_456',
      category: 'work',
      tags: ['会议'],
    },
    {
      messageId: 'msg_102',
      messageType: 'IMAGE',
      messageContent: '设计稿',
      conversationId: 'conv_123',
      senderId: 'user_789',
      category: 'work',
      tags: ['设计'],
    },
    {
      messageId: 'msg_103',
      messageType: 'FILE',
      messageContent: '需求文档.pdf',
      conversationId: 'conv_456',
      senderId: 'user_012',
      category: 'work',
      tags: ['文档'],
    },
  ];

  let successCount = 0;
  let failCount = 0;

  for (const msg of messages) {
    try {
      await messageService.favoriteMessage(userId, msg);
      successCount++;
      console.log(`✓ 收藏成功: ${msg.messageContent}`);
    } catch (error: any) {
      failCount++;
      console.error(`✗ 收藏失败: ${msg.messageContent}`, error.message);
    }
  }

  console.log(`\n批量收藏完成: 成功 ${successCount}, 失败 ${failCount}`);
}

// ============================================
// 示例8: 搜索收藏 (模拟)
// Example 8: Search favorites (simulation)
// ============================================
async function example8_searchFavorites() {
  console.log('\n=== 示例8: 搜索收藏 ===\n');

  const userId = 'user_123';

  // 按关键词搜索 (需要实现SearchService后使用)
  console.log('搜索关键词: "会议"');
  console.log('  (需要实现SearchService)');

  // 目前可以通过标签筛选
  const result = await messageService.getFavorites(userId, {
    tags: ['会议'],
  });

  console.log('\n通过标签筛选:');
  console.log('  找到:', result.total, '条');
}

// ============================================
// 主函数: 运行所有示例
// Main function: Run all examples
// ============================================
async function runAllExamples() {
  console.log('\n========================================');
  console.log('MessageService 使用示例演示');
  console.log('MessageService Usage Examples');
  console.log('========================================');

  try {
    // 运行所有示例
    await example1_favoriteMessage();
    await example2_getFavorites();
    await example4_forwardMessage();
    await example5_canRecall();
    await example7_batchFavorite();
    await example8_searchFavorites();

    // 最后再取消收藏和撤回
    // await example3_unfavoriteMessage();
    // await example6_recallMessage();

    console.log('\n========================================');
    console.log('✓ 所有示例运行完成');
    console.log('========================================\n');
  } catch (error: any) {
    console.error('\n✗ 示例运行出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// ============================================
// 单独运行某个示例
// Run individual example
// ============================================
async function runSingleExample(exampleNumber: number) {
  console.log(`\n运行示例 ${exampleNumber}...\n`);

  try {
    switch (exampleNumber) {
      case 1:
        await example1_favoriteMessage();
        break;
      case 2:
        await example2_getFavorites();
        break;
      case 3:
        await example3_unfavoriteMessage();
        break;
      case 4:
        await example4_forwardMessage();
        break;
      case 5:
        await example5_canRecall();
        break;
      case 6:
        await example6_recallMessage();
        break;
      case 7:
        await example7_batchFavorite();
        break;
      case 8:
        await example8_searchFavorites();
        break;
      default:
        console.log('无效的示例编号');
    }
  } catch (error: any) {
    console.error('\n✗ 示例运行出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// ============================================
// 启动示例
// Start examples
// ============================================
if (require.main === module) {
  // 从命令行参数获取示例编号
  const exampleNumber = process.argv[2] ? parseInt(process.argv[2]) : null;

  if (exampleNumber) {
    runSingleExample(exampleNumber);
  } else {
    runAllExamples();
  }
}

// 导出示例函数供其他文件使用
export {
  example1_favoriteMessage,
  example2_getFavorites,
  example3_unfavoriteMessage,
  example4_forwardMessage,
  example5_canRecall,
  example6_recallMessage,
  example7_batchFavorite,
  example8_searchFavorites,
};
