import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { createQueryPerformanceMiddleware } from './db-middleware';
import { createTenantAuditMiddleware } from './tenant-guard';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

let prismaClient: PrismaClient | undefined;
let pgPool: Pool | undefined;

/**
 * Lazily initializes and returns the shared Pool instance.
 * Returns undefined if DATABASE_URL is not set (safe for build-time use).
 * No side effects at module evaluation time — prevents ProviderInitError
 * during Next.js build-time static analysis.
 */
function getPool(): Pool | undefined {
  if (pgPool) return pgPool;
  if (!process.env.DATABASE_URL) return undefined;

  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
  });
  return pgPool;
}

/**
 * Lazily initializes and returns the shared PrismaClient instance.
 * The client (and pool) are NOT created at module import time — only on first access.
 * This prevents ProviderInitError during Next.js build-time static analysis.
 */
function getPrismaClient(): PrismaClient {
  if (prismaClient) return prismaClient;

  const pool = getPool();
  const adapter = pool ? new PrismaPg(pool) : undefined;

  const client = new PrismaClient({
    adapter: adapter as any,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

  // Attach query performance middleware (slow query detection, N+1 auditing)
  client.$use(createQueryPerformanceMiddleware());

  // Attach tenant audit middleware (warns on missing tenant scope)
  client.$use(createTenantAuditMiddleware());

  prismaClient = client;
  return client;
}

/**
 * Named function export for explicit initialization.
 * Use this when you want to be explicit about when PrismaClient is created.
 * Example: const prisma = getPrisma();
 */
export function getPrisma(): PrismaClient {
  return getPrismaClient();
}

/**
 * Proxy-based default export for backward compatibility.
 * All existing `import { prisma } from '@/lib/prisma'` and `import prisma from '@/lib/prisma'`
 * continue to work without changes. The proxy lazily initializes on first property access,
 * so no Pool/PrismaClient is created at module import time.
 */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = (client as any)[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

export default prisma;