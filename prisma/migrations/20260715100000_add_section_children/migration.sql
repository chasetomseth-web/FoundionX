-- Add children Json column to PageSection for slot children
ALTER TABLE "PageSection" ADD COLUMN IF NOT EXISTS "children" JSONB;
