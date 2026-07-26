'use client';

import { renderSection, buildInstanceStyleCss } from '@/app/pagebuilder/pagebuilder-blocks/render';
import type { PageSectionInstance, SlotDefinition, InstanceStyle } from '@/app/pagebuilder/pagebuilder-blocks/types';
import { getBlockById } from '@/app/pagebuilder/pagebuilder-blocks';
import { getElementById } from '@/app/pagebuilder/pagebuilder-elements';
import type { ReactNode } from 'react';
import { useMemo, useRef, useEffect, useState, Fragment } from 'react';
import { buildThemeCss } from '@/app/pagebuilder/pagebuilder-blocks/theme';
import { createCycleSafeResolver } from '@/app/pagebuilder/pagebuilder-embed-resolver';
import { ComponentTreeRenderer } from '@/app/pagebuilder/pagebuilder-blocks/component-tree/ComponentTreeRenderer';
import type { ComponentNode } from '@/app/pagebuilder/pagebuilder-blocks/component-tree/types';
import { useDroppable } from '@dnd-kit/core';

function GapZone({ id, activeDragType }: { id: string; activeDragType: string | null }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const isBlockInsert = activeDragType === 'block-insert';
  const isDragActive = activeDragType !== null;
  const baseHeight = isDragActive && isBlockInsert ? 'h-12' : 'h-1';
  return (
    <div
      id={id}
      ref={setNodeRef}
      className={`transition-colors duration-150 ${baseHeight} ${
        isOver && isBlockInsert
          ? 'bg-indigo-50 border-2 border-dashed border-indigo-300 rounded-lg'
          : ''
      }`}
    />
  );
}

/**
 * Renders a list of sections with cycle detection for page-embed kinds.
 * Used in the published page view (read-only).
 */
export function PageRendererWithCycleDetection({
  sections,
  sectionsMap,
  themeCss,
  instanceStyleCss,
  viewport = 'desktop',
}: {
  sections: PageSectionInstance[];
  sectionsMap: Record<string, PageSectionInstance[]>;
  themeCss?: string | null;
  instanceStyleCss?: string | null;
  viewport?: 'desktop' | 'tablet' | 'mobile';
}) {
  const resolveEmbeddedPage = useMemo(
    () => createCycleSafeResolver(new Map(Object.entries(sectionsMap))),
    [sectionsMap]
  );

  const ordered = [...sections].sort((a, b) => a.order - b.order);
  return (
    <>
      {themeCss && <style dangerouslySetInnerHTML={{ __html: themeCss }} />}
      {instanceStyleCss && <style dangerouslySetInnerHTML={{ __html: instanceStyleCss }} />}
      {ordered.map((section) => (
        <div
          key={section.id}
          className="pagebuilder-section"
          data-style-id={section.id}
        >
          {section.componentTree ? (
            <ComponentTreeRenderer node={section.componentTree as ComponentNode} viewport={viewport} />
          ) : (
            <div dangerouslySetInnerHTML={{
              __html: renderSection(section, resolveEmbeddedPage),
            }} />
          )}
        </div>
      ))}
    </>
  );
}

// ── Interactive Canvas (builder only) ──────────────────────────────────

export interface SelectionPath {
  /** The top-level section ID. */
  sectionId: string;
  /** If the selection is a child inside a slot: [slotKey, childId]. */
  childPath?: [string, string];
  /** If a component-tree node inside this section is selected. */
  nodeId?: string;
}

/**
 * Renders sections in the builder canvas with:
 *   - Click-to-select on sections and slot children
 *   - Visual selection indicator
 *   - Empty-slot "+ Add element" affordances
 *   - Inline field editing via PropertiesPanel
 */
