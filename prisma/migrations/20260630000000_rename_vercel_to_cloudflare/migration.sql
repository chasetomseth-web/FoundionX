-- Rename vercelDomainId column to cloudflareRecordId for Cloudflare migration
ALTER TABLE "Domain" RENAME COLUMN "vercelDomainId" TO "cloudflareRecordId";