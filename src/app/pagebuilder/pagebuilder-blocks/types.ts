import { THEME_TOKENS, type ThemeToken } from './theme';

/**
 * Pagebuilder block system — core types
 *
 * A "block" is a self-contained, styled chunk of markup (Tailwind classes,
 * inline-safe, no external JS dependencies unless noted) that the pagebuilder
 * can insert into a page. Blocks are DATA (registry entries), not React
 * components — this keeps them renderable both server-side (SSR the page)
 * and inside the builder's live canvas, and keeps the door open for users
 * to paste their own raw HTML using the exact same rendering path.
 *
 * v2: blocks can now be composable. A block's html may declare
 * `data-slot="name"` regions; children (Elements from ../pagebuilder-elements,
 * or even other Blocks) can be placed inside a slot. See render.ts for how
 * slot composition is resolved, and pagebuilder-elements/types.ts for the
 * element-level counterpart to this file.
 */

export enum BlockCategory {
  EmptyBlocks = 'empty-blocks',
  AlertBars = 'alert-bars',
  CallToAction = 'call-to-action',
  CheckoutForms = 'checkout-forms',
  ContactUs = 'contact-us',
  Content = 'content',
  CountdownTimers = 'countdown-timers',
  DownloadBoxes = 'download-boxes',
  Features = 'features',
  Footers = 'footers',
  Gallery = 'gallery',
  Headers = 'headers',
  NavigationBars = 'navigation-bars',
  OptInForms = 'opt-in-forms',
  Pricing = 'pricing',
  ProgressBars = 'progress-bars',
  Tabs = 'tabs',
  Team = 'team',
  Testimonials = 'testimonials',
  /** Not a static-library category — see pages.ts / getPagesAsBlocks(). Existing
   *  pages (core, template, landing) surface in the picker under this category. */
  Pages = 'pages',
}

export const CATEGORY_LABELS: Record<BlockCategory, string> = {
  [BlockCategory.EmptyBlocks]: 'Empty Blocks',
  [BlockCategory.AlertBars]: 'Alert Bars',
  [BlockCategory.CallToAction]: 'Call to Action',
  [BlockCategory.CheckoutForms]: 'Checkout Forms',
  [BlockCategory.ContactUs]: 'Contact Us',
  [BlockCategory.Content]: 'Content',
  [BlockCategory.CountdownTimers]: 'Countdown Timers',
  [BlockCategory.DownloadBoxes]: 'Download Boxes',
  [BlockCategory.Features]: 'Features',
  [BlockCategory.Footers]: 'Footers',
  [BlockCategory.Gallery]: 'Gallery',
  [BlockCategory.Headers]: 'Headers',
  [BlockCategory.NavigationBars]: 'Navigation Bars',
  [BlockCategory.OptInForms]: 'Opt-In Forms',
  [BlockCategory.Pricing]: 'Pricing',
  [BlockCategory.ProgressBars]: 'Progress Bars',
  [BlockCategory.Tabs]: 'Tabs',
  [BlockCategory.Team]: 'Team',
  [BlockCategory.Testimonials]: 'Testimonials',
  [BlockCategory.Pages]: 'Pages',
};

export type EditableFieldType = 'text' | 'richtext' | 'image' | 'url' | 'link';

export interface EditableField {
  /** must match a `data-editable="key"` attribute inside the block's html */
  key: string;
  label: string;
  type: EditableFieldType;
}

export interface SlotDefinition {
  /** matches `data-slot="key"` in the html */
  key: string;
  label: string;
  maxItems?: number;
}

/**
 * Per-instance style overrides for a PageSection.
 *
 * Keys match the Phase 1 style panel controls. Values are raw CSS values
 * (e.g. "#ff0000", "16px", "600", "center") — not theme token references.
 * Theme token overrides are handled separately via the theme CSS variables.
 */
export interface InstanceStyle {
  backgroundColor?: string;
  textColor?: string;
  paddingTop?: string;
  paddingBottom?: string;
  paddingX?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: string;
  borderRadius?: string;
}

export interface BlockTemplate {
  /** stable id, e.g. "cta-01-centered-gradient" — never reuse/rename once shipped */
  id: string;
  category: BlockCategory;
  name: string;
  description: string;
  /** self-contained Tailwind markup; must not depend on page-level CSS */
  html: string;
  editableFields: EditableField[];
  /** named insertion points inside `html` where child ElementInstances may be placed */
  slots?: SlotDefinition[];
}

/** A block or element placed on an actual page. Recursive: a 'template'
 *  instance may have `children` keyed by slot name if its template defines slots. */
export interface PageSectionInstance {
  id: string;
  order: number;
  /** 'template' = built from a registry (block OR element) id + field overrides.
   *  'custom-html' = raw user-authored HTML, sanitized at save time.
   *  'page-embed' = references another existing page's own sections (see pages.ts). */
  kind: 'template' | 'custom-html' | 'page-embed';
  templateId?: string;
  fieldValues?: Record<string, string>;
  customHtml?: string;
  /** for 'page-embed': the id/slug of the referenced page */
  embeddedPageId?: string;
  /** children placed into this instance's slots, keyed by slot key, ordered within each */
  children?: Record<string, PageSectionInstance[]>;
  /** per-instance style overrides from the Phase 1 style panel */
  styleValues?: InstanceStyle;
  /** Stage A component-tree model: when present, this section renders via
   *  ComponentTreeRenderer instead of the string-template path in render.ts. */
  componentTree?: unknown;
}
