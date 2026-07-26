-- Add themeId to MerchantPage
ALTER TABLE "MerchantPage" ADD COLUMN IF NOT EXISTS "themeId" TEXT;

-- Add foreign key
ALTER TABLE "MerchantPage" ADD CONSTRAINT "MerchantPage_themeId_fkey"
  FOREIGN KEY ("themeId") REFERENCES "Theme"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Add index
CREATE INDEX IF NOT EXISTS "MerchantPage_themeId_idx" ON "MerchantPage"("themeId");
