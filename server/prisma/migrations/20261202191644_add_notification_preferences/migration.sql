-- AlterTable
ALTER TABLE "User" ADD COLUMN     "budgetAlerts" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "monthlySummaries" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "transactionUpdates" BOOLEAN NOT NULL DEFAULT true;
