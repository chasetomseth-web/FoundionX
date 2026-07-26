import { BlockCategory, BlockTemplate } from '../types';

export const emptyBlocks: BlockTemplate[] = [
  {
    id: 'empty-01-spacer-divider',
    category: BlockCategory.EmptyBlocks,
    name: 'Spacer with Divider',
    description: 'A blank vertical-rhythm section with a centered hairline divider. Drop it between two blocks to add breathing room without adding content.',
    html: `
<section class="w-full py-16 px-6">
  <div class="max-w-5xl mx-auto flex items-center gap-4" data-empty-region>
    <span class="h-px flex-1 bg-slate-200"></span>
    <span class="h-1.5 w-1.5 rounded-full bg-slate-300"></span>
    <span class="h-px flex-1 bg-slate-200"></span>
  </div>
</section>`.trim(),
    editableFields: [],
  },
  {
    id: 'empty-02-blank-canvas',
    category: BlockCategory.EmptyBlocks,
    name: 'Blank Canvas Container',
    description: 'A padded, max-width container with no content — the starting point for freeform blocks built from scratch or from pasted HTML.',
    html: `
<section class="w-full py-20 px-6 bg-white">
  <div class="max-w-4xl mx-auto min-h-[120px] rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center" data-empty-region>
    <p class="text-sm text-slate-400" data-editable="placeholder-text">Drag a block here or paste HTML to fill this section</p>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'placeholder-text', label: 'Placeholder text', type: 'text' },
    ],
  },
];
