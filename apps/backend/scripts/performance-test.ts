/**
 * 性能测试脚本
 * Performance Testing Script
 * npx ts-node scripts/performance-test.ts
 * 测试数据库索引优化效果
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query'], // 记录所有查询以分析性能
});

interface PerformanceResult {
  testName: string;
  duration: number;
  recordCount: number;
  avgTimePerRecord: number;
}

const results: PerformanceResult[] = [];

/**
 * 记录测试结果
 */
function recordResult(
  testName: string,
  startTime: number,
  recordCount: number,
) {
  const duration = Date.now() - startTime;
  const avgTimePerRecord = recordCount > 0 ? duration / recordCount : duration;

  results.push({
    testName,
    duration,
    recordCount,
    avgTimePerRecord,
  });

  console.log(`✓ ${testName}: ${duration}ms (${recordCount} records)`);
}

/**
 * 测试1: Feed流查询性能
 */
async function testFeedQuery() {
  console.log('\n📊 测试 Feed流查询性能...');
  const startTime = Date.now();

  const posts = await prisma.post.findMany({
    where: {
      visibility: 'public',
      isDeleted: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  recordResult('Feed流查询 (索引: visibility, isDeleted, createdAt)', startTime, posts.length);
}

/**
 * 测试2: 用户动态列表查询
 */
async function testUserPostsQuery() {
  console.log('\n📊 测试 用户动态列表查询...');
  
  // 先获取一个用户ID
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('⚠️  没有用户数据，跳过测试');
    return;
  }

  const startTime = Date.now();

  const posts = await prisma.post.findMany({
    where: {
      authorId: user.id,
      isDeleted: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  recordResult('用户动态列表 (索引: authorId, createdAt)', startTime, posts.length);
}

/**
 * 测试3: 评论列表查询
 */
async function testCommentsQuery() {
  console.log('\n📊 测试 评论列表查询...');
  
  // 先获取一个动态ID
  const post = await prisma.post.findFirst();
  if (!post) {
    console.log('⚠️  没有动态数据，跳过测试');
    return;
  }

  const startTime = Date.now();

  const comments = await prisma.comment.findMany({
    where: {
      postId: post.id,
      isDeleted: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  recordResult('评论列表查询 (索引: postId, isDeleted, createdAt)', startTime, comments.length);
}

/**
 * 测试4: 点赞列表查询
 */
async function testLikesQuery() {
  console.log('\n📊 测试 点赞列表查询...');
  
  // 先获取一个动态ID
  const post = await prisma.post.findFirst();
  if (!post) {
    console.log('⚠️  没有动态数据，跳过测试');
    return;
  }

  const startTime = Date.now();

  const likes = await prisma.like.findMany({
    where: {
      targetType: 'post',
      targetId: post.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  recordResult('点赞列表查询 (索引: targetType, targetId, createdAt)', startTime, likes.length);
}

/**
 * 测试5: 关注列表查询
 */
async function testFollowingQuery() {
  console.log('\n📊 测试 关注列表查询...');
  
  // 先获取一个用户ID
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('⚠️  没有用户数据，跳过测试');
    return;
  }

  const startTime = Date.now();

  const following = await prisma.follow.findMany({
    where: {
      followerId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  recordResult('关注列表查询 (索引: followerId, createdAt)', startTime, following.length);
}

/**
 * 测试6: 粉丝列表查询
 */
async function testFollowersQuery() {
  console.log('\n📊 测试 粉丝列表查询...');
  
  // 先获取一个用户ID
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('⚠️  没有用户数据，跳过测试');
    return;
  }

  const startTime = Date.now();

  const followers = await prisma.follow.findMany({
    where: {
      followingId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  recordResult('粉丝列表查询 (索引: followingId, createdAt)', startTime, followers.length);
}

/**
 * 测试7: 点赞状态检查
 */
async function testLikeCheckQuery() {
  console.log('\n📊 测试 点赞状态检查...');
  
  const user = await prisma.user.findFirst();
  const post = await prisma.post.findFirst();
  
  if (!user || !post) {
    console.log('⚠️  没有足够数据，跳过测试');
    return;
  }

  const startTime = Date.now();

  const like = await prisma.like.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: user.id,
        targetType: 'post',
        targetId: post.id,
      },
    },
  });

  recordResult('点赞状态检查 (唯一索引: userId, targetType, targetId)', startTime, like ? 1 : 0);
}

/**
 * 测试8: 关注关系检查
 */
async function testFollowCheckQuery() {
  console.log('\n📊 测试 关注关系检查...');
  
  const users = await prisma.user.findMany({ take: 2 });
  
  if (users.length < 2) {
    console.log('⚠️  用户数据不足，跳过测试');
    return;
  }

  const startTime = Date.now();

  const follow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: users[0].id,
        followingId: users[1].id,
      },
    },
  });

  recordResult('关注关系检查 (唯一索引: followerId, followingId)', startTime, follow ? 1 : 0);
}

/**
 * 测试9: 查看数据库统计信息
 */
async function testDatabaseStats() {
  console.log('\n📊 数据库统计信息...');
  
  const [userCount, postCount, commentCount, likeCount, followCount] = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.comment.count(),
    prisma.like.count(),
    prisma.follow.count(),
  ]);

  console.log(`📈 用户数: ${userCount}`);
  console.log(`📈 动态数: ${postCount}`);
  console.log(`📈 评论数: ${commentCount}`);
  console.log(`📈 点赞数: ${likeCount}`);
  console.log(`📈 关注数: ${followCount}`);
}

/**
 * 打印测试结果摘要
 */
function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 性能测试结果摘要');
  console.log('='.repeat(60));

  const totalTests = results.length;
  const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);
  const avgDuration = totalDuration / totalTests;
  const slowestTest = results.reduce((max, r) => (r.duration > max.duration ? r : max));
  const fastestTest = results.reduce((min, r) => (r.duration < min.duration ? r : min));

  console.log(`\n总测试数: ${totalTests}`);
  console.log(`总耗时: ${totalDuration}ms`);
  console.log(`平均耗时: ${avgDuration.toFixed(2)}ms`);
  console.log(`\n最慢查询: ${slowestTest.testName} (${slowestTest.duration}ms)`);
  console.log(`最快查询: ${fastestTest.testName} (${fastestTest.duration}ms)`);

  console.log('\n详细结果:');
  console.log('-'.repeat(60));
  results.forEach((result, index) => {
    const status = result.duration < 50 ? '🚀' : result.duration < 100 ? '✅' : '⚠️';
    console.log(
      `${index + 1}. ${status} ${result.testName.padEnd(50)} ${result.duration}ms`,
    );
  });

  // 性能评估
  console.log('\n' + '='.repeat(60));
  console.log('🎯 性能评估');
  console.log('='.repeat(60));
  
  const excellentCount = results.filter(r => r.duration < 50).length;
  const goodCount = results.filter(r => r.duration >= 50 && r.duration < 100).length;
  const needsImprovement = results.filter(r => r.duration >= 100).length;

  console.log(`🚀 优秀 (< 50ms): ${excellentCount} 个查询`);
  console.log(`✅ 良好 (50-100ms): ${goodCount} 个查询`);
  console.log(`⚠️  需要优化 (>= 100ms): ${needsImprovement} 个查询`);

  if (needsImprovement === 0) {
    console.log('\n🎊 恭喜！所有查询性能都很优秀！');
  } else {
    console.log('\n💡 建议: 关注超过100ms的查询，考虑添加额外索引或优化查询条件。');
  }
}

/**
 * 主测试函数
 */
async function main() {
  console.log('🚀 开始性能测试...\n');
  console.log('测试环境: PostgreSQL + Prisma ORM');
  console.log('索引优化: 已应用17个性能索引\n');

  try {
    // 先查看数据库统计
    await testDatabaseStats();

    // 运行各项性能测试
    await testFeedQuery();
    await testUserPostsQuery();
    await testCommentsQuery();
    await testLikesQuery();
    await testFollowingQuery();
    await testFollowersQuery();
    await testLikeCheckQuery();
    await testFollowCheckQuery();

    // 打印结果摘要
    printSummary();

  } catch (error) {
    console.error('❌ 测试出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 运行测试
main();
