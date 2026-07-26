import DOMPurify from 'isomorphic-dompurify';
import { BlockTemplate, PageSectionInstance, SlotDefinition, InstanceStyle } from './types';
import type { ComponentNode } from './component-tree/types';
import { getBlockById } from './index';
import { getElementById, ElementTemplate } from '../pagebuilder-elements';

/** A block and an element are rendered identically once you have their
 *  html/editableFields/slots — this narrows either into the common shape
 *  renderTemplateInstance needs, regardless of which registry it came from. */
type Renderable = Pick<BlockTemplate, 'html' | 'editableFields' | 'slots'>;

function resolveTemplate(templateId: string): Renderable | undefined {
  return getBlockById(templateId) ?? getElementById(templateId);
}

/**
 * Builds a scoped CSS rule for a single section's instance style overrides.
 *
 * The selector `[data-style-id="id"]` scopes the rule to exactly one
 * rendered section so it doesn't leak to other instances on the same page.
 */
export function buildInstanceStyleCss(id: string, styleValues: InstanceStyle | null | undefined): string {
  if (!styleValues || Object.keys(styleValues).length === 0) return '';
  const lines: string[] = [];
  if (styleValues.backgroundColor) lines.push(`  background-color: ${styleValues.backgroundColor};`);
  if (styleValues.textColor) lines.push(`  color: ${styleValues.textColor};`);
  if (styleValues.paddingTop) lines.push(`  padding-top: ${styleValues.paddingTop};`);
  if (styleValues.paddingBottom) lines.push(`  padding-bottom: ${styleValues.paddingBottom};`);
  if (styleValues.paddingX) lines.push(`  padding-left: ${styleValues.paddingX}; padding-right: ${styleValues.paddingX};`);
  if (styleValues.fontSize) lines.push(`  font-size: ${styleValues.fontSize};`);
  if (styleValues.fontWeight) lines.push(`  font-weight: ${styleValues.fontWeight};`);
  if (styleValues.textAlign) lines.push(`  text-align: ${styleValues.textAlign};`);
  if (styleValues.borderRadius) lines.push(`  border-radius: ${styleValues.borderRadius};`);
  return `[data-style-id="${id}"] {\n${lines.join('\n')}\n}`;
}

/**
 * Merges a template's base html with per-instance field overrides, THEN
 * recursively resolves any `data-slot` regions using the instance's
 * `children`. Field overrides and slot children are independent — a
 * template can have both text fields and slots at once.
 */
export function renderTemplateInstance(
  template: Renderable,
  fieldValues: Record<string, string> = {},
  children: Record<string, PageSectionInstance[]> = {},
  dataStyleId?: string
): string {
  let html = template.html;

  // Inject data-style-id into the root element if provided
  if (dataStyleId) {
    html = injectDataStyleId(html, dataStyleId);
  }

  for (const field of template.editableFields) {
    const raw = fieldValues[field.key];
    if (raw === undefined) continue;
    const clean = sanitizeFieldValue(raw, field.type);

    const innerPattern = new RegExp(
      `(data-editable="${escapeRegex(field.key)}"[^>]*?)(>)([\\s\\S]*?)(<\\/[a-zA-Z0-9]+>)`
    );
    // Matches a whole opening tag containing a given data-editable-* marker,
    // regardless of where that marker falls relative to the attribute being
    // overridden (src/href/placeholder may appear before OR after it).
    function replaceTagAttr(sourceHtml: string, markerAttr: string, targetAttr: string): string {
      const tagPattern = new RegExp(`<[a-zA-Z0-9]+[^>]*?${markerAttr}="${escapeRegex(field.key)}"[^>]*?>`);
      const tagMatch = sourceHtml.match(tagPattern);
      if (!tagMatch) return sourceHtml;
      const targetAttrPattern = new RegExp(`${targetAttr}="[^"]*"`);
      if (!targetAttrPattern.test(tagMatch[0])) return sourceHtml;
      const newTag = tagMatch[0].replace(targetAttrPattern, `${targetAttr}="${clean}"`);
      return sourceHtml.replace(tagMatch[0], newTag);
    }

    const imgTagPattern = new RegExp(`<img[^>]*?data-editable="${escapeRegex(field.key)}"[^>]*?>`);
    const hasImgTag = imgTagPattern.test(html);
    const hasDataEditableHref = new RegExp(`data-editable="${escapeRegex(field.key)}"[^>]*?href="`).test(html)
      || new RegExp(`href="[^"]*"[^>]*?data-editable="${escapeRegex(field.key)}"`).test(html);
    const hasAttrOnlyHref = new RegExp(`data-editable-href="${escapeRegex(field.key)}"`).test(html);
    const hasAttrOnlySrc = new RegExp(`data-editable-src="${escapeRegex(field.key)}"`).test(html);
    const hasAttrOnlyPlaceholder = new RegExp(`data-editable-placeholder="${escapeRegex(field.key)}"`).test(html);

    if (field.type === 'image' && hasImgTag) {
      html = replaceTagAttr(html, 'data-editable', 'src');
    } else if (hasAttrOnlySrc) {
      html = replaceTagAttr(html, 'data-editable-src', 'src');
    } else if ((field.type === 'url' || field.type === 'link') && hasDataEditableHref) {
      html = replaceTagAttr(html, 'data-editable', 'href');
    } else if (hasAttrOnlyHref) {
      html = replaceTagAttr(html, 'data-editable-href', 'href');
    } else if (hasAttrOnlyPlaceholder) {
      html = replaceTagAttr(html, 'data-editable-placeholder', 'placeholder');
    } else {
      html = html.replace(innerPattern, `$1$2${clean}$4`);
    }
  }

  if (template.slots?.length) {
    html = resolveSlots(html, template.slots, children);
  }

  return html;
}

