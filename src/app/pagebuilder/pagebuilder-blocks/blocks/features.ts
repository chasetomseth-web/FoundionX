import { BlockCategory, BlockTemplate } from '../types';

export const features: BlockTemplate[] = [
  {
    id: 'features-01-icon-grid',
    category: BlockCategory.Features,
    name: 'Icon Grid Features',
    description: 'Three or four-column grid of icon + heading + description, for scannable feature/benefit lists.',
    html: `
 <section class="w-full py-20 px-6" style="background-color: var(--pb-color-bg)">
   <div class="max-w-6xl mx-auto">
     <div class="max-w-2xl mx-auto text-center">
       <h2 class="text-3xl font-semibold tracking-tight" style="color: var(--pb-color-text)" data-editable="headline">Built for people who actually train</h2>
     </div>
     <div class="mt-14 grid sm:grid-cols-3 gap-10">
       <div class="text-center">
         <div class="mx-auto h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
           <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
         </div>
         <h3 class="mt-4 font-semibold" style="color: var(--pb-color-text)" data-editable="feature-1-title">Third-party tested</h3>
         <p class="mt-1.5 text-sm text-slate-600" data-editable="feature-1-body">Every batch verified by an independent lab, with results published publicly.</p>
       </div>
       <div class="text-center">
         <div class="mx-auto h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
           <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
         </div>
         <h3 class="mt-4 font-semibold" style="color: var(--pb-color-text)" data-editable="feature-2-title">Ships in 48 hours</h3>
         <p class="mt-1.5 text-sm text-slate-600" data-editable="feature-2-body">Orders placed before 2pm ship the same day from our warehouse.</p>
       </div>
       <div class="text-center">
         <div class="mx-auto h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
           <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>
         </div>
         <h3 class="mt-4 font-semibold" style="color: var(--pb-color-text)" data-editable="feature-3-title">No-questions returns</h3>
         <p class="mt-1.5 text-sm text-slate-600" data-editable="feature-3-body">Not right for you? Return an opened bottle within 30 days, full refund.</p>
       </div>
     </div>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'feature-1-title', label: 'Feature 1 title', type: 'text' },
      { key: 'feature-1-body', label: 'Feature 1 body', type: 'text' },
      { key: 'feature-2-title', label: 'Feature 2 title', type: 'text' },
      { key: 'feature-2-body', label: 'Feature 2 body', type: 'text' },
      { key: 'feature-3-title', label: 'Feature 3 title', type: 'text' },
      { key: 'feature-3-body', label: 'Feature 3 body', type: 'text' },
    ],
  },
  {
    id: 'features-02-alternating-rows',
    category: BlockCategory.Features,
    name: 'Alternating Feature Rows',
    description: 'Stacked rows alternating image-left/image-right, for a smaller set of features that each need more explanation.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-6xl mx-auto space-y-20">
    <div class="grid md:grid-cols-2 gap-10 items-center">
      <div class="rounded-2xl overflow-hidden aspect-video bg-slate-100"><img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80" class="w-full h-full object-cover" data-editable="row-1-image" /></div>
      <div>
        <h3 class="text-2xl font-semibold text-slate-900" data-editable="row-1-title">Formulated with real dosages</h3>
        <p class="mt-3 text-slate-600" data-editable="row-1-body">No proprietary blends hiding underdosed ingredients — every amount is printed on the label, matched to the studies behind it.</p>
      </div>
    </div>
    <div class="grid md:grid-cols-2 gap-10 items-center">
      <div class="md:order-2 rounded-2xl overflow-hidden aspect-video bg-slate-100"><img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80" class="w-full h-full object-cover" data-editable="row-2-image" /></div>
      <div class="md:order-1">
        <h3 class="text-2xl font-semibold text-slate-900" data-editable="row-2-title">Subscribe and save 15%</h3>
        <p class="mt-3 text-slate-600" data-editable="row-2-body">Set your own delivery schedule, skip or cancel anytime — no commitment, no phone calls required.</p>
      </div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'row-1-image', label: 'Row 1 image', type: 'image' },
      { key: 'row-1-title', label: 'Row 1 title', type: 'text' },
      { key: 'row-1-body', label: 'Row 1 body', type: 'text' },
      { key: 'row-2-image', label: 'Row 2 image', type: 'image' },
      { key: 'row-2-title', label: 'Row 2 title', type: 'text' },
      { key: 'row-2-body', label: 'Row 2 body', type: 'text' },
    ],
  },
];
