-- CreateTable
CREATE TABLE "ProcessingJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "templateName" TEXT NOT NULL,
    "templateSize" INTEGER NOT NULL,
    "sourceFileNames" TEXT NOT NULL,
    "sourceFilesSizes" TEXT NOT NULL,
    "placeholders" TEXT NOT NULL,
    "extractedData" TEXT NOT NULL,
    "openrouterModel" TEXT NOT NULL,
    "tokensUsed" INTEGER NOT NULL DEFAULT 0,
    "cost" REAL NOT NULL DEFAULT 0.0,
    "status" TEXT NOT NULL,
    "errorMessage" TEXT,
    "outputFileName" TEXT,
    "outputSize" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);

-- CreateTable
CREATE TABLE "ExportLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "exportType" TEXT NOT NULL,
    "recordCount" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "ProcessingJob_sessionId_idx" ON "ProcessingJob"("sessionId");

-- CreateIndex
CREATE INDEX "ProcessingJob_createdAt_idx" ON "ProcessingJob"("createdAt");

-- CreateIndex
CREATE INDEX "ExportLog_sessionId_idx" ON "ExportLog"("sessionId");
