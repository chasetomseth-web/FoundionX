import { ElementCategory, ElementTemplate } from '../types';

export const text: ElementTemplate[] = [
  {
    id: 'el-text-01-heading',
    category: ElementCategory.Text,
    name: 'Heading',
    description: 'A single heading line, size follows context (h2 by default).',
    html: `<h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900" data-editable="text">Your heading here</h2>`,
    editableFields: [{ key: 'text', label: 'Heading text', type: 'text' }],
  },
  {
    id: 'el-text-02-paragraph',
    category: ElementCategory.Text,
    name: 'Paragraph',
    description: 'A body-copy paragraph with light rich-text support (bold/italic/links).',
    html: `<p class="text-slate-600 leading-relaxed" data-editable="text">Add your paragraph text here. You can bold important phrases and link out to other pages.</p>`,
    editableFields: [{ key: 'text', label: 'Paragraph text', type: 'richtext' }],
  },
];
