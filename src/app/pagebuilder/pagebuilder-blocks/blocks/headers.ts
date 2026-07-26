import { BlockCategory, BlockTemplate } from '../types';

export const headers: BlockTemplate[] = [
  {
    id: 'header-01-centered-hero',
    category: BlockCategory.Headers,
    name: 'Centered Hero Header',
    description: 'Full-width centered hero with headline, subheadline, and dual CTAs over a subtle background.',
    html: `
 <section class="w-full bg-gradient-to-b from-emerald-50 to-white py-24 px-6">
   <div class="max-w-3xl mx-auto text-center">
     <p class="text-sm font-semibold text-emerald-700 uppercase tracking-wide" data-editable="eyebrow">Now shipping nationwide</p>
     <h1 class="mt-3 text-4xl sm:text-5xl font-bold tracking-tight" style="color: var(--pb-color-text)" data-editable="headline">Creatine that does exactly what the label says.</h1>
     <p class="mt-5 text-lg text-slate-600" data-editable="subheadline">5g of pure micronized creatine monohydrate, third-party tested, zero fillers.</p>
     <div class="mt-8 flex items-center justify-center gap-3">
       <a href="#" class="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="primary-cta">Shop now</a>
       <a href="#" class="rounded-lg px-6 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50 transition" data-editable="secondary-cta">See lab results</a>
     </div>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'primary-cta', label: 'Primary button', type: 'text' },
      { key: 'secondary-cta', label: 'Secondary button', type: 'text' },
    ],
  },
  {
    id: 'header-02-split-image',
    category: BlockCategory.Headers,
    name: 'Split Hero with Image',
    description: 'Two-column hero: copy and CTA on the left, full-bleed product image on the right.',
    html: `
 <section class="w-full py-16 px-6" style="background-color: var(--pb-color-bg)">
   <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
     <div>
       <h1 class="text-4xl font-bold tracking-tight" style="color: var(--pb-color-text)" data-editable="headline">Recover faster. Train harder.</h1>
       <p class="mt-5 text-lg text-slate-600" data-editable="subheadline">Our post-workout blend is dosed to clinical amounts — no guessing, no proprietary blends.</p>
       <a href="#" class="mt-8 inline-flex rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="cta-text">Shop recovery</a>
     </div>
     <div class="rounded-2xl overflow-hidden aspect-square bg-slate-100">
       <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80" class="w-full h-full object-cover" data-editable="image" />
     </div>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
];
