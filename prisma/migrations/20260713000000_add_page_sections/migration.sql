-- CreateTable
CREATE TABLE "PageSection" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    "merchantPageId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "templateId" TEXT,
    "fieldValues" JSONB,
    "customHtml" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageSection_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PageSection" ADD CONSTRAINT "PageSection_merchantPageId_fkey" FOREIGN KEY ("merchantPageId") REFERENCES "MerchantPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "PageSection_merchantPageId_order_idx" ON "PageSection"("merchantPageId", "order");
