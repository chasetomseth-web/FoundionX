'use client';

import type { ComponentNode } from './types';
import { resolveStyles } from './tree-utils';
import { sanitizeCustomHtml } from '../render';

/**
 * Stage A/C — ComponentTreeRenderer.
 *
 * Renders a tree of ComponentNode objects.
 *
 * Stage A types:
 *   - "legacy-html-block": renders `node.content` via dangerouslySetInnerHTML.
 *   - "container": renders a <div> with inline styles + responsive overrides.
 *
 * Stage C pilot types:
 *   - "text": <p> or <span> depending on attributes.variant
 *   - "heading": <h1>-<h6> based on attributes.level (default h2)
 *   - "button": <a> if attributes.href exists, else <button>
 *   - "image": <img src={attributes.src} alt={attributes.alt}>
 *   - "row": flex-row div, children laid out horizontally
 *   - "column": flex-column div, children laid out vertically
 *
 * All types share the same responsive style merge logic from Stage A.
 */

type Viewport = 'desktop' | 'tablet' | 'mobile';

interface ComponentTreeRendererProps {
  node: ComponentNode;
  viewport: Viewport;
  selectedNodeId?: string;
  onSelectNode?: (nodeId: string) => void;
  onHoverNode?: (nodeId: string | null) => void;
}

export function ComponentTreeRenderer({
  node,
  viewport,
  selectedNodeId,
  onSelectNode,
  onHoverNode,
}: ComponentTreeRendererProps) {
  const mergedStyles = resolveStyles(node.styles, node.responsiveStyles, viewport);
  const isSelected = selectedNodeId === node.id;

  function nodeClassName() {
    const base = 'relative transition-shadow';
    if (selectedNodeId === undefined) return base;
    if (isSelected) return `${base} ring-2 ring-indigo-500 ring-inset`;
    return `${base} hover:ring-1 hover:ring-slate-300 hover:ring-inset`;
  }

  function nodeAttrs() {
    return {
      'data-node-id': node.id,
      onClick: handleClick,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
    };
  }

  function handleClick(e: React.MouseEvent) {
    e.stopPropagation();
    if (onSelectNode) onSelectNode(node.id);
  }

  function handleMouseEnter() {
    if (onHoverNode) onHoverNode(node.id);
  }

  function handleMouseLeave() {
    if (onHoverNode) onHoverNode(null);
  }

  switch (node.type) {
    case 'legacy-html-block':
      return (
        <div
          className={nodeClassName()}
          {...nodeAttrs()}
        >
          <div dangerouslySetInnerHTML={{ __html: sanitizeCustomHtml(node.content ?? '') }}/>
        </div>
      );

    case 'container':
      return (
        <div
          style={mergedStyles}
          className={nodeClassName()}
          {...nodeAttrs()}
        >
          {node.children?.map((child) => (
            <ComponentTreeRenderer
              key={child.id}
              node={child}
              viewport={viewport}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              onHoverNode={onHoverNode}
            />
          ))}
        </div>
      );

    case 'text': {
      const Tag = node.attributes?.variant === 'inline' ? 'span' : 'p';
      return (
        <Tag
          style={mergedStyles}
          className={nodeClassName()}
          {...nodeAttrs()}
          dangerouslySetInnerHTML={{ __html: sanitizeCustomHtml(node.content ?? '') }}
        />
      );
    }

    case 'heading': {
      const rawLevel = node.attributes?.level || '2';
      const clamped = Math.min(6, Math.max(1, parseInt(rawLevel, 10) || 2));
      const Tag = `h${clamped}` as any;
      return (
        <Tag
          style={mergedStyles}
          className={nodeClassName()}
          {...nodeAttrs()}
          dangerouslySetInnerHTML={{ __html: sanitizeCustomHtml(node.content ?? '') }}
        />
      );
    }

    case 'button': {
      const href = node.attributes?.href;
      const Tag = href ? 'a' : 'button';
      const extras = href ? { href } : { type: 'button' as const };
      return (
        <Tag
          style={mergedStyles}
          className={nodeClassName()}
          {...nodeAttrs()}
          {...extras}
          dangerouslySetInnerHTML={{ __html: sanitizeCustomHtml(node.content ?? '') }}
        />
      );
    }

    case 'image':
      return (
        <img
          src={node.attributes?.src || ''}
          alt={node.attributes?.alt || ''}
          style={mergedStyles}
          className={nodeClassName()}
          {...nodeAttrs()}
        />
      );

    case 'row':
      return (
        <div
          style={{ ...mergedStyles, display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}
          className={nodeClassName()}
          {...nodeAttrs()}
        >
          {node.children?.map((child) => (
            <ComponentTreeRenderer
              key={child.id}
              node={child}
              viewport={viewport}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              onHoverNode={onHoverNode}
            />
          ))}
        </div>
      );

    case 'column':
      return (
        <div
          style={{ ...mergedStyles, display: 'flex', flexDirection: 'column' }}
          className={nodeClassName()}
          {...nodeAttrs()}
        >
          {node.children?.map((child) => (
            <ComponentTreeRenderer
              key={child.id}
              node={child}
              viewport={viewport}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              onHoverNode={onHoverNode}
            />
          ))}
        </div>
      );

    default:
      return null;
  }
}
