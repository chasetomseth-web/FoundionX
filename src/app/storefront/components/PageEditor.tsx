'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ArrowLeft, Check, Plus, Trash2, X, Code, Eye, Palette, Monitor, Tablet, Smartphone, EyeOff, GripVertical, Layers, LayoutGrid, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { BlockPicker } from '@/app/pagebuilder/pagebuilder-blocks/components/BlockPicker';
import { CustomHtmlEditor } from '@/app/pagebuilder/pagebuilder-blocks/components/CustomHtmlEditor';
import { ElementPicker } from '@/app/pagebuilder/pagebuilder-blocks/components/ElementPicker';
import { PropertiesPanel } from '@/app/pagebuilder/pagebuilder-blocks/components/PropertiesPanel';
import { StylePanel } from '@/app/pagebuilder/pagebuilder-blocks/components/StylePanel';
import { InteractiveCanvas, type SelectionPath } from '@/app/pagebuilder/pagebuilder-embed-render';
import { prefetchPageSectionsMap, collectEmbeddedPageIds, createCycleSafeResolver } from '@/app/pagebuilder/pagebuilder-embed-resolver';
import { renderSection, buildInstanceStyleCss, sanitizeCustomHtml } from '@/app/pagebuilder/pagebuilder-blocks/render';
import { updateNodeStyles, updateNodeContent, getNodeEffectiveStyles, findNodeById } from '@/app/pagebuilder/pagebuilder-blocks/component-tree/tree-utils';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent, DragOverlay } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import PagebuilderRuntime from '@/app/pagebuilder/pagebuilder-blocks/components/PagebuilderRuntime';
import { getBlockById } from '@/app/pagebuilder/pagebuilder-blocks';
import { getElementById } from '@/app/pagebuilder/pagebuilder-elements';
import { PagePicker } from '@/app/pagebuilder/pagebuilder-blocks/components/PagePicker';
import { buildThemeCss, type Theme } from '@/app/pagebuilder/pagebuilder-blocks/theme';
import type { PageSectionInstance, EditableField, BlockTemplate, InstanceStyle } from '@/app/pagebuilder/pagebuilder-blocks/types';
import type { ComponentNode } from '@/app/pagebuilder/pagebuilder-blocks/component-tree/types';
import type { PageSummary } from '@/app/pagebuilder/pagebuilder-blocks/pages';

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
    themeId?: string | null;
    theme?: Theme | null;
  };
  onBack?: () => void;
  onSaved?: () => void;
}

// ── Helpers ────────────────────────────────────────────────────────────

function resolveTemplateFields(templateId: string): EditableField[] {
  return (
    getBlockById(templateId)?.editableFields ??
    getElementById(templateId)?.editableFields ??
    []
  );
}

