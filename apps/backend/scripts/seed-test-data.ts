/**
 * 测试数据生成脚本
 * Test Data Generation Script
 * 
 * 生成大规模测试数据用于性能测试
 * Generate large-scale test data for performance testing
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// 配置参数 (Configuration)
const CONFIG = {
  USERS_COUNT: 50000, // 5万用户 (50K users)
  POSTS_COUNT: 200000, // 20万动态 (200K posts)
  COMMENTS_PER_POST_AVG: 3, // 平均每个动态3条评论
  LIKES_PER_POST_AVG: 10, // 平均每个动态10个赞
  FOLLOWS_PER_USER_AVG: 20, // 平均每个用户关注20人
  BATCH_SIZE: 1000, // 批量插入大小
};

/**
 * 生成随机中文昵称
 */
function generateNickname(): string {
  const surnames = ['王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗'];
  const names = ['伟', '芳', '娜', '敏', '静', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀英', '丽', '娟', '霞', '燕'];
  const adjectives = ['快乐的', '阳光', '温柔的', '可爱的', '帅气的', '优雅的', '活泼的', '沉稳的'];
  
  const surname = surnames[Math.floor(Math.random() * surnames.length)];
  const name = names[Math.floor(Math.random() * names.length)];
  const adj = Math.random() > 0.5 ? adjectives[Math.floor(Math.random() * adjectives.length)] : '';
  
  return `${adj}${surname}${name}`;
}

/**
 * 生成随机城市
 */
function generateCity(): string {
  const cities = [
    '北京', '上海', '广州', '深圳', '成都', '杭州', '重庆', '武汉', '西安', '苏州',
    '天津', '南京', '长沙', '郑州', '东莞', '青岛', '沈阳', '宁波', '昆明', '合肥'
  ];
  return cities[Math.floor(Math.random() * cities.length)];
}

/**
 * 生成随机动态内容
 */
function generatePostContent(): string {
  const contents = [
    '今天天气真好，心情也很不错！☀️',
    '分享一下今天的生活点滴 ✨',
    '遇见了很多有趣的人和事 🌈',
    '继续努力，加油！💪',
    '周末愉快～享受美好时光 🎉',
    '记录生活的每一个瞬间 📸',
    '感恩相遇，珍惜当下 🙏',
    '新的一天，新的开始 🌅',
    '保持热爱，奔赴山海 🏔️',
    '生活需要仪式感 ✨',
    '做自己喜欢的事情 ❤️',
    '简单快乐就好 😊',
    '今天也是充实的一天 📚',
    '分享今天的美食 🍜',
    '运动使我快乐 🏃',
    '音乐是最好的陪伴 🎵',
    '读书让人成长 📖',
    '旅行的意义在于体验 ✈️',
    '和朋友的快乐时光 👫',
    '感受大自然的美好 🌿'
  ];
  return contents[Math.floor(Math.random() * contents.length)];
}

/**
 * 生成随机可见性
 */
function generateVisibility(): string {
  const rand = Math.random();
  if (rand < 0.8) return 'public'; // 80% 公开
  if (rand < 0.95) return 'followers'; // 15% 关注者可见
  return 'private'; // 5% 私密
}

/**
 * 生成随机日期（最近30天内）
 */
function generateRecentDate(): Date {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * 30);
  const hoursAgo = Math.floor(Math.random() * 24);
  const minutesAgo = Math.floor(Math.random() * 60);
  
  return new Date(now.getTime() - daysAgo * 86400000 - hoursAgo * 3600000 - minutesAgo * 60000);
}

/**
 * 显示进度条
 */
function showProgress(current: number, total: number, label: string) {
  const percentage = Math.floor((current / total) * 100);
  const barLength = 40;
  const filledLength = Math.floor((barLength * current) / total);
  const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
  
  process.stdout.write(`\r${label}: [${bar}] ${percentage}% (${current}/${total})`);
  
  if (current === total) {
    console.log(' ✓');
  }
}

/**
 * 第1步: 生成用户数据
 */
async function seedUsers() {
  console.log(`\n📊 开始生成 ${CONFIG.USERS_COUNT.toLocaleString()} 个用户...`);
  
  const hashedPassword = await bcrypt.hash('Test123456', 10);
  let created = 0;
  
  for (let batch = 0; batch < CONFIG.USERS_COUNT / CONFIG.BATCH_SIZE; batch++) {
    const users: any[] = [];
    
    for (let i = 0; i < CONFIG.BATCH_SIZE; i++) {
      const index = batch * CONFIG.BATCH_SIZE + i;
      if (index >= CONFIG.USERS_COUNT) break;
      
      users.push({
        phone: `138${String(index).padStart(8, '0')}`,
        password: hashedPassword,
        nickname: generateNickname(),
        city: generateCity(),
        vipLevel: Math.random() > 0.9 ? (Math.random() > 0.5 ? 2 : 1) : 0,
        spiritLevel: Math.floor(Math.random() * 20) + 1,
        createdAt: generateRecentDate(),
      });
    }
    
    await prisma.user.createMany({
      data: users,
      skipDuplicates: true,
    });
    
    created += users.length;
    showProgress(created, CONFIG.USERS_COUNT, '创建用户');
  }
  
  console.log(`✓ 成功创建 ${created.toLocaleString()} 个用户`);
}

