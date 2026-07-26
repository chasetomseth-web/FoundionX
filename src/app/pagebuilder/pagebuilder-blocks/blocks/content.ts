import { BlockCategory, BlockTemplate } from '../types';

export const content: BlockTemplate[] = [
  {
    id: 'content-01-image-text-split',
    category: BlockCategory.Content,
    name: 'Image + Text Split',
    description: 'Classic two-column content block: image on one side, heading and body copy on the other.',
    html: `
 <section class="w-full py-20 px-6" style="background-color: var(--pb-color-bg)">
   <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
     <div class="rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100">
       <img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80" alt="" class="w-full h-full object-cover" data-editable="image" />
     </div>
     <div>
       <p class="text-sm font-semibold text-slate-500 uppercase tracking-wide" data-editable="eyebrow">Our approach</p>
       <h2 class="mt-2 text-3xl font-semibold tracking-tight" style="color: var(--pb-color-text)" data-editable="headline">Third-party tested, batch by batch.</h2>
       <p class="mt-4 text-slate-600 leading-relaxed" data-editable="body">Every batch we produce is tested by an independent lab before it ships — for purity, dosage accuracy, and banned substances. The certificate ships with every order.</p>
     </div>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'body', label: 'Body text', type: 'richtext' },
    ],
  },
  {
    id: 'content-02-pull-quote',
    category: BlockCategory.Content,
    name: 'Text Block with Pull Quote',
    description: 'Long-form text section with a large centered pull quote breaking up the copy — good for brand story or founder letter pages.',
    html: `
 <section class="w-full py-20 px-6" style="background-color: var(--pb-color-bg)">
   <div class="max-w-2xl mx-auto">
     <h2 class="text-2xl font-semibold tracking-tight" style="color: var(--pb-color-text)" data-editable="headline">Why we started this</h2>
     <p class="mt-4 text-slate-600 leading-relaxed" data-editable="body-1">We were tired of supplement labels that hid more than they told you. So we built a brand around one rule: if it's not on the label, it's not in the bottle.</p>
     <blockquote class="my-8 border-l-4 border-slate-900 pl-6 py-1">
       <p class="text-xl font-medium text-slate-900 leading-snug" data-editable="quote">"Transparency isn't a marketing angle for us — it's the whole product."</p>
     </blockquote>
     <p class="text-slate-600 leading-relaxed" data-editable="body-2">Every ingredient, every dose, every test result is public. That's not going to change as we grow.</p>
   </div>
 </section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'body-1', label: 'Body paragraph 1', type: 'richtext' },
      { key: 'quote', label: 'Pull quote', type: 'text' },
      { key: 'body-2', label: 'Body paragraph 2', type: 'richtext' },
    ],
  },
  {
    id: 'content-03-flexible-container',
    category: BlockCategory.Content,
    name: 'Flexible Content Container',
    description: 'A blank, styled section with ONE open slot — build the inside freely from the Elements panel (text, buttons, media, lists, etc.) instead of filling in fixed fields. This is the composable counterpart to the fixed-field blocks above: proof-of-concept for the slot system, same pattern extends to any block.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-3xl mx-auto" data-slot="content"></div>
</section>`.trim(),
    editableFields: [],
    slots: [
      { key: 'content', label: 'Section content' },
    ],
  },
];
