/**
 * Radar 位置数据生成脚本
 * Radar Location Data Generation Script
 * 
 * 为现有用户添加位置数据，用于测试 Radar 功能
 * Add location data to existing users for testing Radar functionality
 */

import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';

const prisma = new PrismaClient();
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

// 主要城市的坐标范围 (Major cities coordinate ranges)
const CITY_COORDINATES: Record<string, { lat: [number, number]; lng: [number, number] }> = {
  '北京': { lat: [39.8, 40.0], lng: [116.2, 116.5] },
  '上海': { lat: [31.1, 31.3], lng: [121.4, 121.7] },
  '广州': { lat: [23.0, 23.3], lng: [113.2, 113.6] },
  '深圳': { lat: [22.5, 22.9], lng: [113.8, 114.3] },
  '成都': { lat: [30.5, 30.7], lng: [104.0, 104.2] },
  '杭州': { lat: [30.2, 30.4], lng: [120.1, 120.3] },
  '重庆': { lat: [29.4, 29.6], lng: [106.5, 106.7] },
  '武汉': { lat: [30.5, 30.7], lng: [114.2, 114.4] },
  '西安': { lat: [34.2, 34.4], lng: [108.9, 109.1] },
  '苏州': { lat: [31.3, 31.5], lng: [120.5, 120.7] },
};

/**
 * 生成随机坐标
 * Generate random coordinates for a city
 */
function generateCoordinates(city: string): { lat: number; lng: number } {
  const coords = CITY_COORDINATES[city] || CITY_COORDINATES['北京'];
  
  const lat = coords.lat[0] + Math.random() * (coords.lat[1] - coords.lat[0]);
  const lng = coords.lng[0] + Math.random() * (coords.lng[1] - coords.lng[0]);
  
  return { lat, lng };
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
 * 主函数
 */
async function main() {
  console.log('🚀 开始为用户添加位置数据...\n');
  
  try {
    // 获取所有用户
    const users = await prisma.user.findMany({
      select: { id: true, city: true },
    });
    
    console.log(`📍 找到 ${users.length.toLocaleString()} 个用户`);
    
    if (users.length === 0) {
      console.log('❌ 没有用户数据，请先运行 seed-test-data.ts');
      return;
    }
    
    // 批量更新用户位置
    const BATCH_SIZE = 1000;
    let updated = 0;
    
    for (let batch = 0; batch < users.length / BATCH_SIZE; batch++) {
      const batchUsers = users.slice(batch * BATCH_SIZE, (batch + 1) * BATCH_SIZE);
      
      const updates = batchUsers.map(user => {
        const { lat, lng } = generateCoordinates(user.city || '北京');
        
        return prisma.user.update({
          where: { id: user.id },
          data: {
            lastLat: lat,
            lastLng: lng,
            lastLocatedAt: new Date(),
          },
        });
      });
      
      await Promise.all(updates);
      
      updated += batchUsers.length;
      showProgress(updated, users.length, '更新位置数据');
    }
    
    console.log(`\n✓ 成功更新 ${updated.toLocaleString()} 个用户的位置数据`);
    
    // 将位置数据写入 Redis Geo
    console.log('\n📍 开始写入 Redis Geo...');
    
    const REDIS_KEY = 'spirit:radar:users';
    let redisUpdated = 0;
    
    for (let batch = 0; batch < users.length / BATCH_SIZE; batch++) {
      const batchUsers = users.slice(batch * BATCH_SIZE, (batch + 1) * BATCH_SIZE);
      
      for (const user of batchUsers) {
        const { lat, lng } = generateCoordinates(user.city || '北京');
        
        await redis.geoadd(
          REDIS_KEY,
          lng, // Redis Geo 参数顺序：经度在前
          lat,
          `user:${user.id}`
        );
        
        redisUpdated++;
      }
      
      showProgress(redisUpdated, users.length, '写入 Redis Geo');
    }
    
    // 设置 TTL
    await redis.expire(REDIS_KEY, 30 * 60); // 30分钟 TTL
    
    console.log(`\n✓ 成功写入 ${redisUpdated.toLocaleString()} 个用户到 Redis Geo`);
    
    // 显示统计信息
    console.log('\n' + '='.repeat(60));
    console.log('📊 位置数据统计');
    console.log('='.repeat(60));
    
    const userCount = await prisma.user.count({
      where: {
        lastLat: { not: null },
        lastLng: { not: null },
      },
    });
    
    console.log(`✓ 有位置数据的用户: ${userCount.toLocaleString()}`);
    console.log(`✓ Redis Geo 中的用户: ${redisUpdated.toLocaleString()}`);
    
    console.log('\n🎉 位置数据生成完成！');
    console.log('\n💡 现在可以测试 Radar 功能了：');
    console.log('   1. 登陆应用');
    console.log('   2. 进入首页（Radar）');
    console.log('   3. 应该能看到附近的用户列表');
    
  } catch (error) {
    console.error('\n❌ 生成位置数据时出错:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    await redis.disconnect();
  }
}

// 运行脚本
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
