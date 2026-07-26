import { ElementCategory, ElementTemplate } from '../types';

export const navigationBar: ElementTemplate[] = [
  {
    id: 'el-nav-01-breadcrumbs',
    category: ElementCategory.NavigationBar,
    name: 'Breadcrumbs',
    description: 'Small breadcrumb trail element, for placing at the top of a content or product page.',
    html: `<nav class="flex items-center gap-1.5 text-xs text-slate-500"><a href="#" class="hover:text-slate-900" data-editable="crumb-1">Home</a><span>/</span><a href="#" class="hover:text-slate-900" data-editable="crumb-2">Shop</a><span>/</span><span class="text-slate-900" data-editable="crumb-3">Creatine Monohydrate</span></nav>`,
    editableFields: [
      { key: 'crumb-1', label: 'Crumb 1', type: 'text' },
      { key: 'crumb-2', label: 'Crumb 2', type: 'text' },
      { key: 'crumb-3', label: 'Crumb 3 (current page)', type: 'text' },
    ],
  },
  {
    id: 'el-nav-02-simple-menu',
    category: ElementCategory.NavigationBar,
    name: 'Simple Inline Menu',
    description: 'A standalone row of nav links without a full nav bar wrapper — for embedding inside a custom header block.',
    html: `<div class="flex items-center gap-6 text-sm font-medium text-slate-700"><a href="#" class="hover:text-slate-900" data-editable="link-1">Shop</a><a href="#" class="hover:text-slate-900" data-editable="link-2">About</a><a href="#" class="hover:text-slate-900" data-editable="link-3">Contact</a></div>`,
    editableFields: [
      { key: 'link-1', label: 'Link 1', type: 'text' },
      { key: 'link-2', label: 'Link 2', type: 'text' },
      { key: 'link-3', label: 'Link 3', type: 'text' },
    ],
  },
];
