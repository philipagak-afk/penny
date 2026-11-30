/*
  Warnings:

  - A unique constraint covering the columns `[userId,category,month,year]` on the table `Budget` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `category` to the `Budget` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Budget" ADD COLUMN     "category" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Budget_userId_category_month_year_key" ON "Budget"("userId", "category", "month", "year");
