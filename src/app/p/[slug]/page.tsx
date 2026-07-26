import { prisma } from '@/lib/prisma';
import type { BlockType } from '@/lib/merchant-pages/types';
import { renderTree } from '@/lib/merchant-pages/renderTree';
import PublishedPageHtml from '@/components/merchant-pages/PublishedPageHtml';
import { PageRendererWithCycleDetection } from '@/app/pagebuilder/pagebuilder-embed-render';
import { renderSection } from '@/app/pagebuilder/pagebuilder-blocks/render';
import { prefetchPageSectionsMap, collectEmbeddedPageIds } from '@/app/pagebuilder/pagebuilder-embed-resolver';
import PagebuilderRuntime from '@/app/pagebuilder/pagebuilder-blocks/components/PagebuilderRuntime';
import { buildThemeCss } from '@/app/pagebuilder/pagebuilder-blocks/theme';
import { buildInstanceStyleCss } from '@/app/pagebuilder/pagebuilder-blocks/render';
import type { PageSectionInstance } from '@/app/pagebuilder/pagebuilder-blocks/types';

export const dynamic = 'force-dynamic';

interface PageParams {
  params: Promise<{ slug: string }>;
}

export default async function PublishedMerchantPage({ params }: PageParams) {
  const { slug } = await params;

  // MerchantPage slugs are stored with a leading slash (e.g. "/t", "/checkout").
  // The dynamic route segment [slug] captures the path without it, so normalize
  // before querying. Try the raw slug first for any non-pagebuilder routes that
  // might share this handler, then fall back to the slash-prefixed variant.
  const normalizedSlug = slug.startsWith('/') ? slug : `/${slug}`;
  const reverseSlug = slug.startsWith('/') ? slug.slice(1) : slug;

  // Handle legal pages from integration_settings
  if (slug === 'terms' || slug === 'privacy') {
    const { createClient } = await import('@/lib/supabase/server');
    const supabase = await createClient();
    
    const { data: legalSettings } = await supabase
      .from('integration_settings')
      .select('*')
      .eq('provider', 'legal_pages')
      .single();
      
    const content = slug === 'terms' 
      ? (legalSettings?.credentials as { terms?: string; privacy?: string })?.terms 
      : (legalSettings?.credentials as { terms?: string; privacy?: string })?.privacy;
      
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4">
        <div className="mx-auto max-w-4xl bg-white rounded-lg p-8 shadow-lg">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">
            {slug === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
          </h1>
          <div className="prose prose-slate max-w-none">
            {content ? (
              <div className="whitespace-pre-wrap">{content}</div>
            ) : (
              <p className="text-slate-600">No content available. Please configure this page in Settings.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const publishedPage = await prisma.publishedPage.findUnique({ where: { slug: normalizedSlug } });

  if (publishedPage) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-3xl bg-white p-8 shadow-lg">
          <PublishedPageHtml html={publishedPage.html} css={publishedPage.css} />
        </div>
      </div>
    );
  }

  const page = await prisma.merchantPage.findFirst({ where: { slug: normalizedSlug, status: 'published' } });

  if (!page) {
    return <div className="min-h-screen bg-slate-50 py-20 text-center text-slate-700">Published page not found.</div>;
  }

  // Load theme tokens if the page has a themeId
  let themeTokens: Record<string, string> | null = null;
  if (page.themeId) {
    const theme = await prisma.theme.findUnique({ where: { id: page.themeId } });
    if (theme) themeTokens = theme.tokens as Record<string, string>;
  }
  const themeCss = buildThemeCss(themeTokens);

  // Page sections (block system) take precedence. Fall back to the legacy
  // merchantPageBlocks render only for pages not yet migrated to sections.
  const rawSections = await prisma.pageSection.findMany({
    where: { merchantPageId: page.id },
    orderBy: { order: 'asc' },
  });
  const sections: PageSectionInstance[] = rawSections.map((s) => ({
    id: s.id,
    order: s.order,
    kind: s.kind as PageSectionInstance['kind'],
    templateId: s.templateId ?? undefined,
    fieldValues: (s.fieldValues as Record<string, string>) ?? undefined,
    customHtml: s.customHtml ?? undefined,
    embeddedPageId: s.embeddedPageId ?? undefined,
    children: (s.children as Record<string, any> | undefined) ?? undefined,
    styleValues: (s.styleValues as Record<string, string> | undefined) ?? undefined,
    componentTree: (s.componentTree as any) ?? undefined,
  }));

  // Build instance-level style CSS from section styleValues
  const instanceStyleCss = sections.map((s) => buildInstanceStyleCss(s.id, s.styleValues)).filter(Boolean).join('\n');

  const rawBlocks = await prisma.merchantPageBlock.findMany({ where: { pageId: page.id }, orderBy: { order: 'asc' } });
  const blocks = rawBlocks.map((block) => ({
    ...block,
    type: block.type as BlockType,
    createdAt: block.createdAt.toISOString(),
    updatedAt: block.updatedAt.toISOString(),
  }));

  // ── Pre-fetch all sections for cycle-safe rendering ────────────────
  // renderSection() from render.ts expects a synchronous
  // resolveEmbeddedPage callback. Since fetching from the DB is async,
  // we pre-fetch all reachable sections into a Map before rendering,
  // then build a cycle-safe sync closure from the Map.
  const embeddedPageIds = collectEmbeddedPageIds(sections);
  const sectionsMap = await prefetchPageSectionsMap(
    embeddedPageIds,
    async (pageId: string) => {
      const rows = await prisma.pageSection.findMany({
        where: { merchantPageId: pageId },
        orderBy: { order: 'asc' },
      });
      return rows.map((s) => ({
        id: s.id,
        order: s.order,
        kind: s.kind as PageSectionInstance['kind'],
        templateId: s.templateId ?? undefined,
        fieldValues: (s.fieldValues as Record<string, string>) ?? undefined,
        customHtml: s.customHtml ?? undefined,
        embeddedPageId: s.embeddedPageId ?? undefined,
        children: (s.children as Record<string, any> | undefined) ?? undefined,
        styleValues: (s.styleValues as Record<string, string> | undefined) ?? undefined,
        componentTree: (s.componentTree as any) ?? undefined,
      }));
    }
  );
  const sectionsMapObj = Object.fromEntries(sectionsMap);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white p-8 shadow-lg">
        <header className="mb-10 border-b border-slate-200 pb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Published Merchant Page</p>
          <h1 className="mt-3 text-4xl font-semibold text-slate-900">{page.name}</h1>
          <p className="mt-3 text-slate-600">This page is live and powered by the Merchant Pages funnel builder.</p>
        </header>
        {sections.length > 0 ? (
          <PageRendererWithCycleDetection sections={sections} sectionsMap={sectionsMapObj} themeCss={themeCss} instanceStyleCss={instanceStyleCss} />
        ) : (
          <div>{renderTree(blocks)}</div>
        )}
        {/* Shared client runtime for countdown/tabs/progress — mounted once. */}
        <PagebuilderRuntime />
      </div>
    </main>
  );
}
