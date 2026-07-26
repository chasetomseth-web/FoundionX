-- Add embeddedPageId to PageSection for page-embed kind
ALTER TABLE "PageSection" ADD COLUMN IF NOT EXISTS "embeddedPageId" TEXT;
