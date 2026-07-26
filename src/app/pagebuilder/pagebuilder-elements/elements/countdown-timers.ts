import { ElementCategory, ElementTemplate } from '../types';

export const countdownTimers: ElementTemplate[] = [
  {
    id: 'el-countdown-01-inline-compact',
    category: ElementCategory.CountdownTimers,
    name: 'Inline Compact Timer',
    description: 'Small text-only countdown to drop next to a price or button, rather than a full banner.',
    html: `<span class="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600" data-countdown-block data-countdown-duration-seconds="900"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6l4 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg><span data-countdown-mmss>14:59</span> <span data-editable="label">left at this price</span></span>`,
    editableFields: [{ key: 'label', label: 'Trailing label', type: 'text' }],
  },
  {
    id: 'el-countdown-02-badge',
    category: ElementCategory.CountdownTimers,
    name: 'Countdown Badge',
    description: 'Pill-shaped badge countdown, for overlaying on a product image or card corner.',
    html: `<span class="inline-flex items-center rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white" data-countdown-block data-countdown-duration-seconds="3600">Ends in <span class="ml-1" data-countdown-mmss>59:59</span></span>`,
    editableFields: [],
  },
];
