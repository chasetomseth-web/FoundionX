import { BlockCategory, BlockTemplate } from '../types';

export const testimonials: BlockTemplate[] = [
  {
    id: 'testimonials-01-grid',
    category: BlockCategory.Testimonials,
    name: 'Testimonial Grid',
    description: 'Three-column grid of short customer quotes with name, avatar, and star rating.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-6xl mx-auto">
    <h2 class="text-3xl font-semibold text-center text-slate-900" data-editable="headline">What customers say</h2>
    <div class="mt-12 grid sm:grid-cols-3 gap-6">
      <div class="rounded-xl bg-slate-50 p-6">
        <div class="flex gap-0.5 text-amber-400">★★★★★</div>
        <p class="mt-3 text-sm text-slate-700" data-editable="quote-1">"Mixes completely clean, no grit at all. Been using it daily for 6 months."</p>
        <p class="mt-4 text-sm font-semibold text-slate-900" data-editable="name-1">Marcus T.</p>
      </div>
      <div class="rounded-xl bg-slate-50 p-6">
        <div class="flex gap-0.5 text-amber-400">★★★★★</div>
        <p class="mt-3 text-sm text-slate-700" data-editable="quote-2">"Love that the lab results are just posted publicly. Sold me instantly."</p>
        <p class="mt-4 text-sm font-semibold text-slate-900" data-editable="name-2">Alina P.</p>
      </div>
      <div class="rounded-xl bg-slate-50 p-6">
        <div class="flex gap-0.5 text-amber-400">★★★★★</div>
        <p class="mt-3 text-sm text-slate-700" data-editable="quote-3">"Shipping was faster than expected and the subscription is easy to manage."</p>
        <p class="mt-4 text-sm font-semibold text-slate-900" data-editable="name-3">Devon R.</p>
      </div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'quote-1', label: 'Quote 1', type: 'text' },
      { key: 'name-1', label: 'Name 1', type: 'text' },
      { key: 'quote-2', label: 'Quote 2', type: 'text' },
      { key: 'name-2', label: 'Name 2', type: 'text' },
      { key: 'quote-3', label: 'Quote 3', type: 'text' },
      { key: 'name-3', label: 'Name 3', type: 'text' },
    ],
  },
  {
    id: 'testimonials-02-large-single',
    category: BlockCategory.Testimonials,
    name: 'Large Single Testimonial',
    description: 'One oversized featured testimonial with a photo — for a hero-adjacent trust signal.',
    html: `
<section class="w-full bg-slate-900 py-20 px-6">
  <div class="max-w-3xl mx-auto text-center">
    <div class="flex justify-center gap-0.5 text-amber-400 text-lg">★★★★★</div>
    <p class="mt-6 text-2xl font-medium text-white leading-snug" data-editable="quote">"I've tried five other creatine brands. This is the only one where the label actually matches the lab report."</p>
    <div class="mt-6 flex items-center justify-center gap-3">
      <div class="h-10 w-10 rounded-full overflow-hidden bg-slate-700"><img src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=200&q=80" class="w-full h-full object-cover" data-editable="photo" /></div>
      <div class="text-left">
        <p class="text-sm font-semibold text-white" data-editable="name">Sam Okafor</p>
        <p class="text-xs text-slate-400" data-editable="title">Verified buyer</p>
      </div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'quote', label: 'Quote', type: 'text' },
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'title', label: 'Title/subtitle', type: 'text' },
    ],
  },
];