export function InteractiveCanvas({
  sections,
  selectedPath,
  onSelect,
  onSlotAddElement,
  resolveEmbeddedPage,
  themeCss,
  instanceStyleCss,
  isPreviewMode = false,
  viewport = 'desktop',
  activeDragType = null,
  onInlineFieldChange,
  onInlineNodeEdit,
}: {
  sections: PageSectionInstance[];
  selectedPath: SelectionPath | null;
  onSelect: (path: SelectionPath | null) => void;
  onSlotAddElement: (parentSectionId: string, slotKey: string) => void;
  resolveEmbeddedPage: (pageId: string) => PageSectionInstance[] | undefined;
  themeCss?: string | null;
  instanceStyleCss?: string | null;
  isPreviewMode?: boolean;
  viewport?: 'desktop' | 'tablet' | 'mobile';
  activeDragType?: string | null;
  onInlineFieldChange?: (
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    fieldKey: string,
    newValue: string
  ) => void;
  onInlineNodeEdit?: (sectionId: string, nodeId: string, newContent: string) => void;
}) {
  const ordered = [...sections].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-full" onClick={(e) => {
      if (!isPreviewMode && e.target === e.currentTarget) onSelect(null);
    }}>
      {themeCss && <style dangerouslySetInnerHTML={{ __html: themeCss }} />}
      {instanceStyleCss && <style dangerouslySetInnerHTML={{ __html: instanceStyleCss }} />}
      {ordered.length === 0 ? (
        <GapZone id="gap-only" activeDragType={activeDragType} />
      ) : (
        <>
          <GapZone id={`gap-before-${ordered[0].id}`} activeDragType={activeDragType} />
          {ordered.flatMap((section, index) => {
            const items: React.ReactNode[] = [
              <InteractiveSection
                key={`section-${section.id}`}
                section={section}
                selectedPath={selectedPath}
                onSelect={onSelect}
                onSlotAddElement={onSlotAddElement}
                resolveEmbeddedPage={resolveEmbeddedPage}
                isPreviewMode={isPreviewMode}
                viewport={viewport}
                onInlineFieldChange={onInlineFieldChange}
                onInlineNodeEdit={onInlineNodeEdit}
              />,
            ];
            if (index < ordered.length - 1) {
              items.push(
                <GapZone
                  key={`gap-after-${section.id}`}
                  id={`gap-after-${section.id}`}
                  activeDragType={activeDragType}
                />
              );
            }
            return items;
          })}
          <GapZone id={`gap-after-${ordered[ordered.length - 1].id}`} activeDragType={activeDragType} />
        </>
      )}
    </div>
  );
}

