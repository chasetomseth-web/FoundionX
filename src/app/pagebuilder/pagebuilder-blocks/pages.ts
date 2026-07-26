/**
 * "Pages as blocks" — lets the block picker show existing pages (Core,
 * Template, Landing) as selectable items, same UX as picking a block.
 *
 * This can't be a static registry like BLOCK_LIBRARY/ELEMENT_LIBRARY —
 * pages are live rows (MerchantPage, per the Miastro integration), not
 * code. So this file defines the SHAPE the picker needs and a fetch
 * function signature; the actual implementation (a server action or API
 * route querying MerchantPage) is repo-specific and left for integration.
 *
 * Selecting a page in the picker does ONE of two things, both already
 * supported by PageSectionInstance:
 *   - "Embed this page's content here" -> kind: 'page-embed',
 *     embeddedPageId: <page.id>. Rendering recurses into that page's own
 *     PageSections (see renderSection in render.ts) — e.g. dropping the
 *     "Product Template" page's content into a spot on another page.
 *   - "Start from this page's HTML" -> kind: 'custom-html', customHtml:
 *     <that page's current rendered output>, letting the user fork it
 *     and edit freely without affecting the original page. This is the
 *     "within a block allow a user to input html" path applied to pages.
 */

export type PageStatus = 'Published' | 'Draft';
export type PageGroup = 'Core' | 'Template' | 'Landing Page';

export interface PageSummary {
  id: string;
  name: string;
  slug: string;
  group: PageGroup;
  status: PageStatus;
}

/**
 * Implement against your MerchantPage table, e.g.:
 *   const rows = await prisma.merchantPage.findMany({ where: { storeId } });
 *   return rows.map(r => ({ id: r.id, name: r.name, slug: r.slug,
 *     group: r.isTemplate ? 'Template' : r.isCore ? 'Core' : 'Landing Page',
 *     status: r.publishedAt ? 'Published' : 'Draft' }));
 * Sort/group in the picker UI, not here — this just returns the flat list.
 */
export type FetchPageSummaries = (storeId: string) => Promise<PageSummary[]>;