/**
 * 第2步: 生成动态数据
 */
async function seedPosts() {
  console.log(`\n📊 开始生成 ${CONFIG.POSTS_COUNT.toLocaleString()} 个动态...`);
  
  // 获取所有用户ID
  const users = await prisma.user.findMany({
    select: { id: true },
  });
  
  if (users.length === 0) {
    console.log('❌ 没有用户数据，请先生成用户');
    return;
  }
  
  console.log(`✓ 找到 ${users.length.toLocaleString()} 个用户`);
  
  let created = 0;
  
  for (let batch = 0; batch < CONFIG.POSTS_COUNT / CONFIG.BATCH_SIZE; batch++) {
    const posts: any[] = [];
    
    for (let i = 0; i < CONFIG.BATCH_SIZE; i++) {
      const index = batch * CONFIG.BATCH_SIZE + i;
      if (index >= CONFIG.POSTS_COUNT) break;
      
      // 随机选择一个用户
      const author = users[Math.floor(Math.random() * users.length)];
      
      posts.push({
        authorId: author.id,
        content: generatePostContent(),
        visibility: generateVisibility(),
        likeCount: Math.floor(Math.random() * 50),
        commentCount: Math.floor(Math.random() * 20),
        createdAt: generateRecentDate(),
      });
    }
    
    await prisma.post.createMany({
      data: posts,
    });
    
    created += posts.length;
    showProgress(created, CONFIG.POSTS_COUNT, '创建动态');
  }
  
  console.log(`✓ 成功创建 ${created.toLocaleString()} 个动态`);
}

/**
 * 第3步: 生成评论数据
 */
async function seedComments() {
  const commentsCount = Math.floor(CONFIG.POSTS_COUNT * CONFIG.COMMENTS_PER_POST_AVG);
  console.log(`\n📊 开始生成约 ${commentsCount.toLocaleString()} 条评论...`);
  
  // 获取用户和动态
  const users = await prisma.user.findMany({ select: { id: true } });
  const posts = await prisma.post.findMany({ select: { id: true }, take: 10000 }); // 只对前1万个动态添加评论
  
  if (posts.length === 0) {
    console.log('❌ 没有动态数据，跳过评论生成');
    return;
  }
  
  const batchSize = 1000;
  let created = 0;
  
  for (let batch = 0; batch < commentsCount / batchSize; batch++) {
    const comments: any[] = [];
    
    for (let i = 0; i < batchSize; i++) {
      const post = posts[Math.floor(Math.random() * posts.length)];
      const user = users[Math.floor(Math.random() * users.length)];
      
      comments.push({
        postId: post.id,
        authorId: user.id,
        content: '很棒！' + ['👍', '💯', '🎉', '❤️', '😊'][Math.floor(Math.random() * 5)],
        createdAt: generateRecentDate(),
      });
    }
    
    await prisma.comment.createMany({
      data: comments,
    });
    
    created += comments.length;
    showProgress(created, commentsCount, '创建评论');
  }
  
  console.log(`✓ 成功创建 ${created.toLocaleString()} 条评论`);
}

/**
 * 第4步: 生成点赞数据
 */
async function seedLikes() {
  const likesCount = Math.floor(CONFIG.POSTS_COUNT * CONFIG.LIKES_PER_POST_AVG);
  console.log(`\n📊 开始生成约 ${likesCount.toLocaleString()} 个点赞...`);
  
  const users = await prisma.user.findMany({ select: { id: true } });
  const posts = await prisma.post.findMany({ select: { id: true }, take: 10000 });
  
  if (posts.length === 0) {
    console.log('❌ 没有动态数据，跳过点赞生成');
    return;
  }
  
  const batchSize = 1000;
  let created = 0;
  const uniqueLikes = new Set<string>();
  
  for (let batch = 0; batch < likesCount / batchSize; batch++) {
    const likes: any[] = [];
    
    for (let i = 0; i < batchSize; i++) {
      const post = posts[Math.floor(Math.random() * posts.length)];
      const user = users[Math.floor(Math.random() * users.length)];
      const key = `${user.id}-post-${post.id}`;
      
      if (!uniqueLikes.has(key)) {
        uniqueLikes.add(key);
        likes.push({
          userId: user.id,
          targetType: 'post',
          targetId: post.id,
          createdAt: generateRecentDate(),
        });
      }
    }
    
    if (likes.length > 0) {
      await prisma.like.createMany({
        data: likes,
        skipDuplicates: true,
      });
      
      created += likes.length;
    }
    
    showProgress(created, likesCount, '创建点赞');
  }
  
  console.log(`✓ 成功创建 ${created.toLocaleString()} 个点赞`);
}

