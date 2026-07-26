import { ElementCategory, ElementTemplate } from '../types';

export const buttons: ElementTemplate[] = [
  {
    id: 'el-button-01-solid',
    category: ElementCategory.Buttons,
    name: 'Solid Button',
    description: 'Filled, high-emphasis button for primary actions.',
    html: `<a href="#" class="inline-flex items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="label" data-editable-href="href">Shop now</a>`,
    editableFields: [
      { key: 'label', label: 'Button text', type: 'text' },
      { key: 'href', label: 'Link URL', type: 'url' },
    ],
  },
  {
    id: 'el-button-02-outline',
    category: ElementCategory.Buttons,
    name: 'Outline Button',
    description: 'Low-emphasis bordered button for secondary actions.',
    html: `<a href="#" class="inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50 transition" data-editable="label" data-editable-href="href">Learn more</a>`,
    editableFields: [
      { key: 'label', label: 'Button text', type: 'text' },
      { key: 'href', label: 'Link URL', type: 'url' },
    ],
  },
];
