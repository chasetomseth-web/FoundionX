'use client';

import { useEffect, useState } from 'react';
import type { PageSummary } from '../pages';

/**
 * "Pages" tab in the block picker. Fetches the live page list (Core/
 * Template/Landing) via the injected `fetchPages` prop — wire this to
 * your MerchantPage API route at integration time (see pages.ts).
 * Selecting a page offers both actions described in pages.ts: embed
 * live, or fork as editable custom HTML.
 */
export function PagePicker({
  fetchPages,
  onEmbedPage,
  onForkAsHtml,
}: {
  fetchPages: () => Promise<PageSummary[]>;
  onEmbedPage: (page: PageSummary) => void;
  onForkAsHtml: (page: PageSummary) => void;
}) {
  const [pages, setPages] = useState<PageSummary[] | null>(null);

  useEffect(() => {
    fetchPages().then(setPages);
  }, [fetchPages]);

  if (!pages) return <div className="p-6 text-sm text-slate-500">Loading pages…</div>;

  const groups: Record<string, PageSummary[]> = {};
  for (const p of pages) {
    groups[p.group] = groups[p.group] ?? [];
    groups[p.group].push(p);
  }

  return (
    <div className="p-4 space-y-6 overflow-y-auto max-h-[500px]">
      {Object.entries(groups).map(([group, items]) => (
        <div key={group}>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{group}</h3>
          <div className="space-y-2">
            {items.map((page) => (
              <div key={page.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-slate-900">{page.name}</p>
                  <p className="text-xs text-slate-500">{page.slug} · {page.status}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onEmbedPage(page)} className="text-xs font-medium text-slate-700 hover:text-slate-900">Embed</button>
                  <button onClick={() => onForkAsHtml(page)} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">Edit as HTML</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
