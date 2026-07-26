import { BlockCategory, BlockTemplate } from '../types';

export const countdownTimers: BlockTemplate[] = [
  {
    id: 'countdown-01-flash-sale-banner',
    category: BlockCategory.CountdownTimers,
    name: 'Flash Sale Countdown Banner',
    description: 'Full-width dark banner with a live digit countdown, for a fixed-end-time sale. Wire the data-countdown attribute to your end timestamp.',
    html: `
<section class="w-full bg-rose-600 py-10 px-6" data-countdown-block data-countdown-target="2026-12-31T23:59:59Z">
  <div class="max-w-4xl mx-auto text-center">
    <p class="text-white/90 text-sm font-semibold uppercase tracking-wide" data-editable="label">Flash sale ends in</p>
    <div class="mt-4 flex items-center justify-center gap-3 sm:gap-6">
      <div class="bg-white/10 rounded-lg px-4 py-3 min-w-[70px]"><span class="block text-3xl font-bold text-white" data-countdown-days>02</span><span class="block text-xs text-white/70 mt-1">Days</span></div>
      <div class="bg-white/10 rounded-lg px-4 py-3 min-w-[70px]"><span class="block text-3xl font-bold text-white" data-countdown-hours>14</span><span class="block text-xs text-white/70 mt-1">Hours</span></div>
      <div class="bg-white/10 rounded-lg px-4 py-3 min-w-[70px]"><span class="block text-3xl font-bold text-white" data-countdown-minutes>26</span><span class="block text-xs text-white/70 mt-1">Min</span></div>
      <div class="bg-white/10 rounded-lg px-4 py-3 min-w-[70px]"><span class="block text-3xl font-bold text-white" data-countdown-seconds>09</span><span class="block text-xs text-white/70 mt-1">Sec</span></div>
    </div>
    <a href="#" class="mt-6 inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition" data-editable="cta-text">Shop the sale</a>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
    ],
  },
  {
    id: 'countdown-02-evergreen-inline',
    category: BlockCategory.CountdownTimers,
    name: 'Evergreen Inline Countdown',
    description: 'Compact inline timer meant for a rolling/evergreen offer (e.g. "resets every visit") next to a product or cart.',
    html: `
<div class="w-full max-w-md mx-auto bg-white rounded-xl ring-1 ring-slate-200 p-5" data-countdown-block data-countdown-duration-seconds="900">
  <div class="flex items-center justify-between">
    <p class="text-sm font-medium text-slate-900" data-editable="label">Your discount is reserved for:</p>
    <span class="font-mono text-lg font-semibold text-slate-900" data-countdown-mmss>14:59</span>
  </div>
  <div class="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
    <div class="h-full bg-slate-900" data-countdown-progress style="width: 100%"></div>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'label', label: 'Label', type: 'text' },
    ],
  },
];
