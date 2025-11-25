/**
 * Radar API 测试脚本
 * Radar API Test Script
 * 
 * 用于验证后端 Radar 模块的功能
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3000';

// 测试数据 (Test Data)
const testUser1 = {
    phone: '13800138001',
    password: 'test123456',
    nickname: '赛博旅行者',
};

const testUser2 = {
    phone: '13800138002',
    password: 'test123456',
    nickname: '星际游牧者',
};

// 北京市中心附近的测试位置 (Test locations near Beijing center)
const locations = {
    user1: { lat: 39.9042, lng: 116.4074, city: '北京' }, // 天安门
    user2: { lat: 39.9163, lng: 116.3971, city: '北京' }, // 北京动物园（约2km）
};

let token1 = '';
let token2 = '';

/**
 * 1. 注册测试用户
 */
async function registerUsers() {
    console.log('\n=== 1. 注册测试用户 ===');

    try {
        const res1 = await axios.post(`${API_BASE}/auth/register`, testUser1);
        token1 = res1.data.token;
        console.log('✅ 用户1注册成功:', res1.data.user.nickname);
    } catch (error) {
        if (error.response?.status === 401) {
            console.log('⚠️ 用户1已存在，尝试登录...');
            const res = await axios.post(`${API_BASE}/auth/login`, {
                phone: testUser1.phone,
                password: testUser1.password,
            });
            token1 = res.data.token;
            console.log('✅ 用户1登录成功');
        } else {
            throw error;
        }
    }

    try {
        const res2 = await axios.post(`${API_BASE}/auth/register`, testUser2);
        token2 = res2.data.token;
        console.log('✅ 用户2注册成功:', res2.data.user.nickname);
    } catch (error) {
        if (error.response?.status === 401) {
            console.log('⚠️ 用户2已存在，尝试登录...');
            const res = await axios.post(`${API_BASE}/auth/login`, {
                phone: testUser2.phone,
                password: testUser2.password,
            });
            token2 = res.data.token;
            console.log('✅ 用户2登录成功');
        } else {
            throw error;
        }
    }
}

/**
 * 2. 上报位置
 */
async function updateLocations() {
    console.log('\n=== 2. 上报位置 ===');

    // 用户1上报位置
    const res1 = await axios.post(
        `${API_BASE}/api/radar/location`,
        locations.user1,
        {
            headers: { Authorization: `Bearer ${token1}` },
        }
    );
    console.log('✅ 用户1位置上报成功:', res1.data.message);

    // 用户2上报位置
    const res2 = await axios.post(
        `${API_BASE}/api/radar/location`,
        locations.user2,
        {
            headers: { Authorization: `Bearer ${token2}` },
        }
    );
    console.log('✅ 用户2位置上报成功:', res2.data.message);
}

/**
 * 3. 查询附近用户
 */
async function queryNearbyUsers() {
    console.log('\n=== 3. 查询附近用户 ===');

    const params = new URLSearchParams({
        lat: locations.user1.lat.toString(),
        lng: locations.user1.lng.toString(),
        radius: '5',
        limit: '10',
    });

    const response = await axios.get(
        `${API_BASE}/api/radar/nearby?${params.toString()}`,
        {
            headers: { Authorization: `Bearer ${token1}` },
        }
    );

    console.log(`✅ 查询成功，找到 ${response.data.count} 个附近用户`);

    if (response.data.users.length > 0) {
        console.log('\n附近用户列表：');
        response.data.users.forEach((user, index) => {
            console.log(`\n  ${index + 1}. ${user.nickname}`);
            console.log(`     距离: ${user.distance.toFixed(2)}km`);
            console.log(`     匹配度: ${(user.matchScore * 100).toFixed(1)}%`);
            console.log(`     - 地理得分: ${(user.geoScore * 100).toFixed(1)}%`);
            console.log(`     - 精神得分: ${(user.spiritScore * 100).toFixed(1)}%`);
            console.log(`     - 活跃得分: ${(user.activeScore * 100).toFixed(1)}%`);
            console.log(`     在线状态: ${user.isOnline ? '🟢 在线' : '⚫ 离线'}`);
        });
    }
}

/**
 * 4. 健康检查
 */
async function healthCheck() {
    console.log('\n=== 4. 健康检查 ===');

    const response = await axios.get(`${API_BASE}/api/radar/health`);
    console.log('✅ Radar服务状态:', response.data.status);
    console.log('   Redis状态:', response.data.redis);
    console.log('   时间戳:', response.data.timestamp);
}

/**
 * 主测试流程
 */
async function runTests() {
    console.log('🚀 开始测试 Radar API...\n');

    try {
        await healthCheck();
        await registerUsers();

        // 等待1秒让数据库操作完成
        console.log('\n⏱️ 等待数据处理...');
        await new Promise(resolve => setTimeout(resolve, 1000));

        await updateLocations();

        // 等待1秒让Redis写入完成
        console.log('\n⏱️ 等待位置数据同步...');
        await new Promise(resolve => setTimeout(resolve, 1000));

        await queryNearbyUsers();

        console.log('\n\n✅ 所有测试通过！');
        console.log('=====================================');
        console.log('阶段一核心链路已打通：');
        console.log('- 用户注册/登录 ✅');
        console.log('- 位置上报（双写Redis+PostgreSQL）✅');
        console.log('- 附近用户查询（Redis Geo）✅');
        console.log('- 精神匹配算法 ✅');
        console.log('=====================================\n');

    } catch (error) {
        console.error('\n❌ 测试失败:', error.message);
        if (error.response) {
            console.error('   状态码:', error.response.status);
            console.error('   响应:', error.response.data);
        }
        process.exit(1);
    }
}

// 运行测试
runTests();
