import { prisma } from '@/lib/prisma';

export async function resolveStoreId(storeId?: string) {
  if (typeof storeId === 'string' && storeId.trim().length > 0) {
    return storeId;
  }

  const store = await prisma.store.findFirst();
  if (!store) {
    throw new Error('No store available to associate Merchant Page with');
  }

  return store.id;
}

export async function getDefaultStoreId() {
  return resolveStoreId();
}

export async function ensurePageExists(pageId: string, storeId?: string) {
  const resolvedStoreId = await resolveStoreId(storeId);
  const page = await prisma.merchantPage.findFirst({ where: { id: pageId, storeId: resolvedStoreId } });
  if (!page) {
    throw new Error('Merchant Page not found');
  }
  return page;
}

export async function createMerchantPageRecord(name: string, storeId?: string) {
  const resolvedStoreId = await resolveStoreId(storeId);
  return prisma.merchantPage.create({
    data: {
      name,
      slug: slugifyPageName(name),
      storeId: resolvedStoreId,
      metadata: {},
      settings: {},
    },
  });
}

function slugifyPageName(name: string) {
  const normalized = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${normalized || 'merchant-page'}-${Math.random().toString(36).slice(2, 6)}`;
}
