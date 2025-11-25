/**
 * PostService 安全增强示例
 * PostService Security Enhancement Example
 *
 * 展示如何在PostService中应用安全措施
 * Demonstrates how to apply security measures in PostService
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SensitiveWordFilter } from '../common/security/sensitive-word.filter';
import { InputSanitizer } from '../common/security/input-sanitizer';
import { LogFactory } from '../common/factories/LogFactory';
import { ExceptionFactory } from '../common/factories/ExceptionFactory';
import { CreatePostDto } from './dto';

/**
 * 安全增强的PostService示例
 * Security-enhanced PostService example
 *
 * 在实际应用中，需要将这些安全措施集成到现有的PostService中
 * In production, integrate these security measures into existing PostService
 */
@Injectable()
export class PostServiceSecurityExample {
  private readonly logger: ReturnType<LogFactory['createChild']>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly logFactory: LogFactory,
    private readonly exceptionFactory: ExceptionFactory,
    private readonly sensitiveWordFilter: SensitiveWordFilter,
    private readonly inputSanitizer: InputSanitizer,
  ) {
    this.logger = this.logFactory.createChild('PostServiceSecurityExample');
  }

  /**
   * 创建动态 - 带安全增强
   * Create post - with security enhancement
   */
  async createPostWithSecurity(authorId: string, dto: CreatePostDto) {
    const startTime = Date.now();

    // 步骤1: 输入消毒 - 防止XSS和SQL注入
    // Step 1: Input sanitization - Prevent XSS and SQL injection
    if (dto.content) {
      dto.content = this.inputSanitizer.sanitizeText(
        dto.content,
        2000, // 最大长度 (Max length)
      );
    }

    // 步骤2: 敏感词检测和过滤
    // Step 2: Sensitive word detection and filtering
    if (dto.content) {
      const validation = this.sensitiveWordFilter.validateText(dto.content);

      if (!validation.valid) {
        // 记录安全事件 (Log security event)
        this.logger.security('SENSITIVE_WORD_DETECTED', authorId, {
          detectedWords: validation.detectedWords,
          originalText: dto.content.substring(0, 50), // 只记录前50个字符
        });

        // 选项1: 拒绝发布 (Option 1: Reject posting)
        throw this.exceptionFactory.businessError(
          'SENSITIVE_CONTENT',
          `内容包含敏感词: ${validation.detectedWords.join(', ')}`,
        );

        // 选项2: 自动过滤敏感词后发布 (Option 2: Auto filter and post)
        // dto.content = validation.filteredText;
        // this.logger.warn('Sensitive words filtered', {
        //   userId: authorId,
        //   detectedWords: validation.detectedWords,
        // });
      }
    }

    // 步骤3: 验证媒体URL安全性
    // Step 3: Validate media URL security
    if (dto.mediaUrls && dto.mediaUrls.length > 0) {
      for (const url of dto.mediaUrls) {
        if (!this.inputSanitizer.isValidUrl(url)) {
          this.logger.security('INVALID_URL_DETECTED', authorId, {
            url: url.substring(0, 100),
          });

          throw this.exceptionFactory.invalidParameter(
            'mediaUrls',
            'Invalid or unsafe URL detected',
          );
        }
      }
    }

    // 步骤4: 内容长度验证
    // Step 4: Content length validation
    if (dto.content && dto.content.length > 2000) {
      throw this.exceptionFactory.invalidParameter(
        'content',
        'Content exceeds maximum length of 2000 characters',
      );
    }

    // 步骤5: 创建动态（正常流程）
    // Step 5: Create post (normal flow)
    try {
      const post = await this.prisma.post.create({
        data: {
          authorId,
          content: dto.content,
          mediaUrls: dto.mediaUrls || [],
          mediaType: dto.mediaType,
          visibility: dto.visibility || 'public',
        },
        include: {
          author: {
            select: {
              id: true,
              nickname: true,
              avatar: true,
              vipLevel: true,
            },
          },
        },
      });

      // 记录业务日志 (Log business event)
      this.logger.business('post_created', authorId, {
        postId: post.id,
        contentLength: dto.content?.length || 0,
        mediaCount: dto.mediaUrls?.length || 0,
        visibility: post.visibility,
      });

      // 记录性能 (Log performance)
      this.logger.performance(
        'createPostWithSecurity',
        Date.now() - startTime,
        {
          postId: post.id,
        },
      );

      return post;
    } catch (error) {
      this.logger.error(
        'Failed to create post with security',
        (error as Error).stack,
        { userId: authorId },
      );
      throw this.exceptionFactory.databaseError();
    }
  }

  /**
   * 更新动态内容 - 带安全增强
   * Update post content - with security enhancement
   */
  async updatePostWithSecurity(
    userId: string,
    postId: string,
    newContent: string,
  ) {
    // 输入消毒 (Input sanitization)
    const sanitizedContent = this.inputSanitizer.sanitizeText(newContent, 2000);

    // 敏感词检测 (Sensitive word detection)
    const validation = this.sensitiveWordFilter.validateText(sanitizedContent);

    if (!validation.valid) {
      this.logger.security('SENSITIVE_WORD_DETECTED', userId, {
        postId,
        detectedWords: validation.detectedWords,
      });

      throw this.exceptionFactory.businessError(
        'SENSITIVE_CONTENT',
        `内容包含敏感词: ${validation.detectedWords.join(', ')}`,
      );
    }

    // 验证权限 (Verify permission)
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true, isDeleted: true },
    });

    if (!post) {
      throw this.exceptionFactory.notFound('post');
    }

    if (post.isDeleted) {
      throw this.exceptionFactory.businessError(
        'POST_DELETED',
        'Cannot update deleted post',
      );
    }

    if (post.authorId !== userId) {
      throw this.exceptionFactory.unauthorized(
        'You can only update your own posts',
      );
    }

    // 更新内容 (Update content)
    const updatedPost = await this.prisma.post.update({
      where: { id: postId },
      data: { content: sanitizedContent },
    });

    this.logger.business('post_updated', userId, {
      postId,
      contentLength: sanitizedContent.length,
    });

    return updatedPost;
  }
}

/**
 * 集成指南 Integration Guide
 * =====================================
 *
 * 1. 在现有的PostService中添加依赖注入:
 *    Add dependency injection in existing PostService:
 *
 *    constructor(
 *      // ... existing dependencies
 *      private readonly sensitiveWordFilter: SensitiveWordFilter,
 *      private readonly inputSanitizer: InputSanitizer,
 *    ) {}
 *
 * 2. 在createPost方法中添加安全检查:
 *    Add security checks in createPost method:
 *
 *    async createPost(authorId: string, dto: CreatePostDto) {
 *      // 消毒输入
 *      if (dto.content) {
 *        dto.content = this.inputSanitizer.sanitizeText(dto.content, 2000);
 *      }
 *
 *      // 敏感词检测
 *      if (dto.content) {
 *        const validation = this.sensitiveWordFilter.validateText(dto.content);
 *        if (!validation.valid) {
 *          throw this.exceptionFactory.businessError(
 *            'SENSITIVE_CONTENT',
 *            `内容包含敏感词: ${validation.detectedWords.join(', ')}`
 *          );
 *        }
 *      }
 *
 *      // ... 继续正常的创建流程
 *    }
 *
 * 3. 同样的安全措施应该应用到:
 *    Apply same security measures to:
 *    - CommentService (评论服务)
 *    - UserService (用户服务 - nickname, bio等)
 *    - 所有接受用户输入的地方 (All places accepting user input)
 */
