import { PageBlock, BlockType } from './types';
import { isContainerBlock } from './blockRegistry';
import { getBlockDefinition } from './registry/blockRegistry';

export function createBlockId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function sortBlocks(blocks: PageBlock[]) {
  return [...blocks].sort((a, b) => a.order - b.order);
}

export function normalizeParentOrder(items: PageBlock[]) {
  return sortBlocks(items).map((block, index) => ({ ...block, order: index }));
}

export function blockAcceptsChildren(type: string) {
  return isContainerBlock(type);
}

export function slugifyPageName(name: string) {
  const normalized = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${normalized || 'merchant-page'}-${Math.random().toString(36).slice(2, 6)}`;
}

export function buildDefaultBlock(pageId: string, parentId: string | null, type: BlockType, order: number): PageBlock {
  const definition = getBlockDefinition(type);
  const defaults = definition
    ? {
        props: definition.defaultProps,
        style: definition.defaultStyle,
      }
    : {
        props: {},
        style: {
          backgroundColor: '#ffffff',
          textColor: '#111827',
          borderColor: '#e2e8f0',
        },
      };

  return {
    id: createBlockId(),
    pageId,
    parentId,
    order,
    type,
    props: defaults.props,
    style: defaults.style,
  };
}
