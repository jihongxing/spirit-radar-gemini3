-- CreateTable
CREATE TABLE "UserPersona" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "emotionalTone" JSONB,
    "riskPreference" DOUBLE PRECISION,
    "impulsiveness" DOUBLE PRECISION,
    "controlNeed" DOUBLE PRECISION,
    "attachmentStyle" TEXT,
    "empathyCapacity" DOUBLE PRECISION,
    "selfPresentation" TEXT,
    "psychologicalNeeds" JSONB,
    "behavioralStability" DOUBLE PRECISION,
    "socialActivityLevel" TEXT,
    "expressionStyle" TEXT,
    "interactionPattern" JSONB,
    "socialNetworkSize" INTEGER,
    "relationshipDepth" DOUBLE PRECISION,
    "trustLevel" DOUBLE PRECISION,
    "peakActiveHours" JSONB,
    "avgSessionDuration" DOUBLE PRECISION,
    "contentInterests" TEXT[],
    "contentEngagement" DOUBLE PRECISION,
    "aestheticStyle" TEXT,
    "paymentCapability" DOUBLE PRECISION,
    "willingnessToPay" DOUBLE PRECISION,
    "discountSensitivity" DOUBLE PRECISION,
    "ltvPrediction" DOUBLE PRECISION,
    "industryTags" TEXT[],
    "skillTags" TEXT[],
    "platformSafetyIndex" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "totalLoginDays" INTEGER NOT NULL DEFAULT 0,
    "totalPosts" INTEGER NOT NULL DEFAULT 0,
    "totalLikes" INTEGER NOT NULL DEFAULT 0,
    "totalComments" INTEGER NOT NULL DEFAULT 0,
    "totalGiftsSent" INTEGER NOT NULL DEFAULT 0,
    "totalGiftsReceived" INTEGER NOT NULL DEFAULT 0,
    "avgResponseTime" DOUBLE PRECISION,
    "lastCalculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserPersona_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserPersona_userId_key" ON "UserPersona"("userId");

-- CreateIndex
CREATE INDEX "UserPersona_userId_idx" ON "UserPersona"("userId");

-- CreateIndex
CREATE INDEX "UserPersona_platformSafetyIndex_idx" ON "UserPersona"("platformSafetyIndex");

-- AddForeignKey
ALTER TABLE "UserPersona" ADD CONSTRAINT "UserPersona_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
