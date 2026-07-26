import { BlockCategory, BlockTemplate } from '../types';

export const progressBars: BlockTemplate[] = [
  {
    id: 'progress-01-free-shipping-goal',
    category: BlockCategory.ProgressBars,
    name: 'Free Shipping Goal Bar',
    description: 'Cart-style progress bar showing distance to a free-shipping threshold. Wire data-progress-value to the current cart total.',
    html: `
<div class="w-full max-w-md mx-auto bg-white rounded-xl ring-1 ring-slate-200 p-5" data-progress-block data-progress-goal="75">
  <p class="text-sm text-slate-700" data-editable="message">You're <span class="font-semibold text-slate-900" data-progress-remaining>$18</span> away from free shipping!</p>
  <div class="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
    <div class="h-full rounded-full bg-emerald-500" data-progress-fill style="width: 76%"></div>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'message', label: 'Message', type: 'text' },
    ],
  },
  {
    id: 'progress-02-multi-step',
    category: BlockCategory.ProgressBars,
    name: 'Multi-Step Progress Indicator',
    description: 'Labeled step tracker for checkout or onboarding flows, showing current step against the total.',
    html: `
<div class="w-full max-w-lg mx-auto py-4">
  <div class="flex items-center">
    <div class="flex flex-col items-center">
      <div class="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">1</div>
      <span class="mt-2 text-xs font-medium text-slate-900" data-editable="step-1-label">Cart</span>
    </div>
    <div class="flex-1 h-0.5 bg-slate-900 mx-2"></div>
    <div class="flex flex-col items-center">
      <div class="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">2</div>
      <span class="mt-2 text-xs font-medium text-slate-900" data-editable="step-2-label">Shipping</span>
    </div>
    <div class="flex-1 h-0.5 bg-slate-200 mx-2"></div>
    <div class="flex flex-col items-center">
      <div class="h-8 w-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-xs font-semibold">3</div>
      <span class="mt-2 text-xs font-medium text-slate-400" data-editable="step-3-label">Payment</span>
    </div>
  </div>
</div>`.trim(),
    editableFields: [
      { key: 'step-1-label', label: 'Step 1 label', type: 'text' },
      { key: 'step-2-label', label: 'Step 2 label', type: 'text' },
      { key: 'step-3-label', label: 'Step 3 label', type: 'text' },
    ],
  },
];
