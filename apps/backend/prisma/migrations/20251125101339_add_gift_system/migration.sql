/*
  Warnings:

  - You are about to drop the column `giftName` on the `Gift` table. All the data in the column will be lost.
  - You are about to drop the column `giftPrice` on the `Gift` table. All the data in the column will be lost.
  - You are about to drop the column `giftType` on the `Gift` table. All the data in the column will be lost.
  - You are about to drop the column `isResonance` on the `Gift` table. All the data in the column will be lost.
  - You are about to drop the column `receiverId` on the `Gift` table. All the data in the column will be lost.
  - You are about to drop the column `senderId` on the `Gift` table. All the data in the column will be lost.
  - Added the required column `category` to the `Gift` table without a default value. This is not possible if the table is not empty.
  - Added the required column `emoji` to the `Gift` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Gift` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `Gift` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Gift` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Gift" DROP CONSTRAINT "Gift_receiverId_fkey";

-- DropForeignKey
ALTER TABLE "Gift" DROP CONSTRAINT "Gift_senderId_fkey";

-- DropIndex
DROP INDEX "Gift_createdAt_idx";

-- DropIndex
DROP INDEX "Gift_receiverId_idx";

-- DropIndex
DROP INDEX "Gift_senderId_idx";

-- AlterTable
ALTER TABLE "Gift" DROP COLUMN "giftName",
DROP COLUMN "giftPrice",
DROP COLUMN "giftType",
DROP COLUMN "isResonance",
DROP COLUMN "receiverId",
DROP COLUMN "senderId",
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "emoji" TEXT NOT NULL,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "price" INTEGER NOT NULL,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "coinBalance" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "GiftTransaction" (
    "id" TEXT NOT NULL,
    "giftId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "totalPrice" INTEGER NOT NULL,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GiftTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GiftTransaction_senderId_idx" ON "GiftTransaction"("senderId");

-- CreateIndex
CREATE INDEX "GiftTransaction_receiverId_idx" ON "GiftTransaction"("receiverId");

-- CreateIndex
CREATE INDEX "GiftTransaction_giftId_idx" ON "GiftTransaction"("giftId");

-- CreateIndex
CREATE INDEX "GiftTransaction_createdAt_idx" ON "GiftTransaction"("createdAt");

-- CreateIndex
CREATE INDEX "Gift_sortOrder_idx" ON "Gift"("sortOrder");

-- CreateIndex
CREATE INDEX "Gift_isActive_idx" ON "Gift"("isActive");

-- AddForeignKey
ALTER TABLE "GiftTransaction" ADD CONSTRAINT "GiftTransaction_giftId_fkey" FOREIGN KEY ("giftId") REFERENCES "Gift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftTransaction" ADD CONSTRAINT "GiftTransaction_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftTransaction" ADD CONSTRAINT "GiftTransaction_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
