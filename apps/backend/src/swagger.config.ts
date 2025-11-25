/**
 * Swagger API文档配置
 * Swagger API Documentation Configuration
 *
 * 提供完整的OpenAPI 3.0规范文档
 * Provide complete OpenAPI 3.0 specification documentation
 */

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

/**
 * 配置Swagger文档
 * Configure Swagger documentation
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Spirit Radar API')
    .setDescription(
      `
# Spirit Radar - 千万级LBS社交应用API文档

## 概述
Spirit Radar是一个高性能、高可用的LBS社交应用后端系统，支持千万级用户并发访问。

## 核心功能
- 🎯 **动态发布** - 支持图文、视频、位置等多种内容类型
- 💬 **评论互动** - 多级评论、点赞、@提及
- 👥 **社交关系** - 关注、粉丝、好友系统
- 📍 **LBS定位** - 基于地理位置的内容推荐
- 🔐 **安全防护** - 敏感词过滤、速率限制、内容审核

## 技术特性
- ⚡ **高性能** - P95响应时间 < 200ms
- 🔒 **高安全** - JWT认证、CSRF防护、SQL注入防护
- 📊 **可观测** - Prometheus监控、Grafana可视化
- 🚀 **高可用** - 99.9%+可用性保证

## 认证方式
使用JWT Bearer Token进行认证。获取Token后，在请求头中添加：
\`\`\`
Authorization: Bearer <your-token>
\`\`\`
    `,
    )
    .setVersion('1.0.0')
    .setContact(
      'Spirit Radar Team',
      'https://spirit-radar.com',
      'support@spirit-radar.com',
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    // JWT认证配置 (JWT authentication configuration)
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: '输入JWT Token (Enter JWT Token)',
        in: 'header',
      },
      'JWT-auth',
    )
    // API标签分类 (API tag categories)
    .addTag('认证 (Auth)', '用户认证相关接口')
    .addTag('用户 (User)', '用户信息管理')
    .addTag('动态 (Post)', '动态发布和管理')
    .addTag('评论 (Comment)', '评论功能')
    .addTag('点赞 (Like)', '点赞功能')
    .addTag('关注 (Follow)', '关注/粉丝功能')
    .addTag('监控 (Monitoring)', '系统监控和健康检查')
    .addTag('管理 (Admin)', '管理员功能')
    // 添加服务器配置 (Add server configuration)
    .addServer('http://localhost:3000', '开发环境')
    .addServer('https://api.spirit-radar.com', '生产环境')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    // 深度扫描 (Deep scan)
    deepScanRoutes: true,
    // 操作ID生成器 (Operation ID generator)
    operationIdFactory: (controllerKey: string, methodKey: string) =>
      `${controllerKey}_${methodKey}`,
  });

  // 设置Swagger UI (Setup Swagger UI)
  SwaggerModule.setup('api/docs', app, document, {
    // 自定义CSS (Custom CSS)
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info { margin: 30px 0 }
      .swagger-ui .scheme-container { margin: 20px 0 }
    `,
    // 自定义网站图标 (Custom favicon)
    customfavIcon: '/favicon.ico',
    // 自定义网站标题 (Custom site title)
    customSiteTitle: 'Spirit Radar API Documentation',
    // 启用搜索 (Enable search)
    swaggerOptions: {
      persistAuthorization: true, // 保持认证状态
      displayRequestDuration: true, // 显示请求时长
      filter: true, // 启用过滤
      showExtensions: true,
      showCommonExtensions: true,
      docExpansion: 'list', // 默认展开级别：list, full, none
      defaultModelsExpandDepth: 3, // 模型展开深度
      defaultModelExpandDepth: 3,
    },
  });

  console.log('📚 Swagger文档已启动: http://localhost:3000/api/docs');
}
