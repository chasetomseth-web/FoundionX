import type { ComponentNode } from './types';

/**
 * Resolves the final style object for a node at a given viewport.
 *
 * Merge order:
 *   1. Start with base `styles`
 *   2. If viewport is 'tablet' and `responsiveStyles.tablet` exists, merge on top
 *   3. If viewport is 'mobile' and `responsiveStyles.mobile` exists, merge on top
 *
 * Desktop uses base styles only (no override).
 */
export function resolveStyles(
  baseStyles: Record<string, string>,
  responsiveStyles?: { tablet?: Record<string, string>; mobile?: Record<string, string> },
  viewport: 'desktop' | 'tablet' | 'mobile' = 'desktop'
): Record<string, string> {
  const merged = { ...baseStyles };

  if (viewport === 'tablet' && responsiveStyles?.tablet) {
    Object.assign(merged, responsiveStyles.tablet);
  }

  if (viewport === 'mobile' && responsiveStyles?.mobile) {
    Object.assign(merged, responsiveStyles.mobile);
  }

  return merged;
}

/**
 * Recursively finds a ComponentNode by id in a tree.
 * Returns undefined if not found.
 */
export function findNodeById(tree: ComponentNode, nodeId: string): ComponentNode | undefined {
  if (tree.id === nodeId) return tree;
  if (!tree.children) return undefined;
  for (const child of tree.children) {
    const found = findNodeById(child, nodeId);
    if (found) return found;
  }
  return undefined;
}

/**
 * Returns the effective (viewport-resolved) styles for a node in the tree.
 */
export function getNodeEffectiveStyles(
  tree: ComponentNode,
  nodeId: string,
  viewport: 'desktop' | 'tablet' | 'mobile'
): Record<string, string> {
  const node = findNodeById(tree, nodeId);
  if (!node) return {};
  return resolveStyles(node.styles, node.responsiveStyles, viewport);
}

/**
  * Immutably updates the `content` property of the node matching `nodeId`
  * anywhere inside `tree`, and returns a new tree. All other nodes are left
  * untouched.
  */
export function updateNodeContent(
  tree: ComponentNode,
  nodeId: string,
  newContent: string
): ComponentNode {
  if (tree.id === nodeId) {
    return { ...tree, content: newContent };
  }

  if (!tree.children || tree.children.length === 0) {
    return tree;
  }

  const hasChanged = tree.children.some((child) => child.id === nodeId);
  if (!hasChanged) {
    return tree;
  }

  return {
    ...tree,
    children: tree.children.map((child) => updateNodeContent(child, nodeId, newContent)),
  };
}

/**
  * Immutably updates the `styles` or responsiveStyles bucket of the node
  * matching `nodeId` anywhere inside `tree`, and returns a new tree.
  *
  * Merge behavior:
  * - desktop  → writes into `styles` (base)
  * - tablet   → writes into `responsiveStyles.tablet`
  * - mobile   → writes into `responsiveStyles.mobile`
  *
  * Existing keys in the target bucket are overwritten; all other nodes
  * in the tree are left untouched.
  */
export function updateNodeStyles(
  tree: ComponentNode,
  nodeId: string,
  newStyles: Partial<ComponentNode['styles']>,
  viewport: 'desktop' | 'tablet' | 'mobile'
): ComponentNode {
  const filtered = Object.fromEntries(
    Object.entries(newStyles).filter(([, v]) => v !== undefined)
  ) as ComponentNode['styles'];

  if (tree.id === nodeId) {
    const updated = { ...tree };
    if (viewport === 'desktop') {
      updated.styles = { ...updated.styles, ...filtered };
    } else {
      const bucket = viewport === 'tablet' ? 'tablet' : 'mobile';
      updated.responsiveStyles = {
        ...(updated.responsiveStyles ?? {}),
        [bucket]: { ...(updated.responsiveStyles?.[bucket] ?? {}), ...filtered },
      };
    }
    return updated;
  }

  if (!tree.children || tree.children.length === 0) {
    return tree;
  }

  const hasChanged = tree.children.some((child) => child.id === nodeId);
  if (!hasChanged) {
    return tree;
  }

  return {
    ...tree,
    children: tree.children.map((child) => updateNodeStyles(child, nodeId, newStyles, viewport)),
  };
}
