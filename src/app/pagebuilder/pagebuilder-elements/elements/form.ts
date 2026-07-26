import { ElementCategory, ElementTemplate } from '../types';

export const form: ElementTemplate[] = [
  {
    id: 'el-form-01-text-input',
    category: ElementCategory.Form,
    name: 'Text Input Field',
    description: 'A single labeled text input, for building custom forms field by field.',
    html: `<div><label class="block text-sm font-medium text-slate-700 mb-1" data-editable="label">Full name</label><input type="text" placeholder="" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" data-editable-placeholder="placeholder" /></div>`,
    editableFields: [
      { key: 'label', label: 'Field label', type: 'text' },
      { key: 'placeholder', label: 'Placeholder text', type: 'text' },
    ],
  },
  {
    id: 'el-form-02-dropdown',
    category: ElementCategory.Form,
    name: 'Dropdown Select',
    description: 'A labeled select dropdown with editable options list (comma-separated).',
    html: `<div><label class="block text-sm font-medium text-slate-700 mb-1" data-editable="label">Choose an option</label><select class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"><option data-editable="option-1">Option one</option><option data-editable="option-2">Option two</option></select></div>`,
    editableFields: [
      { key: 'label', label: 'Field label', type: 'text' },
      { key: 'option-1', label: 'Option 1', type: 'text' },
      { key: 'option-2', label: 'Option 2', type: 'text' },
    ],
  },
];
