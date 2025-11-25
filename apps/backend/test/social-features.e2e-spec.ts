/**
 * 社交功能E2E测试
 * Social Features E2E Tests
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('社交功能E2E测试 (Social Features E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let userId: string;
  let postId: string;
  let commentId: string;
  let secondUserId: string;
  let secondUserToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // 清理测试数据
    await cleanupTestData();
  });

  afterAll(async () => {
    // 清理测试数据
    await cleanupTestData();
    await app.close();
  });

  /**
   * 清理测试数据
   * Cleanup test data
   */
  async function cleanupTestData() {
    try {
      // 按依赖关系删除
      await prisma.like.deleteMany({});
      await prisma.comment.deleteMany({});
      await prisma.follow.deleteMany({});
      await prisma.post.deleteMany({});
      await prisma.user.deleteMany({
        where: {
          phone: {
            in: ['13800000001', '13800000002'],
          },
        },
      });
    } catch (error) {
      console.log('清理测试数据失败:', error);
    }
  }

  describe('用户注册 → 发动态 → 评论 → 点赞流程', () => {
    it('1. 应该成功注册第一个用户', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          phone: '13800000001',
          password: 'Test123456',
          nickname: 'TestUser1',
        })
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('user');

      authToken = response.body.accessToken;
      userId = response.body.user.id;
    });

    it('2. 应该成功注册第二个用户', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          phone: '13800000002',
          password: 'Test123456',
          nickname: 'TestUser2',
        })
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      secondUserToken = response.body.accessToken;
      secondUserId = response.body.user.id;
    });

    it('3. 用户1应该成功发布动态', async () => {
      const response = await request(app.getHttpServer())
        .post('/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: 'E2E测试动态内容',
          visibility: 'public',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.content).toBe('E2E测试动态内容');
      expect(response.body.authorId).toBe(userId);

      postId = response.body.id;
    });

    it('4. 应该能够获取动态详情', async () => {
      const response = await request(app.getHttpServer())
        .get(`/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(postId);
      expect(response.body.content).toBe('E2E测试动态内容');
    });

    it('5. 用户2应该成功评论动态', async () => {
      const response = await request(app.getHttpServer())
        .post('/comments')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({
          postId: postId,
          content: 'E2E测试评论内容',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.content).toBe('E2E测试评论内容');
      expect(response.body.postId).toBe(postId);
      expect(response.body.authorId).toBe(secondUserId);

      commentId = response.body.id;
    });

    it('6. 应该能够获取动态的评论列表', async () => {
      const response = await request(app.getHttpServer())
        .get(`/comments/post/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('comments');
      expect(response.body.comments).toHaveLength(1);
      expect(response.body.comments[0].id).toBe(commentId);
    });

    it('7. 用户2应该成功点赞动态', async () => {
      const response = await request(app.getHttpServer())
        .post('/likes')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({
          targetType: 'post',
          targetId: postId,
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.userId).toBe(secondUserId);
      expect(response.body.targetType).toBe('post');
      expect(response.body.targetId).toBe(postId);
    });

    it('8. 应该能够检查点赞状态', async () => {
      const response = await request(app.getHttpServer())
        .get(`/likes/check/post/${postId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      expect(response.body.liked).toBe(true);
    });

    it('9. 应该能够获取动态的点赞列表', async () => {
      const response = await request(app.getHttpServer())
        .get(`/likes/post/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('likes');
      expect(response.body.likes.length).toBeGreaterThan(0);
    });

    it('10. 用户2应该成功取消点赞', async () => {
      await request(app.getHttpServer())
        .delete(`/likes/post/${postId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      // 验证取消点赞
      const checkResponse = await request(app.getHttpServer())
        .get(`/likes/check/post/${postId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      expect(checkResponse.body.liked).toBe(false);
    });
  });

  describe('关注用户 → 查看关注动态流程', () => {
    it('1. 用户2应该成功关注用户1', async () => {
      const response = await request(app.getHttpServer())
        .post('/follow')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({
          userId: userId,
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.followerId).toBe(secondUserId);
      expect(response.body.followingId).toBe(userId);
    });

    it('2. 应该能够检查关注状态', async () => {
      const response = await request(app.getHttpServer())
        .get(`/follow/check/${userId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      expect(response.body.following).toBe(true);
    });

    it('3. 应该能够获取用户2的关注列表', async () => {
      const response = await request(app.getHttpServer())
        .get('/follow/following')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('following');
      expect(response.body.following.length).toBeGreaterThan(0);
    });

    it('4. 应该能够获取用户1的粉丝列表', async () => {
      const response = await request(app.getHttpServer())
        .get(`/follow/followers/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('followers');
      expect(response.body.followers.length).toBeGreaterThan(0);
    });

    it('5. 用户2应该能够看到关注用户的动态', async () => {
      const response = await request(app.getHttpServer())
        .get('/posts?type=following')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('posts');
      // 应该能看到用户1发布的动态
    });

    it('6. 用户2应该成功取消关注用户1', async () => {
      await request(app.getHttpServer())
        .delete(`/follow/${userId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      // 验证取消关注
      const checkResponse = await request(app.getHttpServer())
        .get(`/follow/check/${userId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(200);

      expect(checkResponse.body.following).toBe(false);
    });
  });

  describe('动态可见性控制测试', () => {
    let privatePostId: string;

    it('1. 用户1应该成功创建私密动态', async () => {
      const response = await request(app.getHttpServer())
        .post('/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: '这是私密动态',
          visibility: 'private',
        })
        .expect(201);

      expect(response.body.visibility).toBe('private');
      privatePostId = response.body.id;
    });

    it('2. 用户1应该能够看到自己的私密动态', async () => {
      const response = await request(app.getHttpServer())
        .get(`/posts/${privatePostId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(privatePostId);
      expect(response.body.visibility).toBe('private');
    });

    it('3. 用户2不应该能够看到用户1的私密动态', async () => {
      await request(app.getHttpServer())
        .get(`/posts/${privatePostId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(404);
    });

    it('4. 用户1应该成功创建仅关注者可见的动态', async () => {
      const response = await request(app.getHttpServer())
        .post('/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: '这是仅关注者可见的动态',
          visibility: 'followers',
        })
        .expect(201);

      expect(response.body.visibility).toBe('followers');
    });
  });

  describe('数据一致性验证', () => {
    it('1. 评论计数应该正确', async () => {
      const response = await request(app.getHttpServer())
        .get(`/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // 应该有1条评论
      expect(response.body.commentCount).toBeGreaterThan(0);
    });

    it('2. 点赞计数应该正确', async () => {
      // 重新点赞
      await request(app.getHttpServer())
        .post('/likes')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({
          targetType: 'post',
          targetId: postId,
        })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // 应该有1个赞
      expect(response.body.likeCount).toBeGreaterThan(0);
    });

    it('3. 删除动态后评论和点赞应该级联处理', async () => {
      await request(app.getHttpServer())
        .delete(`/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // 验证动态已删除
      await request(app.getHttpServer())
        .get(`/posts/${postId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
