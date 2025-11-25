/**
 * SearchService 测试脚本
 * SearchService Test Script
 * 
 * 演示PostgreSQL全文搜索功能
 * Demonstrates PostgreSQL full-text search capabilities
 */

import { PrismaService } from './src/services/prisma.service';
import { SearchService } from './src/services/search.service';

const prisma = new PrismaService();
const searchService = new SearchService(prisma);

async function testSearchService() {
  console.log('\n=== 测试SearchService (PostgreSQL) ===\n');

  try {
    // ============================================
    // 测试1: 索引消息
    // ============================================
    console.log('1. 测试索引消息...');
    
    const messages = [
      {
        messageId: 'msg_search_001',
        conversationId: 'conv_123',
        userId: 'user_123',
        senderId: 'user_456',
        messageType: 'TEXT',
        contentText: '明天下午3点开会，讨论项目进度',
        contentKeywords: '会议 项目 进度',
        messageTime: new Date(),
      },
      {
        messageId: 'msg_search_002',
        conversationId: 'conv_123',
        userId: 'user_123',
        senderId: 'user_789',
        messageType: 'FILE',
        contentText: '设计稿已经完成，请查收',
        contentKeywords: '设计稿 完成',
        fileName: '设计稿v1.0.pdf',
        hasAttachment: true,
        attachmentType: 'PDF',
        messageTime: new Date(Date.now() - 3600 * 1000),
      },
      {
        messageId: 'msg_search_003',
        conversationId: 'conv_456',
        userId: 'user_123',
        senderId: 'user_012',
        messageType: 'TEXT',
        contentText: '重要通知：明天公司团建活动',
        contentKeywords: '通知 团建 活动',
        messageTime: new Date(Date.now() - 7200 * 1000),
      },
    ];

    for (const msg of messages) {
      await searchService.indexMessage(msg);
    }
    
    console.log('✓ 已索引 3 条测试消息\n');

    // ============================================
    // 测试2: 全文搜索
    // ============================================
    console.log('2. 测试全文搜索...');
    
    const result1 = await searchService.searchMessages('user_123', {
      query: '会议',
      limit: 10,
    });

    console.log(`✓ 搜索"会议": 找到 ${result1.total} 条结果, 耗时 ${result1.took}ms`);
    result1.messages.forEach((msg: any, index: number) => {
      console.log(`  ${index + 1}. ${msg.content_text} (相关度: ${msg.rank})`);
    });

    // ============================================
    // 测试3: 多关键词搜索
    // ============================================
    console.log('\n3. 测试多关键词搜索...');
    
    const result2 = await searchService.searchMessages('user_123', {
      query: '设计 项目',
      limit: 10,
    });

    console.log(`✓ 搜索"设计 项目": 找到 ${result2.total} 条结果, 耗时 ${result2.took}ms`);

    // ============================================
    // 测试4: 按类型搜索
    // ============================================
    console.log('\n4. 测试按类型搜索...');
    
    const result3 = await searchService.searchByType('user_123', 'FILE', 10);

    console.log(`✓ 搜索类型"FILE": 找到 ${result3.total} 条结果, 耗时 ${result3.took}ms`);

    // ============================================
    // 测试5: 按会话搜索
    // ============================================
    console.log('\n5. 测试按会话搜索...');
    
    const result4 = await searchService.searchByConversation(
      'user_123',
      'conv_123',
      '项目',
      10,
    );

    console.log(`✓ 在会话中搜索"项目": 找到 ${result4.length} 条结果`);

    // ============================================
    // 测试6: 简单搜索（自动补全）
    // ============================================
    console.log('\n6. 测试简单搜索（自动补全）...');
    
    const result5 = await searchService.simpleSearch('user_123', '明天', 5);

    console.log(`✓ 自动补全"明天": 找到 ${result5.length} 条建议`);
    result5.forEach((item: any, index: number) => {
      console.log(`  ${index + 1}. ${item.content_text}`);
    });

    // ============================================
    // 测试7: 获取搜索建议
    // ============================================
    console.log('\n7. 测试搜索建议...');
    
    const suggestions = await searchService.getSuggestions('user_123', '会', 5);

    console.log(`✓ 搜索建议"会": ${suggestions.length} 条`);
    suggestions.forEach((s, i) => {
      console.log(`  ${i + 1}. ${s}`);
    });

    // ============================================
    // 测试8: 热门搜索词
    // ============================================
    console.log('\n8. 测试热门搜索词...');
    
    const popular = await searchService.getPopularSearchTerms('user_123', 5);

    console.log(`✓ 热门搜索词: ${popular.join(', ')}`);

    // ============================================
    // 测试9: 更新索引
    // ============================================
    console.log('\n9. 测试更新索引...');
    
    await searchService.updateIndex('msg_search_001', '今天下午3点开会，讨论项目进度和预算');

    console.log('✓ 索引更新成功');

    // ============================================
    // 测试10: 批量索引
    // ============================================
    console.log('\n10. 测试批量索引...');
    
    const batchResult = await searchService.batchIndex(messages);

    console.log(`✓ 批量索引完成: 成功 ${batchResult.success}, 失败 ${batchResult.failed}`);

    console.log('\n✓ 所有测试通过!\n');
    
  } catch (error: any) {
    console.error('\n✗ 测试失败:', error.message);
    console.error(error);
  } finally {
    // 清理测试数据
    console.log('清理测试数据...');
    
    try {
      await prisma.messageSearchIndex.deleteMany({
        where: {
          messageId: {
            startsWith: 'msg_search_',
          },
        },
      });
      console.log('✓ 测试数据已清理\n');
    } catch (error) {
      console.error('清理失败:', error);
    }

    await prisma.$disconnect();
  }
}

// 运行测试
testSearchService();
