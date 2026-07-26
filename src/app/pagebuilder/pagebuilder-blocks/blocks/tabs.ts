import { BlockCategory, BlockTemplate } from '../types';

export const tabs: BlockTemplate[] = [
  {
    id: 'tabs-01-product-details',
    category: BlockCategory.Tabs,
    name: 'Product Details Tabs',
    description: 'Underline-style tabs for switching between Description / Ingredients / Reviews on a product page.',
    html: `
<div class="w-full max-w-3xl mx-auto py-10 px-6" data-tabs-block>
  <div class="flex gap-6 border-b border-slate-200">
    <button class="pb-3 text-sm font-semibold text-slate-900 border-b-2 border-slate-900" data-tab-trigger="description" data-editable="tab-1-label">Description</button>
    <button class="pb-3 text-sm font-medium text-slate-500 hover:text-slate-900" data-tab-trigger="ingredients" data-editable="tab-2-label">Ingredients</button>
    <button class="pb-3 text-sm font-medium text-slate-500 hover:text-slate-900" data-tab-trigger="reviews" data-editable="tab-3-label">Reviews</button>
  </div>
  <div class="pt-6">
    <div data-tab-panel="description">
      <p class="text-slate-600 leading-relaxed" data-editable="tab-1-content">Micronized creatine monohydrate, unflavored, 5g per serving. Mixes clean in water or your shake — no grit, no aftertaste.</p>
    </div>
    <div data-tab-panel="ingredients" class="hidden">
      <p class="text-slate-600 leading-relaxed" data-editable="tab-2-content">Creatine monohydrate (5g). No fillers, no artificial sweeteners, no proprietary blends.</p>
    </div>
    <div data-tab-panel="reviews" class="hidden">
      <p class="text-slate-600 leading-relaxed" data-editable="tab-3-content">4.8 out of 5 stars, based on 1,240 reviews.</p>
    </div>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'tab-1-label', label: 'Tab 1 label', type: 'text' },
      { key: 'tab-2-label', label: 'Tab 2 label', type: 'text' },
      { key: 'tab-3-label', label: 'Tab 3 label', type: 'text' },
      { key: 'tab-1-content', label: 'Tab 1 content', type: 'richtext' },
      { key: 'tab-2-content', label: 'Tab 2 content', type: 'richtext' },
      { key: 'tab-3-content', label: 'Tab 3 content', type: 'richtext' },
    ],
  },
  {
    id: 'tabs-02-pill-style',
    category: BlockCategory.Tabs,
    name: 'Pill-Style Tabs',
    description: 'Rounded pill-button tab group on a light track — a softer visual alternative to underline tabs.',
    html: `
<div class="w-full max-w-3xl mx-auto py-10 px-6" data-tabs-block>
  <div class="inline-flex items-center gap-1 rounded-full bg-slate-100 p-1">
    <button class="rounded-full px-4 py-1.5 text-sm font-semibold bg-white text-slate-900 shadow-sm" data-tab-trigger="monthly" data-editable="tab-1-label">Monthly</button>
    <button class="rounded-full px-4 py-1.5 text-sm font-medium text-slate-500" data-tab-trigger="yearly" data-editable="tab-2-label">Yearly (save 20%)</button>
  </div>
  <div class="pt-6">
    <div data-tab-panel="monthly">
      <p class="text-slate-600" data-editable="tab-1-content">Billed monthly. Cancel anytime.</p>
    </div>
    <div data-tab-panel="yearly" class="hidden">
      <p class="text-slate-600" data-editable="tab-2-content">Billed annually. 20% cheaper than monthly.</p>
    </div>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'tab-1-label', label: 'Tab 1 label', type: 'text' },
      { key: 'tab-2-label', label: 'Tab 2 label', type: 'text' },
      { key: 'tab-1-content', label: 'Tab 1 content', type: 'text' },
      { key: 'tab-2-content', label: 'Tab 2 content', type: 'text' },
    ],
  },
];
