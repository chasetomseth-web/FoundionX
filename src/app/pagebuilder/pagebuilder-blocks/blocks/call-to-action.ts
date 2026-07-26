import { BlockCategory, BlockTemplate } from '../types';

export const callToAction: BlockTemplate[] = [
  {
    id: 'cta-01-centered',
    category: BlockCategory.CallToAction,
    name: 'Centered CTA',
    description: 'Single-focus, centered call to action on a dark panel. Best used as a closing section before the footer.',
    html: `
 <section class="w-full py-20 px-6" style="background-color: var(--pb-color-text)">
 <!-- Note: --pb-color-text is reused here as the CTA background so the
     section inverts against the page background. It carries dual meaning
     in this block: text color on normal sections, background color here. -->
   <div class="max-w-2xl mx-auto text-center">
     <h2 class="text-3xl sm:text-4xl font-semibold tracking-tight" style="color: var(--pb-color-bg)" data-editable="headline">Ready to get started?</h2>
     <p class="mt-4 text-lg text-slate-300" data-editable="subheadline">Set up your store in minutes — no credit card required, cancel anytime.</p>
     <div class="mt-8 flex items-center justify-center gap-3">
       <a href="#" class="inline-flex items-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition" data-editable="primary-cta">Start free trial</a>
       <a href="#" class="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/10 transition" data-editable="secondary-cta">Talk to sales</a>
     </div>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'primary-cta', label: 'Primary button text', type: 'text' },
      { key: 'secondary-cta', label: 'Secondary button text', type: 'text' },
    ],
  },
  {
    id: 'cta-02-split-image',
    category: BlockCategory.CallToAction,
    name: 'Split CTA with Image',
    description: 'Two-column CTA pairing a product image with a focused pitch and single button — good for a specific product or offer.',
    html: `
 <section class="w-full py-20 px-6" style="background-color: var(--pb-color-bg)">
   <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center rounded-2xl bg-emerald-50 p-8 sm:p-12">
     <div>
       <p class="text-sm font-semibold text-emerald-700 uppercase tracking-wide" data-editable="eyebrow">Limited batch</p>
       <h2 class="mt-2 text-3xl font-semibold tracking-tight" style="color: var(--pb-color-text)" data-editable="headline">This month's formula sells out fast.</h2>
       <p class="mt-4 text-slate-600" data-editable="body">Order before Friday to lock in your spot in this month's production run — shipped within 5 days.</p>
       <a href="#" class="mt-6 inline-flex items-center rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition" data-editable="cta-text">Reserve yours</a>
     </div>
     <div class="rounded-xl overflow-hidden bg-white/60 aspect-[4/3]">
       <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80" alt="" class="w-full h-full object-cover" data-editable="image" />
     </div>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'eyebrow', label: 'Eyebrow text', type: 'text' },
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'body', label: 'Body text', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
];
