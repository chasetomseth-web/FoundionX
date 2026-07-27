/**
 * Test data helper for pagebuilder E2E tests.
 *
 * Creates a test page with N sections directly via API, reusing the
 * backend's auth bypass (getAuthFromRequest returns a hardcoded owner
 * session in dev, so no real auth cookies are needed for API calls).
 *
 * The sections are created from known block template IDs.
 */

const API_BASE = 'http://localhost:4028';

// Minimal inline type — avoids importing from Next.js path alias
export interface PageSectionInstance {
  id: string;
  order: number;
  kind: string;
  templateId?: string;
  fieldValues?: Record<string, string>;
  customHtml?: string;
  embeddedPageId?: string;
  children?: Record<string, PageSectionInstance[]>;
  styleValues?: Record<string, string>;
  componentTree?: unknown;
}

// Known block IDs from the codebase — these are stable blocks
// Found by reading src/app/pagebuilder/pagebuilder-blocks/blocks/*.ts
export const BLOCK_IDS = {
  header: 'header-01-centered-hero',
  features: 'features-01-icon-grid',
  footer: 'footer-01-simple',
  cta: 'cta-01-centered',
  content: 'content-01-image-text-split',
  pricing: 'pricing-01-three-tier',
  testimonials: 'testimonials-01-grid',
} as const;

export interface TestPage {
  id: string;
  name: string;
  slug: string;
  sectionIds: string[];
}

/**
 * Creates a new test merchant page via the API.
 * Returns the page ID and the IDs of the created sections.
 */
export async function createTestPage(
  name: string = `E2E Test Page ${Date.now()}`,
  templateBlockIds: string[] = [BLOCK_IDS.header, BLOCK_IDS.features, BLOCK_IDS.footer]
): Promise<TestPage> {
  // 1. Create the page
  const pageRes = await fetch(`${API_BASE}/api/pagebuilder/pages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      slug: `e2e-test-${Date.now()}`,
      type: 'storefront',
    }),
  });

  if (!pageRes.ok) {
    const text = await pageRes.text();
    throw new Error(`Failed to create test page: ${pageRes.status} ${text}`);
  }

  const pageData = await pageRes.json();
  const pageId = pageData.page?.id ?? pageData.id;
  const pageSlug = pageData.page?.slug ?? pageData.slug;

  // 2. Create sections
  const sectionIds: string[] = [];
  for (let i = 0; i < templateBlockIds.length; i++) {
    const blockId = templateBlockIds[i];
    const sectionRes = await fetch(`${API_BASE}/api/pagebuilder/pages/${pageId}/sections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'template',
        templateId: blockId,
        fieldValues: {},
      }),
    });

    if (!sectionRes.ok) {
      const text = await sectionRes.text();
      console.warn(`Failed to create section ${i} (${blockId}): ${sectionRes.status} ${text}`);
      continue;
    }

    const sectionData = await sectionRes.json();
    sectionIds.push(sectionData.section?.id ?? sectionData.id);
  }

  console.log(`✅ Created test page "${name}" (${pageId}) with ${sectionIds.length} sections`);

  return {
    id: pageId,
    name,
    slug: pageSlug ?? `e2e-test-${Date.now()}`,
    sectionIds,
  };
}

/**
 * Fetches the current section list for a page (sorted by order).
 */
export async function getPageSections(pageId: string): Promise<PageSectionInstance[]> {
  const res = await fetch(`${API_BASE}/api/pagebuilder/pages/${pageId}/sections`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch sections: ${res.status}`);
  const data = await res.json();
  return (data.sections ?? []).sort((a: PageSectionInstance, b: PageSectionInstance) => a.order - b.order);
}

/**
 * Deletes a test page and its sections (for cleanup).
 */
export async function deleteTestPage(pageId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/pagebuilder/pages/${pageId}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    console.warn(`Failed to delete test page ${pageId}: ${res.status}`);
  } else {
    console.log(`🗑️  Deleted test page ${pageId}`);
  }
}

/**
 * Utility: gets the section label from its data.
 */
export function getSectionLabel(section: PageSectionInstance): string {
  if (section.kind === 'custom-html') return 'Custom HTML';
  if (section.kind === 'page-embed') return `Embed: ${section.embeddedPageId ?? 'unknown'}`;
  // The section doesn't carry the template name directly — use templateId
  // We just use templateId as label since that's what the UI shows
  return section.templateId ?? section.kind;
}

/**
 * Dispatches a native dblclick event to an element via page.evaluate.
 * Use this instead of Playwright's .dblclick() for React synthetic handlers.
 */
export async function nativeDblclick(page: any, selector: string): Promise<void> {
  await page.evaluate((sel: string) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return;
    el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
  }, selector);
  await page.waitForTimeout(300);
}

