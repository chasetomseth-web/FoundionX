import { ElementCategory, ElementTemplate } from '../types';

export const layout: ElementTemplate[] = [
  {
    id: 'el-layout-01-two-column-row',
    category: ElementCategory.Layout,
    name: 'Two-Column Row',
    description: 'A container element that itself defines two slots — drop any elements into either column. This is how nested composition works.',
    html: `<div class="grid sm:grid-cols-2 gap-8"><div data-slot="left" class="min-h-[40px]"></div><div data-slot="right" class="min-h-[40px]"></div></div>`,
    editableFields: [],
    slots: [
      { key: 'left', label: 'Left column' },
      { key: 'right', label: 'Right column' },
    ],
  },
  {
    id: 'el-layout-02-spacer',
    category: ElementCategory.Layout,
    name: 'Spacer',
    description: 'Adds vertical space between elements. Height is fixed via the element\u2019s size, adjustable in the properties panel.',
    html: `<div class="h-12" data-spacer></div>`,
    editableFields: [],
  },
];
