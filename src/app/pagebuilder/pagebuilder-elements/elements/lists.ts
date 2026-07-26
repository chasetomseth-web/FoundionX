import { ElementCategory, ElementTemplate } from '../types';

export const lists: ElementTemplate[] = [
  {
    id: 'el-list-01-checkmark',
    category: ElementCategory.Lists,
    name: 'Checkmark List',
    description: 'Bulleted list with checkmark icons — for feature/benefit lists.',
    html: `
<ul class="space-y-2.5 text-sm text-slate-700">
  <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="item-1">First point</span></li>
  <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="item-2">Second point</span></li>
  <li class="flex items-center gap-2"><svg class="h-4 w-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg><span data-editable="item-3">Third point</span></li>
</ul>`.trim(),
    editableFields: [
      { key: 'item-1', label: 'Item 1', type: 'text' },
      { key: 'item-2', label: 'Item 2', type: 'text' },
      { key: 'item-3', label: 'Item 3', type: 'text' },
    ],
  },
  {
    id: 'el-list-02-numbered',
    category: ElementCategory.Lists,
    name: 'Numbered List',
    description: 'Ordered list with styled number badges — for step-by-step content.',
    html: `
<ol class="space-y-3">
  <li class="flex gap-3"><span class="flex-shrink-0 h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">1</span><span class="text-sm text-slate-700" data-editable="step-1">First step</span></li>
  <li class="flex gap-3"><span class="flex-shrink-0 h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">2</span><span class="text-sm text-slate-700" data-editable="step-2">Second step</span></li>
</ol>`.trim(),
    editableFields: [
      { key: 'step-1', label: 'Step 1', type: 'text' },
      { key: 'step-2', label: 'Step 2', type: 'text' },
    ],
  },
];