function childId(): string {
  return `child_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// =====================================================================
// PAGE EDITOR COMPONENT (block-based, with interactive canvas)
// =====================================================================

export default function PageEditor({ page, onBack, onSaved }: PageEditorProps) {
  const handleBack = onBack ?? (() => {});
  const handleSaved = onSaved ?? (() => {});
  const [sections, setSections] = useState<PageSectionInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTab, setPickerTab] = useState<'blocks' | 'pages'>('blocks');
  const [showHtml, setShowHtml] = useState(false);
  const [forkedHtml, setForkedHtml] = useState('');
  const [error, setError] = useState<string | null>(null);

  // ── Selection state ────────────────────────────────────────────────
  const [selectedPath, setSelectedPath] = useState<SelectionPath | null>(null);
  const [showElementPicker, setShowElementPicker] = useState(false);
  const [slotTarget, setSlotTarget] = useState<{ sectionId: string; slotKey: string } | null>(null);
  const [styleTab, setStyleTab] = useState<'content' | 'style' | 'code'>('content');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [railPanel, setRailPanel] = useState<string | null>('layers');

  // ── Theme state ────────────────────────────────────────────────────
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loadingThemes, setLoadingThemes] = useState(true);

  const loadThemes = useCallback(async () => {
    setLoadingThemes(true);
    try {
      const res = await fetch('/api/pagebuilder/themes');
      const data = await res.json();
      setThemes(data.themes ?? []);
    } catch {
      // non-critical; theme picker will show empty
    } finally {
      setLoadingThemes(false);
    }
  }, []);

  useEffect(() => { loadThemes(); }, [loadThemes]);

  const themeCss = useMemo(() => {
    // Prefer the server-passed theme object if available; otherwise fall back
    // to the locally loaded themes list matched by themeId.
    const tokens = page.theme?.tokens
      ?? (page.themeId ? themes.find((t) => t.id === page.themeId)?.tokens : undefined)
      ?? null;
    return buildThemeCss(tokens);
  }, [page.theme?.tokens, page.themeId, themes]);

  const instanceStyleCss = useMemo(
    () => sections.map((s) => buildInstanceStyleCss(s.id, s.styleValues)).filter(Boolean).join('\n'),
    [sections]
  );

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections`, { cache: 'no-store' });
      const data = await res.json();
      setSections(data.sections ?? []);
    } catch {
      setError('Failed to load sections');
    } finally {
      setLoading(false);
    }
  }, [page.id]);

  useEffect(() => { loadSections(); }, [loadSections]);

  // ── Pre-fetch sections for cycle-safe rendering ────────────────────
  const [sectionsMap, setSectionsMap] = useState<Map<string, PageSectionInstance[]> | null>(null);

  useEffect(() => {
    const embeddedPageIds = collectEmbeddedPageIds(sections);
    if (embeddedPageIds.length === 0) {
      setSectionsMap(new Map());
      return;
    }
    let cancelled = false;
    prefetchPageSectionsMap(embeddedPageIds, async (pageId: string) => {
      const res = await fetch(`/api/pagebuilder/pages/${pageId}/sections`);
      if (!res.ok) return undefined;
      const data = await res.json();
      return data.sections ?? [];
    }).then((map) => {
      if (!cancelled) setSectionsMap(map);
    });
    return () => { cancelled = true; };
  }, [sections]);

  const resolveEmbeddedPage = useMemo(
    () => createCycleSafeResolver(sectionsMap ?? new Map()),
    [sectionsMap]
  );

  // ── API calls ──────────────────────────────────────────────────────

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

  const patchSection = useCallback(async (
    sectionId: string,
    payload: Record<string, unknown>
  ) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to update section');
      await loadSections();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update section');
    } finally {
      setSaving(false);
    }
  }, [page.id, loadSections]);

  const deleteSection = useCallback(async (sectionId: string) => {
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete');
      setSections((prev) => prev.filter((s) => s.id !== sectionId));
      setSelectedPath((prev) => prev?.sectionId === sectionId ? null : prev);
    } catch {
      setError('Failed to delete section');
    }
  }, [page.id]);

  // ── Handlers ───────────────────────────────────────────────────────

  const handleSelectTemplate = (block: BlockTemplate) => {
    setShowPicker(false);
    setPickerTab('blocks');
    createSection({ kind: 'template', templateId: block.id, fieldValues: {} });
  };

  const handleEmbedPage = (targetPage: PageSummary) => {
    setShowPicker(false);
    setPickerTab('blocks');
    createSection({ kind: 'page-embed', embeddedPageId: targetPage.id });
  };

  const handleForkAsHtml = async (targetPage: PageSummary) => {
    setShowPicker(false);
    setPickerTab('blocks');
    try {
      const res = await fetch(`/api/pagebuilder/pages/${targetPage.id}/sections`);
      const data = await res.json();
      const targetSections: PageSectionInstance[] = data.sections ?? [];
      const html = targetSections.map((s) => renderSection(s)).join('\n');
      setForkedHtml(html);
      setShowHtml(true);
    } catch {
      setError('Failed to load page content for fork');
    }
  };

  const handleCustomHtmlSave = (html: string) => {
    setShowHtml(false);
    createSection({ kind: 'custom-html', customHtml: html });
  };

  const handleDeleteSection = async (id: string) => {
    await deleteSection(id);
  };

  const patchOrder = async (id: string, order: number) => {
    await patchSection(id, { order });
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    await reorderSections(index, target);
  };

  const reorderSections = async (fromIndex: number, toIndex: number) => {
    const reordered = arrayMove(sections, fromIndex, toIndex);
    const next = reordered.map((s, i) => ({ ...s, order: i }));
    setSections(next);

    const oldOrders = new Map(sections.map(s => [s.id, s.order]));
    const changed = next.filter(s => s.order !== oldOrders.get(s.id));

    await Promise.all(
      changed.map(s =>
        fetch(`/api/pagebuilder/pages/${page.id}/sections/${s.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: s.order }),
        })
      )
    );
    await loadSections();
  };

  const handlePublish = async (publish: boolean) => {
    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: publish }),
      });
      if (res.ok) { handleSaved(); handleBack(); }
      else {
        const data = await res.json();
        alert(data.error || 'Failed to publish');
      }
    } catch {
      alert('Failed to update status');
    }
  };

  const fetchPageSummaries = async (): Promise<PageSummary[]> => {
    const res = await fetch('/api/pagebuilder/pages/summaries');
    const data = await res.json();
    return data.summaries ?? [];
  };

  const sectionLabel = (s: PageSectionInstance): string => {
    if (s.kind === 'custom-html') return 'Custom HTML';
    if (s.kind === 'page-embed') return `Embed: ${s.embeddedPageId ?? 'unknown'}`;
    return getBlockById(s.templateId ?? '')?.name ?? s.templateId ?? 'Template';
  };

  // ── Selection details for PropertiesPanel ──────────────────────────

  const selectedSection = useMemo(() => {
    if (!selectedPath) return null;
    return sections.find((s) => s.id === selectedPath.sectionId) ?? null;
  }, [selectedPath, sections]);

  const selectedInstance = useMemo((): {
    instance: PageSectionInstance;
    fields: EditableField[];
    parentSectionId?: string;
    slotKey?: string;
    nodeId?: string;
  } | null => {
    if (!selectedPath) return null;
    const parent = sections.find((s) => s.id === selectedPath.sectionId);
    if (!parent) return null;

    // Top-level section selected
    if (!selectedPath.childPath) {
      return {
        instance: parent,
        fields: resolveTemplateFields(parent.templateId ?? ''),
        nodeId: selectedPath.nodeId,
      };
    }

    // Child inside a slot selected
    const [slotKey, childId] = selectedPath.childPath;
    const child = parent.children?.[slotKey]?.find((c) => c.id === childId);
    if (!child) return null;
    return {
      instance: child,
      fields: resolveTemplateFields(child.templateId ?? ''),
      parentSectionId: parent.id,
      slotKey,
      nodeId: selectedPath.nodeId,
    };
  }, [selectedPath, sections]);

  const selectedNodeStyles = useMemo(() => {
    if (!selectedPath?.nodeId) return {};
    const section = sections.find((s) => s.id === selectedPath.sectionId);
    const tree = section?.componentTree as ComponentNode | undefined;
    if (!tree) return {};
    return getNodeEffectiveStyles(tree, selectedPath.nodeId, viewport);
  }, [selectedPath, sections, viewport]);

  // ── Optimistic field-edit state ────────────────────────────────────
  // Tracks debounce timers keyed by instance id so we can cancel/replace
  // rapid keystrokes without spamming PATCH requests.
  const debounceTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  // Pre-edit snapshots keyed by instance id — used to revert on failure.
  const preEditSnapshots = useRef<Map<string, { fieldValues: Record<string, string>; customHtml?: string; componentTree?: unknown; children?: Record<string, PageSectionInstance[]> }>>(new Map());

  // ── PropertiesPanel handlers ───────────────────────────────────────

  const handleFieldChange = useCallback((nextValues: Record<string, string>) => {
    if (!selectedInstance || !selectedPath) return;

    const { instance, parentSectionId, slotKey } = selectedInstance;
    const sectionId = instance.id;
    const currentValues = instance.fieldValues ?? {};

    // ── 1. Optimistic local update (immediate) ────────────────────────
    // Save pre-edit snapshot before mutating, so we can revert on failure.
    preEditSnapshots.current.set(sectionId, {
      fieldValues: { ...currentValues },
      children: parentSectionId && slotKey
        ? sections.find((s) => s.id === parentSectionId)?.children
        : undefined,
    });

    if (!parentSectionId) {
      // Top-level section: update fieldValues in local state immediately
      setSections((prev) => prev.map((s) =>
        s.id === sectionId ? { ...s, fieldValues: nextValues } : s
      ));
    } else if (slotKey) {
      // Child inside a slot: update parent's children[slotKey] in local state immediately
      setSections((prev) => prev.map((s) => {
        if (s.id !== parentSectionId) return s;
        const updatedChildren = { ...(s.children ?? {}) };
        const slotChildren = [...(updatedChildren[slotKey] ?? [])];
        const idx = slotChildren.findIndex((c) => c.id === sectionId);
        if (idx === -1) return s;
        slotChildren[idx] = { ...slotChildren[idx], fieldValues: nextValues };
        updatedChildren[slotKey] = slotChildren;
        return { ...s, children: updatedChildren };
      }));
    }

    // ── 2. Debounced PATCH (450ms after last keystroke) ──────────────
    // Cancel any pending PATCH for this instance — we only want to send
    // the latest value once the user pauses typing.
    const existing = debounceTimers.current.get(sectionId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      debounceTimers.current.delete(sectionId);
      try {
        let res: Response;
        if (!parentSectionId) {
          // Top-level: PATCH fieldValues directly on the section
          res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fieldValues: nextValues }),
          });
        } else if (slotKey) {
          // Child in slot: PATCH parent's children blob with updated child
          const parentSections = sections.map((s) => {
            if (s.id !== parentSectionId) return s;
            const updatedChildren = { ...(s.children ?? {}) };
            const slotChildren = [...(updatedChildren[slotKey] ?? []).map((c) =>
              c.id === sectionId ? { ...c, fieldValues: nextValues } : c
            )];
            updatedChildren[slotKey] = slotChildren;
            return { ...s, children: updatedChildren };
          });
          const parent = parentSections.find((s) => s.id === parentSectionId);
          res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${parentSectionId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ children: parent?.children ?? {} }),
          });
        } else {
          return;
        }

        if (!res.ok) throw new Error('Failed to save');

        // ── 3. Reconcile with server response ────────────────────────
        // The server may have sanitized the value (HTML-escape, blocked
        // javascript:/data: URL → #, richtext allowlist, etc.). We must
        // update local state to what the server actually stored, not
        // leave the raw optimistic value in place.
        const data = await res.json();
        const serverSection = data.section;
        if (serverSection) {
          setSections((prev) => prev.map((s) => {
            if (!parentSectionId && s.id === sectionId) {
              return { ...s, fieldValues: serverSection.fieldValues ?? {} };
            }
            if (parentSectionId && slotKey && s.id === parentSectionId) {
              const updatedChildren = { ...(s.children ?? {}) };
              const slotChildren = [...(updatedChildren[slotKey] ?? [])];
              const idx = slotChildren.findIndex((c) => c.id === sectionId);
              if (idx !== -1) {
                slotChildren[idx] = { ...slotChildren[idx], fieldValues: serverSection.fieldValues ?? {} };
                updatedChildren[slotKey] = slotChildren;
              }
              return { ...s, children: updatedChildren };
            }
            return s;
          }));
        }
      } catch (err: unknown) {
        // ── 4. Revert on failure ─────────────────────────────────────
        const snapshot = preEditSnapshots.current.get(sectionId);
        if (snapshot) {
          setSections((prev) => prev.map((s) => {
            if (!parentSectionId && s.id === sectionId) {
              return { ...s, fieldValues: snapshot.fieldValues };
            }
            if (parentSectionId && slotKey && s.id === parentSectionId) {
              return { ...s, children: snapshot.children };
            }
            return s;
          }));
          preEditSnapshots.current.delete(sectionId);
        }
        toast.error(err instanceof Error ? err.message : 'Failed to save changes');
      }
    }, 450);

    debounceTimers.current.set(sectionId, timer);
  }, [selectedInstance, selectedPath, sections, page.id, patchSection]);

  const handleDeleteInstance = useCallback(() => {
    if (!selectedInstance || !selectedPath) return;

    const { instance, parentSectionId, slotKey } = selectedInstance;

    if (!parentSectionId) {
      // Top-level section: DELETE
      deleteSection(instance.id);
      return;
    }

    if (!slotKey) return;

    // Child inside a slot: remove from parent's children[slotKey]
    setSections((prev) => prev.map((s) => {
      if (s.id !== parentSectionId) return s;
      const updatedChildren = { ...(s.children ?? {}) };
      const slotChildren = (updatedChildren[slotKey] ?? []).filter((c) => c.id !== instance.id);
      if (slotChildren.length === 0) {
        delete updatedChildren[slotKey];
      } else {
        updatedChildren[slotKey] = slotChildren;
      }
      return { ...s, children: updatedChildren };
    }));

    const updatedSections = sections.map((s) => {
      if (s.id !== parentSectionId) return s;
      const updatedChildren = { ...(s.children ?? {}) };
      const slotChildren = (updatedChildren[slotKey] ?? []).filter((c) => c.id !== instance.id);
      if (slotChildren.length === 0) {
        delete updatedChildren[slotKey];
      } else {
        updatedChildren[slotKey] = slotChildren;
      }
      return { ...s, children: updatedChildren };
    });
    const parent = updatedSections.find((s) => s.id === parentSectionId);
    if (parent?.children) {
      patchSection(parentSectionId, { children: parent.children });
    } else {
      patchSection(parentSectionId, { children: {} });
    }
    setSelectedPath(null);
  }, [selectedInstance, selectedPath, sections, deleteSection, patchSection]);

  const handleStyleValuesChange = useCallback((nextStyle: InstanceStyle) => {
    if (!selectedInstance || !selectedPath) return;
    const { instance, parentSectionId, slotKey, nodeId } = selectedInstance;
    const sectionId = instance.id;

    // Node-level selection: write into componentTree node styles
    if (nodeId) {
      const section = sections.find((s) => s.id === sectionId);
      const tree = section?.componentTree as ComponentNode | undefined;
      if (!tree) return;

      preEditSnapshots.current.set(sectionId, {
        fieldValues: instance.fieldValues ?? {},
        customHtml: instance.customHtml,
        componentTree: tree,
        children: parentSectionId && slotKey
          ? sections.find((s) => s.id === parentSectionId)?.children
          : undefined,
      });

      const stylePatch = Object.fromEntries(
        Object.entries(nextStyle).filter(([, v]) => v !== undefined)
      ) as ComponentNode['styles'];
      const updatedTree = updateNodeStyles(tree, nodeId, stylePatch, viewport);

      setSections((prev) => prev.map((s) => {
        if (s.id !== sectionId) return s;
        return { ...s, componentTree: updatedTree };
      }));

      const existing = debounceTimers.current.get(sectionId);
      if (existing) clearTimeout(existing);

      const timer = setTimeout(async () => {
        debounceTimers.current.delete(sectionId);
        try {
          const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ componentTree: updatedTree }),
          });
          if (!res.ok) throw new Error('Failed to save');

          const data = await res.json();
          const serverSection = data.section;
          if (serverSection) {
            setSections((prev) => prev.map((s) => {
              if (s.id === sectionId) {
                return { ...s, componentTree: serverSection.componentTree ?? s.componentTree };
              }
              return s;
            }));
          }
        } catch (err: unknown) {
          const snapshot = preEditSnapshots.current.get(sectionId);
          if (snapshot) {
            setSections((prev) => prev.map((s) => {
              if (s.id === sectionId) {
                return { ...s, componentTree: (snapshot as any).componentTree ?? s.componentTree };
              }
              return s;
            }));
            preEditSnapshots.current.delete(sectionId);
          }
          toast.error(err instanceof Error ? err.message : 'Failed to save changes');
        }
      }, 450);

      debounceTimers.current.set(sectionId, timer);
      return;
    }

    // Section-level selection: existing behavior unchanged
    const sectionIdForSection = sectionId;
    if (!parentSectionId) {
      setSections((prev) => prev.map((s) =>
        s.id === sectionIdForSection ? { ...s, styleValues: nextStyle } : s
      ));
    } else if (slotKey) {
      setSections((prev) => prev.map((s) => {
        if (s.id !== parentSectionId) return s;
        const updatedChildren = { ...(s.children ?? {}) };
        const slotChildren = [...(updatedChildren[slotKey] ?? [])];
        const idx = slotChildren.findIndex((c) => c.id === sectionIdForSection);
        if (idx === -1) return s;
        slotChildren[idx] = { ...slotChildren[idx], styleValues: nextStyle };
        updatedChildren[slotKey] = slotChildren;
        return { ...s, children: updatedChildren };
      }));
    }

    const existing = debounceTimers.current.get(sectionIdForSection);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      debounceTimers.current.delete(sectionIdForSection);
      try {
        if (!parentSectionId) {
          await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionIdForSection}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ styleValues: nextStyle }),
          });
        } else if (slotKey) {
          const parentSections = sections.map((s) => {
            if (s.id !== parentSectionId) return s;
            const updatedChildren = { ...(s.children ?? {}) };
            const slotChildren = [...(updatedChildren[slotKey] ?? []).map((c) =>
              c.id === sectionIdForSection ? { ...c, styleValues: nextStyle } : c
            )];
            updatedChildren[slotKey] = slotChildren;
            return { ...s, children: updatedChildren };
          });
          const parent = parentSections.find((s) => s.id === parentSectionId);
          await fetch(`/api/pagebuilder/pages/${page.id}/sections/${parentSectionId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ children: parent?.children ?? {} }),
          });
        }
      } catch {
        toast.error('Failed to save style changes');
      }
    }, 450);

    debounceTimers.current.set(sectionIdForSection, timer);
  }, [selectedInstance, selectedPath, sections, page.id, viewport]);

  const getSectionHtml = (instance: PageSectionInstance): string => {
    if (instance.kind === 'custom-html') {
      return instance.customHtml ?? '';
    }
    const tree = instance.componentTree as { type?: string; content?: string } | undefined;
    if (tree?.type === 'legacy-html-block') {
      return tree.content ?? '';
    }
    return '';
  };

  const handleCodeChange = useCallback((nextHtml: string) => {
    if (!selectedInstance || !selectedPath) return;

    const { instance, parentSectionId, slotKey } = selectedInstance;
    const sectionId = instance.id;
    const currentHtml = getSectionHtml(instance);

    preEditSnapshots.current.set(sectionId, {
      fieldValues: instance.fieldValues ?? {},
      customHtml: instance.customHtml,
      componentTree: instance.componentTree,
      children: parentSectionId && slotKey
        ? sections.find((s) => s.id === parentSectionId)?.children
        : undefined,
    });

    if (!parentSectionId) {
      setSections((prev) => prev.map((s) => {
        if (s.id !== sectionId) return s;
        if (s.kind === 'custom-html') {
          return { ...s, customHtml: nextHtml };
        }
        const tree = (s.componentTree ?? {}) as Record<string, unknown>;
        return { ...s, componentTree: { ...tree, content: nextHtml } };
      }));
    } else if (slotKey) {
      setSections((prev) => prev.map((s) => {
        if (s.id !== parentSectionId) return s;
        const updatedChildren = { ...(s.children ?? {}) };
        const slotChildren = [...(updatedChildren[slotKey] ?? [])];
        const idx = slotChildren.findIndex((c) => c.id === sectionId);
        if (idx === -1) return s;
        if (slotChildren[idx].kind === 'custom-html') {
          slotChildren[idx] = { ...slotChildren[idx], customHtml: nextHtml };
        } else {
          const tree = (slotChildren[idx].componentTree ?? {}) as Record<string, unknown>;
          slotChildren[idx] = { ...slotChildren[idx], componentTree: { ...tree, content: nextHtml } };
        }
        updatedChildren[slotKey] = slotChildren;
        return { ...s, children: updatedChildren };
      }));
    }

    const existing = debounceTimers.current.get(sectionId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      debounceTimers.current.delete(sectionId);
      try {
        let res: Response;
        if (!parentSectionId) {
          if (instance.kind === 'custom-html') {
            res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ customHtml: nextHtml }),
            });
          } else {
            const tree = (instance.componentTree ?? {}) as Record<string, unknown>;
            res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ componentTree: { ...tree, content: nextHtml } }),
            });
          }
        } else if (slotKey) {
          const parentSections = sections.map((s) => {
            if (s.id !== parentSectionId) return s;
            const updatedChildren = { ...(s.children ?? {}) };
            const slotChildren = [...(updatedChildren[slotKey] ?? []).map((c) => {
              if (c.id !== sectionId) return c;
              if (c.kind === 'custom-html') {
                return { ...c, customHtml: nextHtml };
              }
              const tree = (c.componentTree ?? {}) as Record<string, unknown>;
              return { ...c, componentTree: { ...tree, content: nextHtml } };
            })];
            updatedChildren[slotKey] = slotChildren;
            return { ...s, children: updatedChildren };
          });
          const parent = parentSections.find((s) => s.id === parentSectionId);
          res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${parentSectionId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ children: parent?.children ?? {} }),
          });
        } else {
          return;
        }

        if (!res.ok) throw new Error('Failed to save');

        const data = await res.json();
        const serverSection = data.section;
        if (serverSection) {
          setSections((prev) => prev.map((s) => {
            if (!parentSectionId && s.id === sectionId) {
              if (s.kind === 'custom-html') {
                return { ...s, customHtml: serverSection.customHtml ?? '' };
              }
              return { ...s, componentTree: serverSection.componentTree ?? s.componentTree };
            }
            if (parentSectionId && slotKey && s.id === parentSectionId) {
              const updatedChildren = { ...(s.children ?? {}) };
              const slotChildren = [...(updatedChildren[slotKey] ?? [])];
              const idx = slotChildren.findIndex((c) => c.id === sectionId);
              if (idx !== -1) {
                const sc = serverSection as { customHtml?: string; componentTree?: unknown };
                if (slotChildren[idx].kind === 'custom-html') {
                  slotChildren[idx] = { ...slotChildren[idx], customHtml: sc.customHtml ?? '' };
                } else {
                  slotChildren[idx] = { ...slotChildren[idx], componentTree: sc.componentTree ?? slotChildren[idx].componentTree };
                }
                updatedChildren[slotKey] = slotChildren;
              }
              return { ...s, children: updatedChildren };
            }
            return s;
          }));
        }
      } catch (err: unknown) {
        const snapshot = preEditSnapshots.current.get(sectionId);
        if (snapshot) {
          setSections((prev) => prev.map((s) => {
            if (!parentSectionId && s.id === sectionId) {
              if (s.kind === 'custom-html') {
                return { ...s, customHtml: (snapshot as any).customHtml ?? '' };
              }
              return { ...s, componentTree: (snapshot as any).componentTree ?? s.componentTree };
            }
            if (parentSectionId && slotKey && s.id === parentSectionId) {
              const updatedChildren = { ...(s.children ?? {}) };
              const slotChildren = [...(updatedChildren[slotKey] ?? []).map((c) => {
                if (c.id !== sectionId) return c;
                const sn = snapshot as { customHtml?: string; componentTree?: unknown };
                if (c.kind === 'custom-html') {
                  return { ...c, customHtml: sn.customHtml ?? '' };
                }
                return { ...c, componentTree: sn.componentTree ?? c.componentTree };
              })];
              updatedChildren[slotKey] = slotChildren;
              return { ...s, children: updatedChildren };
            }
            return s;
          }));
          preEditSnapshots.current.delete(sectionId);
        }
        toast.error(err instanceof Error ? err.message : 'Failed to save changes');
      }
    }, 450);

    debounceTimers.current.set(sectionId, timer);
  }, [selectedInstance, selectedPath, sections, page.id, patchSection]);

  const applyFieldValuesOptimistic = useCallback((
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    nextValues: Record<string, string>
  ) => {
    if (!parentSectionId) {
      setSections((prev) => prev.map((s) =>
        s.id === sectionId ? { ...s, fieldValues: nextValues } : s
      ));
    } else if (slotKey) {
      setSections((prev) => prev.map((s) => {
        if (s.id !== parentSectionId) return s;
        const updatedChildren = { ...(s.children ?? {}) };
        const slotChildren = [...(updatedChildren[slotKey] ?? [])];
        const idx = slotChildren.findIndex((c) => c.id === sectionId);
        if (idx === -1) return s;
        slotChildren[idx] = { ...slotChildren[idx], fieldValues: nextValues };
        updatedChildren[slotKey] = slotChildren;
        return { ...s, children: updatedChildren };
      }));
    }
  }, [setSections]);

  const patchFieldValues = useCallback(async (
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    nextValues: Record<string, string>
  ) => {
    if (!parentSectionId) {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fieldValues: nextValues }),
      });
      if (!res.ok) throw new Error('Failed to save');
      const data = await res.json();
      const serverSection = data.section;
      if (serverSection) {
        setSections((prev) => prev.map((s) =>
          s.id === sectionId ? { ...s, fieldValues: serverSection.fieldValues ?? {} } : s
        ));
      }
    } else if (slotKey) {
      const parentSections = sections.map((s) => {
        if (s.id !== parentSectionId) return s;
        const updatedChildren = { ...(s.children ?? {}) };
        const slotChildren = [...(updatedChildren[slotKey] ?? []).map((c) =>
          c.id === sectionId ? { ...c, fieldValues: nextValues } : c
        )];
        updatedChildren[slotKey] = slotChildren;
        return { ...s, children: updatedChildren };
      });
      const parent = parentSections.find((s) => s.id === parentSectionId);
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${parentSectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ children: parent?.children ?? {} }),
      });
      if (!res.ok) throw new Error('Failed to save');
      const data = await res.json();
      const serverSection = data.section;
      if (serverSection && serverSection.children) {
        setSections((prev) => prev.map((s) => {
          if (s.id !== parentSectionId) return s;
          const updatedChildren = { ...(s.children ?? {}) };
          const slotChildren = [...(updatedChildren[slotKey] ?? [])];
          const idx = slotChildren.findIndex((c) => c.id === sectionId);
          if (idx !== -1) {
            slotChildren[idx] = { ...slotChildren[idx], fieldValues: serverSection.children[slotKey]?.[idx]?.fieldValues ?? slotChildren[idx].fieldValues };
            updatedChildren[slotKey] = slotChildren;
          }
          return { ...s, children: updatedChildren };
        }));
      }
    }
  }, [sections, page.id, setSections]);

  const handleInlineFieldChange = useCallback(async (
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    fieldKey: string,
    newValue: string
  ) => {
    if (parentSectionId && !slotKey) return;

    const instance = parentSectionId
      ? sections.find(s => s.id === parentSectionId)?.children?.[slotKey!]?.find(c => c.id === sectionId)
      : sections.find(s => s.id === sectionId);

    if (!instance) return;

    const currentValues = instance.fieldValues ?? {};
    const nextValues = { ...currentValues, [fieldKey]: newValue };
    const snapshotKey = sectionId;

    preEditSnapshots.current.set(snapshotKey, {
      fieldValues: { ...currentValues },
      children: parentSectionId && slotKey
        ? sections.find((s) => s.id === parentSectionId)?.children
        : undefined,
    });

    applyFieldValuesOptimistic(sectionId, parentSectionId, slotKey, nextValues);

    const existing = debounceTimers.current.get(snapshotKey);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      debounceTimers.current.delete(snapshotKey);
      try {
        await patchFieldValues(sectionId, parentSectionId, slotKey, nextValues);
      } catch (err: unknown) {
        const snapshot = preEditSnapshots.current.get(snapshotKey);
        if (snapshot) {
          setSections((prev) => prev.map((s) => {
            if (!parentSectionId && s.id === sectionId) {
              return { ...s, fieldValues: snapshot.fieldValues };
            }
            if (parentSectionId && slotKey && s.id === parentSectionId) {
              return { ...s, children: snapshot.children };
            }
            return s;
          }));
        }
        toast.error(err instanceof Error ? err.message : 'Failed to save inline edit');
      }
    }, 450);

    debounceTimers.current.set(snapshotKey, timer);
  }, [sections, applyFieldValuesOptimistic, patchFieldValues]);

  const handleInlineNodeContentChange = useCallback((
    sectionId: string,
    nodeId: string,
    newContent: string
  ) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section || !section.componentTree) return;

    const tree = section.componentTree as ComponentNode;
    const sanitized = sanitizeCustomHtml(newContent);
    const updatedTree = updateNodeContent(tree, nodeId, sanitized);

    preEditSnapshots.current.set(sectionId, {
      fieldValues: section.fieldValues ?? {},
      componentTree: section.componentTree,
    });

    setSections((prev) => prev.map((s) =>
      s.id === sectionId ? { ...s, componentTree: updatedTree } : s
    ));

    const existing = debounceTimers.current.get(sectionId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      debounceTimers.current.delete(sectionId);
      try {
        const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections/${sectionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ componentTree: updatedTree }),
        });
        if (!res.ok) throw new Error('Failed to save');

        const data = await res.json();
        const serverSection = data.section;
        if (serverSection?.componentTree) {
          setSections((prev) => prev.map((s) =>
            s.id === sectionId ? { ...s, componentTree: serverSection.componentTree } : s
          ));
        }
      } catch (err: unknown) {
        const snapshot = preEditSnapshots.current.get(sectionId);
        if (snapshot) {
          setSections((prev) => prev.map((s) =>
            s.id === sectionId ? { ...s, componentTree: snapshot.componentTree } : s
          ));
        }
        toast.error(err instanceof Error ? err.message : 'Failed to save inline edit');
      }
    }, 450);

    debounceTimers.current.set(sectionId, timer);
  }, [sections, page.id, setSections]);

  // ── Slot add-element handler ───────────────────────────────────────

  const handleSlotAddElement = useCallback((sectionId: string, slotKey: string) => {
    setSlotTarget({ sectionId, slotKey });
    setShowElementPicker(true);
  }, []);

  const handleSelectElement = useCallback((element: { id: string; name: string; description: string; editableFields: EditableField[]; slots?: { key: string; label: string; maxItems?: number }[] }) => {
    setShowElementPicker(false);
    if (!slotTarget) return;

    const { sectionId, slotKey } = slotTarget;
    const newChild: PageSectionInstance = {
      id: childId(),
      order: 0,
      kind: 'template',
      templateId: element.id,
      fieldValues: {},
    };

    // Update local state
    setSections((prev) => prev.map((s) => {
      if (s.id !== sectionId) return s;
      const updatedChildren = { ...(s.children ?? {}) };
      const slotChildren = [...(updatedChildren[slotKey] ?? []), newChild];
      updatedChildren[slotKey] = slotChildren;
      return { ...s, children: updatedChildren };
    }));

    // Persist via PATCH on parent section
    const updatedSections = sections.map((s) => {
      if (s.id !== sectionId) return s;
      const updatedChildren = { ...(s.children ?? {}) };
      const slotChildren = [...(updatedChildren[slotKey] ?? []), newChild];
      updatedChildren[slotKey] = slotChildren;
      return { ...s, children: updatedChildren };
    });
    const parent = updatedSections.find((s) => s.id === sectionId);
    if (parent?.children) {
      patchSection(sectionId, { children: parent.children });
    }

    setSlotTarget(null);
  }, [slotTarget, sections, patchSection]);

  // ═══════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════

  function SortableSectionItem({ section }: { section: PageSectionInstance }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: section.id, data: { type: 'section-reorder', sectionId: section.id } });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition: transition ?? undefined,
      opacity: isDragging ? 0.5 : 1,
      zIndex: isDragging ? 1 : 0,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`bg-background border rounded-lg p-2.5 flex items-center gap-2 cursor-pointer transition-colors ${
          selectedPath?.sectionId === section.id && !selectedPath?.childPath
            ? 'border-indigo-400 ring-1 ring-indigo-400'
            : 'border-border hover:border-slate-300'
        }`}
        onClick={() => setSelectedPath({ sectionId: section.id })}
      >
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing flex-shrink-0 flex items-center"
        >
          <GripVertical size={14} className="text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-600 text-foreground truncate">{sectionLabel(section)}</p>
          <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-500 border ${
            section.kind === 'custom-html'
              ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
              : section.kind === 'page-embed'
              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
              : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
          }`}>{section.kind}</span>
        </div>
        <button onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id); }} className="p-1 rounded text-muted-foreground hover:text-danger transition-colors" title="Delete">
          <Trash2 size={12} />
        </button>
      </div>
    );
  }

  const sectionIds = useMemo(() => sections.map(s => s.id), [sections]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const [activeDragType, setActiveDragType] = useState<string | null>(null);
  const activeDragTypeRef = useRef<string | null>(null);

  function handleDragStart(event: any) {
    const type = event.active.data.current?.type;
    activeDragTypeRef.current = type ?? null;
    setActiveDragType(type ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    activeDragTypeRef.current = null;
    setActiveDragType(null);
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const type = active.data.current?.type;
    if (type === 'section-reorder') {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderSections(oldIndex, newIndex);
      }
    } else if (type === 'block-insert') {
      const blockId = event.active.data.current?.blockId;
      if (!blockId) {
        setActiveDragType(null);
        return;
      }

      if (over) {
        insertBlockAtGap(blockId, over.id as string);
      }
    }

    setActiveDragType(null);
  }

  async function insertBlockAtGap(blockId: string, gapId: string) {
    const ordered = [...sections].sort((a, b) => a.order - b.order);

    let insertIndex: number;
    if (gapId === 'gap-only') {
      insertIndex = 0;
    } else if (gapId.startsWith('gap-before-')) {
      const targetId = gapId.replace('gap-before-', '');
      insertIndex = ordered.findIndex(s => s.id === targetId);
      if (insertIndex === -1) insertIndex = 0;
    } else if (gapId.startsWith('gap-after-')) {
      const targetId = gapId.replace('gap-after-', '');
      const idx = ordered.findIndex(s => s.id === targetId);
      insertIndex = idx === -1 ? ordered.length : idx + 1;
    } else {
      insertIndex = ordered.length;
    }

    try {
      const res = await fetch(`/api/pagebuilder/pages/${page.id}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'template', templateId: blockId, fieldValues: {} }),
      });
      if (!res.ok) throw new Error('Failed to create section');
      const data = await res.json();
      const newSection = data.section;

      const updated = [...ordered.slice(0, insertIndex), newSection, ...ordered.slice(insertIndex)];
      const next = updated.map((s, i) => ({ ...s, order: i }));
      setSections(next);

      const oldOrders = new Map(sections.map(s => [s.id, s.order]));
      const changed = next.filter(s => {
        const old = oldOrders.get(s.id);
        return old === undefined || s.order !== old;
      });

      const patchResults = await Promise.all(
        changed.map(s =>
          fetch(`/api/pagebuilder/pages/${page.id}/sections/${s.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order: s.order }),
          }).then(async (res) => {
            if (!res.ok) {
              const text = await res.text().catch(() => 'unknown');
              throw new Error(`PATCH ${s.id} order=${s.order} failed: ${res.status} ${text}`);
            }
            return res;
          })
        )
      );

      await loadSections();
    } catch (err: unknown) {
      setSections(ordered);
      toast.error(err instanceof Error ? err.message : 'Failed to insert block');
    }
  }

  const collisionDetection = useCallback((args: any) => {
    return closestCenter(args);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Header */}
      <div className="shrink-0 h-11 bg-card border-b border-border px-2 flex items-center gap-1">
        <button onClick={handleBack} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Back">
          <ArrowLeft size={16} />
        </button>
        <div className="h-4 w-px bg-border mx-1" />
        <div className="min-w-0 flex-1 px-1">
          <p className="text-xs font-600 text-foreground truncate leading-tight">{page.name}</p>
        </div>
        <div className="flex items-center gap-0.5">
          {saving && (
            <span className="text-[10px] text-primary flex items-center gap-1 px-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Saving
            </span>
          )}
          <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded-md transition-colors ${
                viewport === 'desktop'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Desktop"
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded-md transition-colors ${
                viewport === 'tablet'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Tablet"
            >
              <Tablet size={14} />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded-md transition-colors ${
                viewport === 'mobile'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Mobile"
            >
              <Smartphone size={14} />
            </button>
          </div>
          <div className="w-px h-4 bg-border mx-1" />
          <button
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className={`p-1.5 rounded-md transition-colors ${
              isPreviewMode
                ? 'bg-indigo-100 text-indigo-700'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title={isPreviewMode ? 'Exit preview' : 'Preview'}
          >
            {isPreviewMode ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          <div className="w-px h-4 bg-border mx-1" />
          <button
            onClick={() => handlePublish(!page.isPublished)}
            className={`p-1.5 rounded-lg transition-colors ${
              page.isPublished
                ? 'text-success bg-success/10 hover:bg-success/20'
                : 'text-primary bg-primary/10 hover:bg-primary/20'
            }`}
            title={page.isPublished ? 'Published' : 'Publish'}
          >
            <Check size={14} />
          </button>
          <button
            onClick={() => { setPickerTab('blocks'); setShowPicker(true); }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Insert Block"
          >
            <Plus size={16} />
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
        <DndContext sensors={sensors} collisionDetection={collisionDetection} autoScroll={activeDragType !== 'block-insert'} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex-1 flex min-h-0">
          {/* LEFT: Icon Rail */}
          <div className="w-14 shrink-0 flex flex-col border-r border-slate-700 bg-slate-900">
            <div className="px-2 py-3 flex items-center justify-center border-b border-slate-700">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
                <Code size={16} className="text-white" />
              </div>
            </div>
            <div className="flex-1 flex flex-col items-center py-2 gap-1">
              <button
                onClick={() => setRailPanel(railPanel === 'layers' ? null : 'layers')}
                className={`p-2 rounded-lg transition-colors ${
                  railPanel === 'layers'
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Layers"
              >
                <Layers size={20} />
              </button>
              <button
                onClick={() => { setRailPanel('elements'); setPickerTab('blocks'); setShowPicker(true); }}
                className={`p-2 rounded-lg transition-colors ${
                  railPanel === 'elements'
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Elements"
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setRailPanel(railPanel === 'theme' ? null : 'theme')}
                className={`p-2 rounded-lg transition-colors ${
                  railPanel === 'theme'
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Theme"
              >
                <Palette size={20} />
              </button>
            </div>
            <div className="flex flex-col items-center py-2 gap-1 border-t border-slate-700">
              <button
                onClick={() => setRailPanel(railPanel === 'settings' ? null : 'settings')}
                className={`p-2 rounded-lg transition-colors ${
                  railPanel === 'settings'
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Settings"
              >
                <Settings size={20} />
              </button>
            </div>
          </div>

          {/* LEFT: Rail-triggered panels */}
          {railPanel === 'layers' && !isPreviewMode && (
            <div className="w-64 shrink-0 flex flex-col border-r border-border bg-muted/30">
              <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                <Code size={12} className="text-muted-foreground" />
                <span className="text-xs font-500 text-foreground">Sections</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{sections.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <button
                  onClick={() => { setPickerTab('blocks'); setShowPicker(true); }}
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
                  <p className="text-xs text-muted-foreground text-center py-6">No sections yet.</p>
                ) : (
                  <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
                    {sections.map((s) => (
                      <SortableSectionItem key={s.id} section={s} />
                    ))}
                  </SortableContext>
                )}
              </div>
            </div>
          )}

          {railPanel === 'elements' && !isPreviewMode && (
            <div className="w-64 shrink-0 flex flex-col border-r border-border bg-muted/30">
              <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                <LayoutGrid size={12} className="text-muted-foreground" />
                <span className="text-xs font-500 text-foreground">Elements</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <button
                  onClick={() => { setPickerTab('blocks'); setShowPicker(true); }}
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
              </div>
            </div>
          )}

          {railPanel === 'theme' && !isPreviewMode && (
            <div className="w-64 shrink-0 flex flex-col border-r border-border bg-muted/30">
              <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                <Palette size={12} className="text-muted-foreground" />
                <span className="text-xs font-500 text-foreground">Theme</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <select
                  value={page.themeId ?? ''}
                  onChange={async (e) => {
                    const newThemeId = e.target.value || null;
                    try {
                      const res = await fetch(`/api/pagebuilder/pages/${page.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ themeId: newThemeId }),
                      });
                      if (!res.ok) throw new Error('Failed to update theme');
                      handleSaved();
                    } catch {
                      toast.error('Failed to save theme');
                    }
                  }}
                  className="w-full text-xs border border-border rounded-lg px-2 py-1.5 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Default (no theme)</option>
                  {themes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {railPanel === 'settings' && !isPreviewMode && (
            <div className="w-64 shrink-0 flex flex-col border-r border-border bg-muted/30">
              <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                <Settings size={12} className="text-muted-foreground" />
                <span className="text-xs font-500 text-foreground">Settings</span>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <p className="text-xs text-muted-foreground">Settings panel coming soon.</p>
              </div>
            </div>
          )}

         {/* CENTER: Live Canvas */}
         <div className="flex-1 flex flex-col min-w-0 bg-muted/50">
           <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
             <Eye size={12} className="text-muted-foreground" />
             <span className="text-xs font-500 text-muted-foreground">Live Preview</span>
             <div className="flex-1" />
             <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
               <button
                 onClick={() => setViewport('desktop')}
                 className={`p-1.5 rounded-md transition-colors ${
                   viewport === 'desktop'
                     ? 'bg-background text-foreground shadow-sm'
                     : 'text-muted-foreground hover:text-foreground'
                 }`}
                 title="Desktop"
               >
                 <Monitor size={14} />
               </button>
               <button
                 onClick={() => setViewport('tablet')}
                 className={`p-1.5 rounded-md transition-colors ${
                   viewport === 'tablet'
                     ? 'bg-background text-foreground shadow-sm'
                     : 'text-muted-foreground hover:text-foreground'
                 }`}
                 title="Tablet"
               >
                 <Tablet size={14} />
               </button>
               <button
                 onClick={() => setViewport('mobile')}
                 className={`p-1.5 rounded-md transition-colors ${
                   viewport === 'mobile'
                     ? 'bg-background text-foreground shadow-sm'
                     : 'text-muted-foreground hover:text-foreground'
                 }`}
                 title="Mobile"
               >
                 <Smartphone size={14} />
               </button>
             </div>
             <div className="w-px h-4 bg-border mx-1" />
             <button
               onClick={() => setIsPreviewMode(!isPreviewMode)}
               className={`p-1.5 rounded-md transition-colors ${
                 isPreviewMode
                   ? 'bg-indigo-100 text-indigo-700'
                   : 'text-muted-foreground hover:text-foreground'
               }`}
               title={isPreviewMode ? 'Exit preview' : 'Preview'}
             >
               {isPreviewMode ? <EyeOff size={14} /> : <Eye size={14} />}
             </button>
           </div>
           <div className="flex-1 overflow-y-auto p-4 sm:p-6">
             <div className={`mx-auto bg-white shadow-lg transition-all duration-200 ${
               viewport === 'desktop'
                 ? 'w-full'
                 : viewport === 'tablet'
                   ? 'w-[768px] max-w-full rounded-lg border border-border'
                   : 'w-[375px] max-w-full rounded-lg border border-border'
             }`}>
                  <InteractiveCanvas
                    sections={sections}
                    selectedPath={selectedPath}
                    onSelect={setSelectedPath}
                    onSlotAddElement={handleSlotAddElement}
                    resolveEmbeddedPage={resolveEmbeddedPage}
                    themeCss={themeCss}
                    instanceStyleCss={instanceStyleCss}
                    isPreviewMode={isPreviewMode}
                    viewport={viewport}
                    activeDragType={activeDragType}
                     onInlineFieldChange={handleInlineFieldChange}
                     onInlineNodeEdit={handleInlineNodeContentChange}
                   />
               <PagebuilderRuntime />
             </div>
           </div>
         </div>

         {/* RIGHT: PropertiesPanel / StylePanel (hidden in preview mode) */}
         {!isPreviewMode && selectedInstance && (
           <div className="w-72 shrink-0 flex flex-col border-l border-border bg-muted/30">
             <div className="px-4 py-3 border-b border-border flex items-center gap-2">
               <div className="flex gap-1 border-b border-border flex-1">
                 <button
                   onClick={() => setStyleTab('content')}
                   className={`px-2 py-1 text-xs font-medium transition-colors ${
                     styleTab === 'content'
                       ? 'border-b-2 border-indigo-500 text-indigo-700'
                       : 'text-slate-500 hover:text-slate-700'
                   }`}
                 >
                   Content
                 </button>
                 <button
                   onClick={() => setStyleTab('style')}
                   className={`px-2 py-1 text-xs font-medium transition-colors ${
                     styleTab === 'style'
                       ? 'border-b-2 border-indigo-500 text-indigo-700'
                       : 'text-slate-500 hover:text-slate-700'
                   }`}
                 >
                   Style
                 </button>
                 <button
                   onClick={() => setStyleTab('code')}
                   className={`px-2 py-1 text-xs font-medium transition-colors ${
                     styleTab === 'code'
                       ? 'border-b-2 border-indigo-500 text-indigo-700'
                       : 'text-slate-500 hover:text-slate-700'
                   }`}
                 >
                   <Code size={14} className="inline-block mr-1" />
                   Code
                 </button>
               </div>
             </div>
             <div className="flex-1 overflow-y-auto">
               {styleTab === 'content' ? (
                 <PropertiesPanel
                   fields={selectedInstance.fields}
                   values={selectedInstance.instance.fieldValues ?? {}}
                   onChange={handleFieldChange}
                   onDelete={handleDeleteInstance}
                 />
               ) : styleTab === 'code' ? (
                 <CodeTabContent
                   instance={selectedInstance.instance}
                   sections={sections}
                   pageId={page.id}
                   onHtmlChange={handleCodeChange}
                 />
               ) : (
                 <StylePanel
                   values={selectedPath?.nodeId ? selectedNodeStyles : (selectedInstance.instance.styleValues ?? {})}
                   onChange={handleStyleValuesChange}
                 />
               )}
             </div>
           </div>
         )}
       </div>
        {/* Block / Pages picker modal — rendered inside DndContext so
            useDraggable in BlockPicker can register with the drag system */}
        {showPicker && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={() => { setShowPicker(false); setPickerTab('blocks'); }} />
            <div className="relative bg-card border border-border rounded-xl shadow-xl p-5 w-full max-w-3xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex gap-1 border-b border-border">
                  <button
                    onClick={() => setPickerTab('blocks')}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                      pickerTab === 'blocks'
                        ? 'border-b-2 border-indigo-500 text-indigo-700'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >Blocks</button>
                  <button
                    onClick={() => setPickerTab('pages')}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                      pickerTab === 'pages'
                        ? 'border-b-2 border-indigo-500 text-indigo-700'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >Pages</button>
                </div>
                <button onClick={() => { setShowPicker(false); setPickerTab('blocks'); }} className="p-1 rounded hover:bg-muted"><X size={16} /></button>
              </div>
              {pickerTab === 'blocks' ? (
                <BlockPicker onSelectTemplate={handleSelectTemplate} onSelectCustomHtml={() => { setShowPicker(false); setShowHtml(true); }} />
              ) : (
                <PagePicker
                  fetchPages={fetchPageSummaries}
                  onEmbedPage={handleEmbedPage}
                  onForkAsHtml={handleForkAsHtml}
                />
              )}
            </div>
          </div>
        )}
        <DragOverlay>
          {activeDragType === 'block-insert' && (
            <div className="bg-white border-2 border-dashed border-indigo-400 rounded-lg p-4 shadow-lg opacity-80">
              <p className="text-xs font-medium text-indigo-700">Drop to insert block</p>
            </div>
          )}
        </DragOverlay>
        </DndContext>

      {/* Element Picker modal (for slot children) */}
      {showElementPicker && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => { setShowElementPicker(false); setSlotTarget(null); }} />
          <div className="relative bg-card border border-border rounded-xl shadow-xl p-5 w-full max-w-3xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-600 text-foreground">Add an Element</p>
              <button onClick={() => { setShowElementPicker(false); setSlotTarget(null); }} className="p-1 rounded hover:bg-muted"><X size={16} /></button>
            </div>
            <ElementPicker onSelectElement={handleSelectElement} />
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
            <CustomHtmlEditor onSave={handleCustomHtmlSave} initialHtml={forkedHtml} />
          </div>
        </div>
      )}
    </div>
  );
}

function CodeTabContent({
  instance,
  sections,
  pageId,
  onHtmlChange,
}: {
  instance: PageSectionInstance;
  sections: PageSectionInstance[];
  pageId: string;
  onHtmlChange: (html: string) => void;
}) {
  const initialHtml = (() => {
    if (instance.kind === 'custom-html') {
      return instance.customHtml ?? '';
    }
    const tree = instance.componentTree as { type?: string; content?: string } | undefined;
    if (tree?.type === 'legacy-html-block') {
      return tree.content ?? '';
    }
    return '';
  })();

  return (
    <CustomHtmlEditor
      initialHtml={initialHtml}
      onSave={onHtmlChange}
      onChange={onHtmlChange}
    />
  );
}