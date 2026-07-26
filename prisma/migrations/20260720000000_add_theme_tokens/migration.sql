-- Create Theme table
CREATE TABLE IF NOT EXISTS "Theme" (
  id TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL UNIQUE,
  tokens JSONB NOT NULL DEFAULT '{}',
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "Theme_name_idx" ON "Theme"("name");

-- Add themeId to Page
ALTER TABLE "Page" ADD COLUMN IF NOT EXISTS "themeId" TEXT;

-- Add foreign key (IF NOT EXISTS is not supported for ADD CONSTRAINT in PostgreSQL)
ALTER TABLE "Page" ADD CONSTRAINT "Page_themeId_fkey"
  FOREIGN KEY ("themeId") REFERENCES "Theme"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Add index (IF NOT EXISTS is not supported for CREATE INDEX in this PostgreSQL version)
CREATE INDEX IF NOT EXISTS "Page_themeId_idx" ON "Page"("themeId");
