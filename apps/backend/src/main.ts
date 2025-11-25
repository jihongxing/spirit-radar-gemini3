import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 启用全局验证管道，自动转换和验证 DTO (Enable global validation pipe)
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // 自动转换类型 (Auto-transform types)
      whitelist: true, // 移除未定义的属性 (Remove undefined properties)
      forbidNonWhitelisted: true, // 拒绝未定义的属性 (Reject undefined properties)
      transformOptions: {
        enableImplicitConversion: true, // 隐式类型转换 (Implicit type conversion)
      },
    }),
  );

  // 启用 CORS (Enable CORS)
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:8081',
      'http://127.0.0.1:8081',
      'http://localhost:8080',
      'http://127.0.0.1:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  await app.listen(process.env.PORT ?? 3000);
  console.log(
    `🚀 Server running on http://localhost:${process.env.PORT ?? 3000}`,
  );
}
bootstrap();
