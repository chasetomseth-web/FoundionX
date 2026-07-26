-- Add styleValues Json column to PageSection for per-instance style overrides
ALTER TABLE "PageSection" ADD COLUMN IF NOT EXISTS "styleValues" JSONB DEFAULT '{}';
