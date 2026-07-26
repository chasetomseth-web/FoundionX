/**
 * Element system — extends the block system (see pagebuilder-blocks/types.ts)
 * to support composable, slot-based editing INSIDE a block, not just
 * top-level sections on a page.
 *
 * Key idea: a Block and an Element are the same underlying shape
 * (id, html, editableFields) — the only difference is scale and where
 * they're allowed to live. So both extend `ComposableTemplate`, and a
 * PageSectionInstance's `templateId` can point at either registry.
 *
 * Composability comes from `data-slot="name"` markers inside a template's
 * html: an empty container the renderer treats as an insertion point for
 * child ElementInstances. A block/element that has no `data-slot` regions
 * is a leaf — nothing can be inserted inside it (e.g. a Button element).
 * A block WITH slots (e.g. a Content block with a `data-slot="body"`
 * region) can have Elements dropped into that slot from the picker.
 */

export enum ElementCategory {
  GrooveApps = 'groove-apps', // third-party embeds/integrations (chat, calendar, forms)
  Buttons = 'buttons',
  CheckoutForms = 'checkout-forms', // small checkout FIELDS, not the full form block
  CountdownTimers = 'countdown-timers', // compact/inline timer, vs. the full banner block
  Devices = 'devices', // device-frame mockups for showcasing screenshots
  Form = 'form',
  Layout = 'layout', // row/column/spacer/divider — containers, may themselves have slots
  Lists = 'lists',
  Media = 'media',
  NavigationBar = 'navigation-bar',
  Tabs = 'tabs', // single tab-item element, vs. the full tab-group block
  Text = 'text',
  Other = 'other',
}

export const ELEMENT_CATEGORY_LABELS: Record<ElementCategory, string> = {
  [ElementCategory.GrooveApps]: 'Groove Apps',
  [ElementCategory.Buttons]: 'Buttons',
  [ElementCategory.CheckoutForms]: 'Checkout Forms',
  [ElementCategory.CountdownTimers]: 'Countdown Timers',
  [ElementCategory.Devices]: 'Devices',
  [ElementCategory.Form]: 'Form',
  [ElementCategory.Layout]: 'Layout',
  [ElementCategory.Lists]: 'Lists',
  [ElementCategory.Media]: 'Media',
  [ElementCategory.NavigationBar]: 'Navigation Bar',
  [ElementCategory.Tabs]: 'Tabs',
  [ElementCategory.Text]: 'Text',
  [ElementCategory.Other]: 'Other',
};

export type EditableFieldType = 'text' | 'richtext' | 'image' | 'url' | 'link';

export interface EditableField {
  key: string;
  label: string;
  type: EditableFieldType;
}

/** A slot marks where child elements may be inserted inside this template's html. */
export interface SlotDefinition {
  /** matches `data-slot="key"` in the html */
  key: string;
  label: string;
  /** if set, only these element categories may be dropped into this slot */
  allowedCategories?: ElementCategory[];
  /** if set, this slot accepts at most N children (e.g. a button-pair slot: 2) */
  maxItems?: number;
}

export interface ElementTemplate {
  id: string;
  category: ElementCategory;
  name: string;
  description: string;
  html: string;
  editableFields: EditableField[];
  /** most elements are leaves; layout elements (row/column) may define their own slots */
  slots?: SlotDefinition[];
}