/**
 * 第5步: 生成关注关系数据
 */
async function seedFollows() {
  const followsCount = Math.floor(CONFIG.USERS_COUNT * CONFIG.FOLLOWS_PER_USER_AVG);
  console.log(`\n📊 开始生成约 ${followsCount.toLocaleString()} 个关注关系...`);
  
  const users = await prisma.user.findMany({ select: { id: true } });
  
  const batchSize = 1000;
  let created = 0;
  const uniqueFollows = new Set<string>();
  
  for (let batch = 0; batch < followsCount / batchSize; batch++) {
    const follows: any[] = [];
    
    for (let i = 0; i < batchSize; i++) {
      const follower = users[Math.floor(Math.random() * users.length)];
      const following = users[Math.floor(Math.random() * users.length)];
      
      // 不能关注自己
      if (follower.id === following.id) continue;
      
      const key = `${follower.id}-${following.id}`;
      
      if (!uniqueFollows.has(key)) {
        uniqueFollows.add(key);
        follows.push({
          followerId: follower.id,
          followingId: following.id,
          createdAt: generateRecentDate(),
        });
      }
    }
    
    if (follows.length > 0) {
      await prisma.follow.createMany({
        data: follows,
        skipDuplicates: true,
      });
      
      created += follows.length;
    }
    
    showProgress(created, followsCount, '创建关注');
  }
  
  console.log(`✓ 成功创建 ${created.toLocaleString()} 个关注关系`);
}

/**
 * 显示数据统计
 */
async function showStats() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 数据统计');
  console.log('='.repeat(60));
  
  const [userCount, postCount, commentCount, likeCount, followCount] = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.comment.count(),
    prisma.like.count(),
    prisma.follow.count(),
  ]);
  
  console.log(`👥 用户总数: ${userCount.toLocaleString()}`);
  console.log(`📝 动态总数: ${postCount.toLocaleString()}`);
  console.log(`💬 评论总数: ${commentCount.toLocaleString()}`);
  console.log(`❤️  点赞总数: ${likeCount.toLocaleString()}`);
  console.log(`👫 关注总数: ${followCount.toLocaleString()}`);
  
  // 计算数据规模
  const totalRecords = userCount + postCount + commentCount + likeCount + followCount;
  console.log(`\n📈 总记录数: ${totalRecords.toLocaleString()}`);
}

/**
 * 清理现有数据（可选）
 */
async function cleanupData() {
  console.log('\n🗑️  清理现有测试数据...');
  
  await prisma.like.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.follow.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.user.deleteMany({
    where: {
      phone: {
        startsWith: '138',
      },
    },
  });
  
  console.log('✓ 清理完成');
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 开始生成测试数据...\n');
  console.log('配置信息:');
  console.log(`  - 用户数: ${CONFIG.USERS_COUNT.toLocaleString()}`);
  console.log(`  - 动态数: ${CONFIG.POSTS_COUNT.toLocaleString()}`);
  console.log(`  - 预估评论数: ${(CONFIG.POSTS_COUNT * CONFIG.COMMENTS_PER_POST_AVG).toLocaleString()}`);
  console.log(`  - 预估点赞数: ${(CONFIG.POSTS_COUNT * CONFIG.LIKES_PER_POST_AVG).toLocaleString()}`);
  console.log(`  - 预估关注数: ${(CONFIG.USERS_COUNT * CONFIG.FOLLOWS_PER_USER_AVG).toLocaleString()}`);
  
  const startTime = Date.now();
  
  try {
    // 询问是否清理现有数据
    // 注意：实际使用时可以添加命令行参数控制
    // await cleanupData();
    
    // 步骤1: 生成用户
    await seedUsers();
    
    // 步骤2: 生成动态
    await seedPosts();
    
    // 步骤3: 生成评论
    await seedComments();
    
    // 步骤4: 生成点赞
    await seedLikes();
    
    // 步骤5: 生成关注关系
    await seedFollows();
    
    // 显示统计信息
    await showStats();
    
    const duration = Date.now() - startTime;
    console.log(`\n⏱️  总耗时: ${(duration / 1000).toFixed(2)}秒`);
    console.log('\n🎉 测试数据生成完成！');
    
  } catch (error) {
    console.error('\n❌ 生成数据时出错:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 运行脚本
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
