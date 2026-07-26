import { BlockCategory, BlockTemplate } from '../types';

export const optInForms: BlockTemplate[] = [
  {
    id: 'optin-01-centered-newsletter',
    category: BlockCategory.OptInForms,
    name: 'Centered Newsletter Opt-In',
    description: 'Simple centered email capture with inline submit — for a general newsletter/discount signup.',
    html: `
<section class="w-full bg-slate-50 py-20 px-6">
  <div class="max-w-lg mx-auto text-center">
    <h2 class="text-2xl font-semibold tracking-tight text-slate-900" data-editable="headline">Get 10% off your first order</h2>
    <p class="mt-2 text-slate-600" data-editable="subheadline">Sign up for restock alerts, training tips, and early access to sales.</p>
    <form class="mt-6 flex gap-2">
      <input type="email" placeholder="Email address" class="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
      <button type="submit" class="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="cta-text">Sign up</button>
    </form>
    <p class="mt-3 text-xs text-slate-400" data-editable="disclaimer">No spam. Unsubscribe anytime.</p>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
      { key: 'disclaimer', label: 'Disclaimer text', type: 'text' },
    ],
  },
  {
    id: 'optin-02-lead-magnet-split',
    category: BlockCategory.OptInForms,
    name: 'Lead Magnet Opt-In (Split)',
    description: 'Two-column opt-in offering a specific resource (guide, quiz, checklist) in exchange for an email.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center rounded-2xl bg-indigo-50 p-8 sm:p-12">
    <div>
      <p class="text-sm font-semibold text-indigo-700 uppercase tracking-wide" data-editable="eyebrow">Free download</p>
      <h2 class="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900" data-editable="headline">The 4-week strength program we give every new customer.</h2>
      <p class="mt-3 text-slate-600" data-editable="body">Enter your email and we'll send the full PDF plan, plus a printable log sheet.</p>
      <form class="mt-6 flex flex-col sm:flex-row gap-3">
        <input type="email" placeholder="Email address" class="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600" />
        <button type="submit" class="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition" data-editable="cta-text">Send it to me</button>
      </form>
    </div>
    <div class="rounded-xl overflow-hidden aspect-[4/3] bg-white/60">
      <img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80" class="w-full h-full object-cover" data-editable="image" />
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'body', label: 'Body text', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
      { key: 'image', label: 'Image', type: 'image' },
    ],
  },
];
