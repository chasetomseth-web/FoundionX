import { BlockCategory, BlockTemplate } from '../types';

export const alertBars: BlockTemplate[] = [
  {
    id: 'alert-01-announcement-top',
    category: BlockCategory.AlertBars,
    name: 'Top Announcement Bar',
    description: 'Slim, full-width bar for site-wide announcements with an inline link. Sits above the header.',
    html: `
<div class="w-full bg-slate-900 text-white text-sm">
  <div class="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-2 text-center">
    <span data-editable="message">Free shipping on orders over $75 — through Sunday.</span>
    <a href="#" class="underline underline-offset-2 font-medium hover:text-slate-200" data-editable="link-text">Shop now</a>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'message', label: 'Message', type: 'text' },
      { key: 'link-text', label: 'Link text', type: 'text' },
    ],
  },
  {
    id: 'alert-02-urgency-dismissible',
    category: BlockCategory.AlertBars,
    name: 'Dismissible Urgency Bar',
    description: 'High-contrast promo bar with a close button, meant for time-boxed sales or urgent notices.',
    html: `
<div class="w-full bg-amber-400 text-slate-900" x-data="{ open: true }" x-show="open">
  <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
    <div class="flex items-center gap-2 text-sm font-medium">
      <svg class="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
      <span data-editable="message">Sale ends in 24 hours — 20% off with code SUMMER20.</span>
    </div>
    <button type="button" class="flex-shrink-0 rounded-full p-1 hover:bg-amber-500/40" aria-label="Dismiss" onclick="this.closest('div.w-full').remove()">
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
    </button>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'message', label: 'Message', type: 'text' },
    ],
  },
];
