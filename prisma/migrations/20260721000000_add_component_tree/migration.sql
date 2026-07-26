-- Add componentTree Json column to PageSection for Stage A component-tree model
ALTER TABLE "PageSection" ADD COLUMN IF NOT EXISTS "componentTree" JSONB;
