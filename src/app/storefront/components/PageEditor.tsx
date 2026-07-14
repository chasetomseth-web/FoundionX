'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Check, Plus, Trash2, X, ArrowUp, ArrowDown, Code, Eye } from 'lucide-react';
import { BlockPicker } from '@/app/pagebuilder/pagebuilder-blocks/components/BlockPicker';
import { CustomHtmlEditor } from '@/app/pagebuilder/pagebuilder-blocks/components/CustomHtmlEditor';
import { PageRenderer } from '@/app/pagebuilder/pagebuilder-blocks/components/BlockRenderer';
import PagebuilderRuntime from '@/app/pagebuilder/pagebuilder-blocks/components/PagebuilderRuntime';
import { getBlockById } from '@/app/pagebuilder/pagebuilder-blocks';
import type { PageSectionInstance, BlockTemplate } from '@/app/pagebuilder/pagebuilder-blocks/types';

interface PageEditorProps {
  page: {
    id: string;
    name: string;
    slug: string;
    type: string;
    html: string;
    css?: string | null;
    isPublished: boolean;
    status: string;
    isCore: boolean;
  };
  onBack: () => void;
  onSaved: () => void;
}

// ============================================================
// PAGE EDITOR COMPONENT (block-based)
// ============================================================

export default function PageEditor({ page, onBack, onSaved }: PageEditorProps) {
  const [sections, setSections] = useState<PageSectionInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showHtml, setShowHtml] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections`);
      const data = await res.json();
      setSections(data.sections ?? []);
    } catch {
      setError('Failed to load sections');
    } finally {
      setLoading(false);
    }
  }, [page.id]);

  useEffect(() => { loadSections(); }, [loadSections]);

  const createSection = useCallback(async (payload: Record<string, unknown>) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? 'Failed to add section');
      }
      await loadSections();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add section');
    } finally {
      setSaving(false);
    }
  }, [page.id, loadSections]);

  const handleSelectTemplate = (block: BlockTemplate) => {
    setShowPicker(false);
    createSection({ kind: 'template', templateId: block.id, fieldValues: {} });
  };

  const handleCustomHtmlSave = (html: string) => {
    setShowHtml(false);
    createSection({ kind: 'custom-html', customHtml: html });
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setSections((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setError('Failed to delete section');
    }
  };

  const patchOrder = async (id: string, order: number) => {
    try {
      await fetch(`/api/pagebuilder/pages/${page.id}/sections/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });
    } catch {
      setError('Failed to reorder section');
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const reordered = [...sections];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const next = reordered.map((s, i) => ({ ...s, order: i }));
    setSections(next);
    await Promise.all([
      patchOrder(next[target].id, next[target].order),
      patchOrder(next[index].id, next[index].order),
    ]);
  };

  const handlePublish = async (publish: boolean) => {
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: publish }),
      });
      if (res.ok) {
        onSaved();
        onBack();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to publish');
      }
    } catch {
      alert('Failed to update status');
    }
  };

  const sectionLabel = (s: PageSectionInstance): string => {
    if (s.kind === 'custom-html') return 'Custom HTML';
    return getBlockById(s.templateId ?? '')?.name ?? s.templateId ?? 'Template';
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Header */}
      <div className="shrink-0 bg-card border-b border-border px-4 py-3 flex items-center gap-4">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={14} />
          Back to Pagebuilder
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-600 text-foreground truncate">{page.name}</p>
          <p className="text-[10px] text-muted-foreground">{page.slug} · {page.type}</p>
        </div>
        <div className="flex items-center gap-3">
          {saving && (
            <span className="text-[10px] text-primary flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Saving...
            </span>
          )}
          <button
            onClick={() => setShowPicker(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-500 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus size={12} /> Insert Block
          </button>
          <button
            onClick={() => handlePublish(!page.isPublished)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-500 transition-colors ${
              page.isPublished
                ? 'bg-success-bg text-success border border-success/20 hover:bg-success/20'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            <Check size={12} />
            {page.isPublished ? 'Published' : 'Publish'}
          </button>
        </div>
      </div>

      {error && (
        <div className="shrink-0 bg-danger-bg border-b border-danger/20 px-4 py-2 text-xs text-danger flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)}><X size={14} /></button>
        </div>
      )}

      {/* Editor Body */}
      <div className="flex-1 flex min-h-0">
        {/* Left: Section list */}
        <div className="w-72 shrink-0 flex flex-col border-r border-border bg-muted/30">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <Code size={12} className="text-muted-foreground" />
            <span className="text-xs font-500 text-foreground">Sections</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{sections.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <button
              onClick={() => setShowPicker(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-500 border border-dashed border-border rounded-lg hover:bg-background hover:border-primary/40 transition-colors text-muted-foreground"
            >
              <Plus size={12} /> Template Block
            </button>
            <button
              onClick={() => setShowHtml(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-500 border border-dashed border-border rounded-lg hover:bg-background hover:border-primary/40 transition-colors text-muted-foreground"
            >
              <Code size={12} /> Custom HTML
            </button>

            {loading ? (
              <p className="text-xs text-muted-foreground text-center py-6">Loading sections…</p>
            ) : sections.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">No sections yet. Insert a block or custom HTML above.</p>
            ) : (
              sections.map((s, i) => (
                <div key={s.id} className="bg-background border border-border rounded-lg p-2.5 flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-600 text-foreground truncate">{sectionLabel(s)}</p>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-500 border ${
                      s.kind === 'custom-html'
                        ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                        : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                    }`}>{s.kind}</span>
                  </div>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30" title="Move up">
                      <ArrowUp size={12} />
                    </button>
                    <button onClick={() => move(i, 1)} disabled={i === sections.length - 1} className="p-1 rounded text-muted-foreground hover:text-foreground disabled:opacity-30" title="Move down">
                      <ArrowDown size={12} />
                    </button>
                    <button onClick={() => handleDelete(s.id)} className="p-1 rounded text-muted-foreground hover:text-danger transition-colors" title="Delete">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Live canvas — renders the page's PageSection rows, once,
            with the shared client runtime mounted exactly once at the root. */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
            <Eye size={12} className="text-muted-foreground" />
            <span className="text-xs font-500 text-muted-foreground">Live Preview</span>
          </div>
          <div className="flex-1 bg-white relative overflow-y-auto">
            <PageRenderer sections={sections} />
            <PagebuilderRuntime />
          </div>
        </div>
      </div>

      {/* Block picker modal */}
      {showPicker && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowPicker(false)} />
          <div className="relative bg-card border border-border rounded-xl shadow-xl p-5 w-full max-w-3xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-600 text-foreground">Insert a block</p>
              <button onClick={() => setShowPicker(false)} className="p-1 rounded hover:bg-muted"><X size={16} /></button>
            </div>
            <BlockPicker onSelectTemplate={handleSelectTemplate} onSelectCustomHtml={() => { setShowPicker(false); setShowHtml(true); }} />
          </div>
        </div>
      )}

      {/* Custom HTML editor modal */}
      {showHtml && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowHtml(false)} />
          <div className="relative bg-card border border-border rounded-xl shadow-xl p-5 w-full max-w-4xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-600 text-foreground">Custom HTML section</p>
              <button onClick={() => setShowHtml(false)} className="p-1 rounded hover:bg-muted"><X size={16} /></button>
            </div>
            <CustomHtmlEditor onSave={handleCustomHtmlSave} />
          </div>
        </div>
      )}
    </div>
  );
}