function InteractiveSection({
  section,
  selectedPath,
  onSelect,
  onSlotAddElement,
  resolveEmbeddedPage,
  isPreviewMode = false,
  viewport = 'desktop',
  onInlineFieldChange,
  onInlineNodeEdit,
}: {
  section: PageSectionInstance;
  selectedPath: SelectionPath | null;
  onSelect: (path: SelectionPath | null) => void;
  onSlotAddElement: (parentSectionId: string, slotKey: string) => void;
  resolveEmbeddedPage: (pageId: string) => PageSectionInstance[] | undefined;
  isPreviewMode?: boolean;
  viewport?: 'desktop' | 'tablet' | 'mobile';
  onInlineFieldChange?: (
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    fieldKey: string,
    newValue: string
  ) => void;
  onInlineNodeEdit?: (sectionId: string, nodeId: string, newContent: string) => void;
}) {
  const isSectionSelected = !isPreviewMode && selectedPath?.sectionId === section.id && !selectedPath?.childPath && !selectedPath?.nodeId;
  const selectedNodeId = selectedPath?.sectionId === section.id ? selectedPath?.nodeId : undefined;
  const template = section.templateId
    ? getBlockById(section.templateId) ?? getElementById(section.templateId)
    : undefined;
  const slots = template?.slots ?? [];
  const hasSlots = slots.length > 0;

  function handleNodeSelect(nodeId: string) {
    if (isPreviewMode) return;
    onSelect({ sectionId: section.id, nodeId });
  }

  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPreviewMode || !onInlineFieldChange || section.componentTree) return;
    const container = sectionRef.current;
    if (!container || !template) return;

    const editables = container.querySelectorAll('[data-editable]');
    editables.forEach(el => {
      const fieldKey = el.getAttribute('data-editable');
      if (!fieldKey) return;
      const field = template.editableFields.find(f => f.key === fieldKey);
      if (!field || (field.type !== 'text' && field.type !== 'richtext')) return;
      el.classList.add('pb-inline-editable');
    });

    return () => {
      if (container) {
        container.querySelectorAll('[data-editable]').forEach(el => {
          el.classList.remove('pb-inline-editable', 'pb-editing');
          el.removeAttribute('contenteditable');
        });
      }
    };
  }, [section.id, isPreviewMode, onInlineFieldChange, template?.editableFields]);

  // Dual-path render: if the section has a componentTree (Stage A), use the
  // new tree renderer. Otherwise fall back to the existing string-template path.
  if (section.componentTree) {
    return (
      <div
        className={`pagebuilder-section relative transition-shadow ${
          isPreviewMode
            ? ''
            : isSectionSelected
              ? 'ring-2 ring-indigo-500 ring-inset cursor-pointer'
              : 'hover:ring-1 hover:ring-slate-300 hover:ring-inset cursor-pointer'
        }`}
        onClick={(e) => {
          if (isPreviewMode) return;
          e.stopPropagation();
          onSelect({ sectionId: section.id });
        }}
      >
        <ComponentTreeRenderer
          node={section.componentTree as ComponentNode}
          viewport={viewport}
          selectedNodeId={selectedNodeId}
          onSelectNode={handleNodeSelect}
          onInlineNodeEdit={(nodeId, newContent) => onInlineNodeEdit?.(section.id, nodeId, newContent)}
        />
      </div>
    );
  }

  // If the section has no slots, render it the normal way with a wrapper
  if (!hasSlots) {
    const html = renderSection(section, resolveEmbeddedPage);
    return (
      <div
        ref={sectionRef}
        className={`pagebuilder-section relative transition-shadow ${
          isPreviewMode
            ? ''
            : isSectionSelected
              ? 'ring-2 ring-indigo-500 ring-inset cursor-pointer'
              : 'hover:ring-1 hover:ring-slate-300 hover:ring-inset cursor-pointer'
        }`}
        onClick={(e) => {
          if (isPreviewMode) return;
          e.stopPropagation();
          onSelect({ sectionId: section.id });
        }}
        onDoubleClick={(e) => {
          if (isPreviewMode || !onInlineFieldChange || section.componentTree) {
            return;
          }
          const target = e.target as HTMLElement;
          const editable = target.closest('[data-editable]');
          if (!editable) return;
          const fieldKey = editable.getAttribute('data-editable');
          if (!fieldKey) return;
          const field = template?.editableFields.find(f => f.key === fieldKey);
          if (!field || (field.type !== 'text' && field.type !== 'richtext')) return;
          e.preventDefault();
          e.stopPropagation();
          (editable as HTMLElement).contentEditable = 'true';
          (editable as HTMLElement).focus();
          (editable as HTMLElement).classList.add('pb-editing');
        }}
        onBlur={(e) => {
          if (isPreviewMode || !onInlineFieldChange || section.componentTree) return;
          const target = e.target as HTMLElement;
          const editable = target.closest('[data-editable]');
          if (!editable || editable !== target) return;
          const fieldKey = editable.getAttribute('data-editable');
          if (!fieldKey) return;
          (editable as HTMLElement).contentEditable = 'false';
          (editable as HTMLElement).classList.remove('pb-editing');
          const newValue = editable.textContent ?? '';
          if (newValue) {
            onInlineFieldChange(section.id, undefined, undefined, fieldKey, newValue);
          }
        }}
        onKeyDown={(e) => {
          if (isPreviewMode || !onInlineFieldChange || section.componentTree) return;
          const target = e.target as HTMLElement;
          if (target.getAttribute('data-editable') && target.contentEditable === 'true') {
            if (e.key === 'Escape') {
              target.blur();
            }
          }
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // For sections with slots, we render the template HTML ourselves so we
  // can inject slot content as interactive React components.
  return (
    <InteractiveSlotSection
      section={section}
      slots={slots}
      selectedPath={selectedPath}
      onSelect={onSelect}
      onSlotAddElement={onSlotAddElement}
      resolveEmbeddedPage={resolveEmbeddedPage}
      isSelected={isSectionSelected}
      isPreviewMode={isPreviewMode}
      viewport={viewport}
      onInlineFieldChange={onInlineFieldChange}
    />
  );
}

function InteractiveSlotSection({
  section,
  slots,
  selectedPath,
  onSelect,
  onSlotAddElement,
  resolveEmbeddedPage,
  isSelected,
  isPreviewMode = false,
  viewport = 'desktop',
  onInlineFieldChange,
}: {
  section: PageSectionInstance;
  slots: SlotDefinition[];
  selectedPath: SelectionPath | null;
  onSelect: (path: SelectionPath | null) => void;
  onSlotAddElement: (parentSectionId: string, slotKey: string) => void;
  resolveEmbeddedPage: (pageId: string) => PageSectionInstance[] | undefined;
  isSelected: boolean;
  isPreviewMode?: boolean;
  viewport?: 'desktop' | 'tablet' | 'mobile';
  onInlineFieldChange?: (
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    fieldKey: string,
    newValue: string
  ) => void;
}) {
  // For sections with slots, render the section parent HTML without slot
  // content, then inject slot regions as interactive React components.
  const template = section.templateId
    ? getBlockById(section.templateId) ?? getElementById(section.templateId)
    : undefined;

  if (!template) return null;

  const html = template.html;

  // Split the template HTML at each slot and build React children.
  // Strategy: for each slot, split the HTML at `data-slot="slotKey"`.
  // We process slots in order, each split gives: before, the slot marker, after.
  const parts: ReactNode[] = [];
  let remaining = html;

  for (const slot of slots) {
    const marker = `data-slot="${slot.key}"`;
    const markerIndex = remaining.indexOf(marker);
    if (markerIndex === -1) {
      // Slot marker not found — just append the rest and stop processing slots
      break;
    }

    // Find the end of the element containing the slot marker
    // We need to find the closing `>` of this element
    const tagStart = remaining.lastIndexOf('<', markerIndex);
    const tagEnd = remaining.indexOf('>', markerIndex + marker.length);
    if (tagStart === -1 || tagEnd === -1) break;

    // Everything before this slot's element
    const beforeSlice = remaining.slice(0, tagStart);
    if (beforeSlice) {
      parts.push(
        <span key={`before-${slot.key}`} dangerouslySetInnerHTML={{ __html: beforeSlice }} />
      );
    }

    // Extract the opening tag attributes for the slot wrapper
    const tagContent = remaining.slice(tagStart, tagEnd + 1);

    // Add the slot element wrapper, then the slot content, then close
    parts.push(
      <span key={`slot-open-${slot.key}`} dangerouslySetInnerHTML={{ __html: tagContent }} />
    );

    // Render slot children + add button
    const children = section.children?.[slot.key] ?? [];
      parts.push(
        <SlotContent
          key={`slot-content-${slot.key}`}
          slotKey={slot.key}
          slotLabel={slot.label}
          parentSectionId={section.id}
          childrenInstances={children}
          selectedPath={selectedPath}
          onSelect={onSelect}
          onSlotAddElement={onSlotAddElement}
          resolveEmbeddedPage={resolveEmbeddedPage}
          maxItems={slot.maxItems}
          isPreviewMode={isPreviewMode}
          viewport={viewport}
          onInlineFieldChange={onInlineFieldChange}
        />
      );

    // Find the closing tag for this element and advance past it
    const closeTag = `</${findTagName(tagContent)}>`;
    const closeIndex = remaining.indexOf(closeTag, tagEnd);
    if (closeIndex === -1) {
      // Malformed HTML — just skip
      remaining = remaining.slice(tagEnd + 1);
      break;
    }
    remaining = remaining.slice(closeIndex + closeTag.length);
  }

  // Append any remaining HTML after the last slot
  if (remaining) {
    parts.push(<span key="after" dangerouslySetInnerHTML={{ __html: remaining }} />);
  }

  return (
    <div
      className={`pagebuilder-section relative transition-shadow ${
        isPreviewMode
          ? ''
          : isSelected
            ? 'ring-2 ring-indigo-500 ring-inset cursor-pointer'
            : 'hover:ring-1 hover:ring-slate-300 hover:ring-inset cursor-pointer'
      }`}
      onClick={(e) => {
        if (isPreviewMode) return;
        e.stopPropagation();
        onSelect({ sectionId: section.id });
      }}
    >
      {parts}
    </div>
  );
}

function SlotContent({
  slotKey,
  slotLabel,
  parentSectionId,
  childrenInstances,
  selectedPath,
  onSelect,
  onSlotAddElement,
  resolveEmbeddedPage,
  maxItems,
  isPreviewMode = false,
  viewport = 'desktop',
  onInlineFieldChange,
}: {
  slotKey: string;
  slotLabel: string;
  parentSectionId: string;
  childrenInstances: PageSectionInstance[];
  selectedPath: SelectionPath | null;
  onSelect: (path: SelectionPath | null) => void;
  onSlotAddElement: (parentSectionId: string, slotKey: string) => void;
  resolveEmbeddedPage: (pageId: string) => PageSectionInstance[] | undefined;
  maxItems?: number;
  isPreviewMode?: boolean;
  viewport?: 'desktop' | 'tablet' | 'mobile';
  onInlineFieldChange?: (
    sectionId: string,
    parentSectionId: string | undefined,
    slotKey: string | undefined,
    fieldKey: string,
    newValue: string
  ) => void;
}) {
  const atMax = maxItems !== undefined && childrenInstances.length >= maxItems;

  return (
    <div className="slot-container min-h-[32px]">
      {childrenInstances.map((child) => {
        const isChildSelected =
          !isPreviewMode &&
          selectedPath?.sectionId === parentSectionId &&
          selectedPath?.childPath?.[0] === slotKey &&
          selectedPath?.childPath?.[1] === child.id;

        const html = renderSection(child, resolveEmbeddedPage);

        return (
          <div
            key={child.id}
            className={`relative transition-shadow ${
              isPreviewMode
                ? ''
                : isChildSelected
                  ? 'ring-2 ring-emerald-500 ring-inset cursor-pointer'
                  : 'hover:ring-1 hover:ring-slate-300 hover:ring-inset cursor-pointer'
            }`}
            onClick={(e) => {
              if (isPreviewMode) return;
              e.stopPropagation();
              onSelect({ sectionId: parentSectionId, childPath: [slotKey, child.id] });
            }}
            onDoubleClick={(e) => {
              if (isPreviewMode || !onInlineFieldChange) return;
              const target = e.target as HTMLElement;
              const editable = target.closest('[data-editable]');
              if (!editable) return;
              const fieldKey = editable.getAttribute('data-editable');
              if (!fieldKey) return;
              const childTemplate = getBlockById(child.templateId ?? '') ?? getElementById(child.templateId ?? '');
              const field = childTemplate?.editableFields.find(f => f.key === fieldKey);
              if (!field || (field.type !== 'text' && field.type !== 'richtext')) return;
              e.preventDefault();
              e.stopPropagation();
              (editable as HTMLElement).contentEditable = 'true';
              (editable as HTMLElement).focus();
              (editable as HTMLElement).classList.add('pb-editing');
            }}
            onBlur={(e) => {
              if (isPreviewMode || !onInlineFieldChange) return;
              const target = e.target as HTMLElement;
              const editable = target.closest('[data-editable]');
              if (!editable || editable !== target) return;
              const fieldKey = editable.getAttribute('data-editable');
              if (!fieldKey) return;
              (editable as HTMLElement).contentEditable = 'false';
              (editable as HTMLElement).classList.remove('pb-editing');
              const newValue = editable.textContent ?? '';
              if (newValue) {
                onInlineFieldChange(child.id, parentSectionId, slotKey, fieldKey, newValue);
              }
            }}
            onKeyDown={(e) => {
              if (isPreviewMode || !onInlineFieldChange) return;
              const target = e.target as HTMLElement;
              if (target.getAttribute('data-editable') && target.contentEditable === 'true') {
                if (e.key === 'Escape') {
                  target.blur();
                }
              }
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
      {!isPreviewMode && !atMax && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSlotAddElement(parentSectionId, slotKey);
          }}
          className="w-full mt-1 py-2 border-2 border-dashed border-slate-300 rounded-lg text-xs font-medium text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-colors"
        >
          + Add to {slotLabel}
        </button>
      )}
    </div>
  );
}

/** Extracts the tag name from an opening tag string like `<div class="..." data-foo="bar">`. */
function findTagName(openingTag: string): string {
  const match = openingTag.match(/^<\/?([a-zA-Z0-9]+)/);
  return match ? match[1] : 'div';
}