/** Replaces each `data-slot="key"` container's inner content with its
 *  rendered children (in order), respecting each slot's maxItems if set. */
function resolveSlots(
  html: string,
  slots: SlotDefinition[],
  children: Record<string, PageSectionInstance[]>
): string {
  let result = html;
  for (const slot of slots) {
    const items = (children[slot.key] ?? []).slice(0, slot.maxItems ?? Infinity);
    const innerHtml = items.map((child) => renderSection(child)).join('\n');

    // data-slot divs are always emitted as empty containers in template html
    // (see e.g. el-layout-01-two-column-row), so this is a simple open/close swap.
    const slotPattern = new RegExp(
      `(data-slot="${escapeRegex(slot.key)}"[^>]*?>)([\\s\\S]*?)(<\\/[a-zA-Z0-9]+>)`
    );
    result = result.replace(slotPattern, `$1${innerHtml}$3`);
  }
  return result;
}

/** Renders a full page section — a registry template (with overrides and
 *  any slot children), raw custom HTML, or an embedded page reference —
 *  through the same entry point regardless of kind. */
export function renderSection(
  section: PageSectionInstance,
  resolveEmbeddedPage?: (pageId: string) => PageSectionInstance[] | undefined
): string {
  if (section.kind === 'custom-html') {
    return sanitizeCustomHtml(section.customHtml ?? '');
  }

  if (section.kind === 'page-embed') {
    if (!section.embeddedPageId || !resolveEmbeddedPage) return '';
    const embeddedSections = resolveEmbeddedPage(section.embeddedPageId);
    if (!embeddedSections) return '';
    // NOTE: caller is responsible for cycle detection (a page embedding
    // itself, directly or transitively) before this is invoked — this
    // function does not track visited-page state on its own.
    return embeddedSections
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((s) => renderSection(s, resolveEmbeddedPage))
      .join('\n');
  }

  const tree = section.componentTree as ComponentNode | undefined;
  if (tree?.type === 'legacy-html-block' && tree.content) {
    return sanitizeCustomHtml(tree.content);
  }

  const template = section.templateId ? resolveTemplate(section.templateId) : undefined;
  if (!template) return '';
  return renderTemplateInstance(template, section.fieldValues ?? {}, section.children ?? {}, section.id);
}

export function sanitizeCustomHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ADD_TAGS: ['style'],
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
  });
}

function sanitizeFieldValue(value: string, type: string): string {
  if (type === 'richtext') {
    return DOMPurify.sanitize(value, { ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'br', 'span'] });
  }
  if (type === 'image' || type === 'url' || type === 'link') {
    if (/^\s*(javascript|data):/i.test(value)) return '#';
    return value;
  }
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Injects `data-style-id="{id}"` into the root opening tag of an HTML string.
 * The root tag is the first tag in the string.
 */
function injectDataStyleId(html: string, id: string): string {
  const tagPattern = /^<([a-zA-Z0-9]+)([^>]*?)>/;
  const match = html.match(tagPattern);
  if (!match) return html;
  const [fullTag, tagName, attrs] = match;
  const newAttrs = attrs.includes('data-style-id')
    ? attrs.replace(/data-style-id="[^"]*"/, `data-style-id="${id}"`)
    : `${attrs} data-style-id="${id}"`;
  const newTag = `<${tagName}${newAttrs}>`;
  return html.replace(fullTag, newTag);
}
