import { BlockCategory, BlockTemplate } from '../types';

export const pricing: BlockTemplate[] = [
  {
    id: 'pricing-01-three-tier',
    category: BlockCategory.Pricing,
    name: 'Three-Tier Pricing Table',
    description: 'Classic three-column pricing grid with a highlighted "most popular" middle plan.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-5xl mx-auto">
    <h2 class="text-3xl font-semibold text-center text-slate-900" data-editable="headline">Choose your plan</h2>
    <div class="mt-12 grid md:grid-cols-3 gap-6">
      <div class="rounded-2xl border border-slate-200 p-8">
        <h3 class="font-semibold text-slate-900" data-editable="plan-1-name">One-time</h3>
        <p class="mt-4 text-3xl font-bold text-slate-900" data-editable="plan-1-price">$24</p>
        <p class="text-sm text-slate-500">per bottle</p>
        <a href="#" class="mt-6 block text-center rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition" data-editable="plan-1-cta">Buy once</a>
      </div>
      <div class="rounded-2xl border-2 border-slate-900 p-8 relative">
        <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white" data-editable="plan-2-badge">Most popular</span>
        <h3 class="font-semibold text-slate-900" data-editable="plan-2-name">Subscribe monthly</h3>
        <p class="mt-4 text-3xl font-bold text-slate-900" data-editable="plan-2-price">$20</p>
        <p class="text-sm text-slate-500">per bottle, save 15%</p>
        <a href="#" class="mt-6 block text-center rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="plan-2-cta">Subscribe</a>
      </div>
      <div class="rounded-2xl border border-slate-200 p-8">
        <h3 class="font-semibold text-slate-900" data-editable="plan-3-name">3-pack bundle</h3>
        <p class="mt-4 text-3xl font-bold text-slate-900" data-editable="plan-3-price">$60</p>
        <p class="text-sm text-slate-500">$20/bottle, one-time</p>
        <a href="#" class="mt-6 block text-center rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition" data-editable="plan-3-cta">Buy bundle</a>
      </div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'plan-1-name', label: 'Plan 1 name', type: 'text' },
      { key: 'plan-1-price', label: 'Plan 1 price', type: 'text' },
      { key: 'plan-1-cta', label: 'Plan 1 button', type: 'text' },
      { key: 'plan-2-badge', label: 'Plan 2 badge', type: 'text' },
      { key: 'plan-2-name', label: 'Plan 2 name', type: 'text' },
      { key: 'plan-2-price', label: 'Plan 2 price', type: 'text' },
      { key: 'plan-2-cta', label: 'Plan 2 button', type: 'text' },
      { key: 'plan-3-name', label: 'Plan 3 name', type: 'text' },
      { key: 'plan-3-price', label: 'Plan 3 price', type: 'text' },
      { key: 'plan-3-cta', label: 'Plan 3 button', type: 'text' },
    ],
  },
  {
    id: 'pricing-02-single-comparison',
    category: BlockCategory.Pricing,
    name: 'Single Plan with Feature Comparison',
    description: "One pricing card next to a checklist comparing what's included vs. buying individually — good for a single subscription product.",
    html: `
<section class="w-full bg-slate-50 py-20 px-6">
  <div class="max-w-4xl mx-auto grid md:grid-cols-2 gap-8 items-center">
    <div>
      <h2 class="text-2xl font-semibold text-slate-900" data-editable="headline">What's included</h2>
      <ul class="mt-6 space-y-3 text-sm text-slate-700">
        <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="feature-1">Free shipping every month</span></li>
        <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="feature-2">Skip or cancel anytime</span></li>
        <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="feature-3">15% off every order</span></li>
        <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="feature-4">Priority customer support</span></li>
      </ul>
    </div>
    <div class="rounded-2xl bg-white ring-1 ring-slate-200 p-8 text-center">
      <p class="text-sm font-medium text-slate-500" data-editable="plan-name">Monthly subscription</p>
      <p class="mt-2 text-4xl font-bold text-slate-900"><span data-editable="price">$20</span><span class="text-base font-medium text-slate-500">/mo</span></p>
      <a href="#" class="mt-6 block rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="cta-text">Start subscription</a>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'feature-1', label: 'Feature 1', type: 'text' },
      { key: 'feature-2', label: 'Feature 2', type: 'text' },
      { key: 'feature-3', label: 'Feature 3', type: 'text' },
      { key: 'feature-4', label: 'Feature 4', type: 'text' },
      { key: 'plan-name', label: 'Plan name', type: 'text' },
      { key: 'price', label: 'Price', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
    ],
  },
];
