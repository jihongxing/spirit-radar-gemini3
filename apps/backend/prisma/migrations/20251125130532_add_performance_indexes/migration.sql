-- DropIndex
DROP INDEX "Comment_authorId_idx";

-- DropIndex
DROP INDEX "Comment_createdAt_idx";

-- DropIndex
DROP INDEX "Comment_postId_idx";

-- DropIndex
DROP INDEX "Comment_replyToId_idx";

-- DropIndex
DROP INDEX "Follow_followerId_idx";

-- DropIndex
DROP INDEX "Follow_followingId_idx";

-- DropIndex
DROP INDEX "Like_targetType_targetId_idx";

-- DropIndex
DROP INDEX "Like_userId_idx";

-- DropIndex
DROP INDEX "Post_createdAt_idx";

-- CreateIndex
CREATE INDEX "Comment_postId_isDeleted_createdAt_idx" ON "Comment"("postId", "isDeleted", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Comment_authorId_createdAt_idx" ON "Comment"("authorId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Comment_replyToId_isDeleted_createdAt_idx" ON "Comment"("replyToId", "isDeleted", "createdAt");

-- CreateIndex
CREATE INDEX "Comment_postId_replyToId_idx" ON "Comment"("postId", "replyToId");

-- CreateIndex
CREATE INDEX "Follow_followerId_createdAt_idx" ON "Follow"("followerId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Follow_followingId_createdAt_idx" ON "Follow"("followingId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Follow_followerId_followingId_idx" ON "Follow"("followerId", "followingId");

-- CreateIndex
CREATE INDEX "Like_targetType_targetId_createdAt_idx" ON "Like"("targetType", "targetId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Like_userId_createdAt_idx" ON "Like"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Like_targetId_targetType_idx" ON "Like"("targetId", "targetType");

-- CreateIndex
CREATE INDEX "Post_createdAt_idx" ON "Post"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "Post_authorId_createdAt_idx" ON "Post"("authorId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Post_visibility_isDeleted_createdAt_idx" ON "Post"("visibility", "isDeleted", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Post_isDeleted_createdAt_idx" ON "Post"("isDeleted", "createdAt" DESC);
