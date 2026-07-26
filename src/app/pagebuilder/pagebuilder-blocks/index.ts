import { BlockTemplate, BlockCategory, CATEGORY_LABELS } from './types';
import { emptyBlocks } from './blocks/empty-blocks';
import { alertBars } from './blocks/alert-bars';
import { callToAction } from './blocks/call-to-action';
import { checkoutForms } from './blocks/checkout-forms';
import { contactUs } from './blocks/contact-us';
import { content } from './blocks/content';
import { countdownTimers } from './blocks/countdown-timers';
import { downloadBoxes } from './blocks/download-boxes';
import { features } from './blocks/features';
import { footers } from './blocks/footers';
import { gallery } from './blocks/gallery';
import { headers } from './blocks/headers';
import { navigationBars } from './blocks/navigation-bars';
import { optInForms } from './blocks/opt-in-forms';
import { pricing } from './blocks/pricing';
import { progressBars } from './blocks/progress-bars';
import { tabs } from './blocks/tabs';
import { team } from './blocks/team';
import { testimonials } from './blocks/testimonials';

export * from './types';

/** The full static block library. Add new blocks by appending to the
 *  relevant category file — nothing else needs to change. */
export const BLOCK_LIBRARY: BlockTemplate[] = [
  ...emptyBlocks,
  ...alertBars,
  ...callToAction,
  ...checkoutForms,
  ...contactUs,
  ...content,
  ...countdownTimers,
  ...downloadBoxes,
  ...features,
  ...footers,
  ...gallery,
  ...headers,
  ...navigationBars,
  ...optInForms,
  ...pricing,
  ...progressBars,
  ...tabs,
  ...team,
  ...testimonials,
];

export function getBlocksByCategory(category: BlockCategory): BlockTemplate[] {
  return BLOCK_LIBRARY.filter((b) => b.category === category);
}

export function getBlockById(id: string): BlockTemplate | undefined {
  return BLOCK_LIBRARY.find((b) => b.id === id);
}

/** For rendering the block picker sidebar, grouped and labeled in a fixed order. */
export const CATEGORY_ORDER: BlockCategory[] = [
  BlockCategory.Headers,
  BlockCategory.NavigationBars,
  BlockCategory.CallToAction,
  BlockCategory.Features,
  BlockCategory.Content,
  BlockCategory.Gallery,
  BlockCategory.Testimonials,
  BlockCategory.Team,
  BlockCategory.Pricing,
  BlockCategory.OptInForms,
  BlockCategory.ContactUs,
  BlockCategory.CheckoutForms,
  BlockCategory.DownloadBoxes,
  BlockCategory.CountdownTimers,
  BlockCategory.ProgressBars,
  BlockCategory.Tabs,
  BlockCategory.AlertBars,
  BlockCategory.Footers,
  BlockCategory.EmptyBlocks,
];

export function getBlockPickerSections() {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    blocks: getBlocksByCategory(category),
  }));
}
