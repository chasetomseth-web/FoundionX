import { BlockCategory, BlockTemplate } from '../types';

export const navigationBars: BlockTemplate[] = [
  {
    id: 'nav-01-simple-centered-links',
    category: BlockCategory.NavigationBars,
    name: 'Simple Nav with Centered Links',
    description: 'Logo left, nav links centered/right, single CTA button — standard storefront header nav.',
    html: `
<nav class="w-full bg-white border-b border-slate-200">
  <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
    <span class="text-lg font-bold text-slate-900" data-editable="brand-name">Combat Creatine</span>
    <div class="hidden md:flex items-center gap-8 text-sm font-medium text-slate-700">
      <a href="#" class="hover:text-slate-900" data-editable="link-1">Shop</a>
      <a href="#" class="hover:text-slate-900" data-editable="link-2">Subscriptions</a>
      <a href="#" class="hover:text-slate-900" data-editable="link-3">Lab Results</a>
      <a href="#" class="hover:text-slate-900" data-editable="link-4">FAQ</a>
    </div>
    <a href="#" class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="cta-text">Shop now</a>
  </div>
</nav>`.trim(),
    editableFields: [
      { key: 'brand-name', label: 'Brand name', type: 'text' },
      { key: 'link-1', label: 'Link 1', type: 'text' },
      { key: 'link-2', label: 'Link 2', type: 'text' },
      { key: 'link-3', label: 'Link 3', type: 'text' },
      { key: 'link-4', label: 'Link 4', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
    ],
  },
  {
    id: 'nav-02-dropdown-dark',
    category: BlockCategory.NavigationBars,
    name: 'Dark Nav with Dropdown',
    description: 'Dark-theme nav bar with a dropdown menu on one item and a cart icon — for a more app-like storefront.',
    html: `
<nav class="w-full bg-slate-950">
  <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
    <span class="text-lg font-bold text-white" data-editable="brand-name">Combat Creatine</span>
    <div class="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
      <div class="relative group">
        <button class="flex items-center gap-1 hover:text-white" data-editable="dropdown-label">
          Products
          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </button>
        <div class="absolute left-0 top-full mt-2 w-48 rounded-lg bg-white shadow-lg ring-1 ring-slate-200 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition">
          <a href="#" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Creatine</a>
          <a href="#" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Pre-workout</a>
          <a href="#" class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Recovery</a>
        </div>
      </div>
      <a href="#" class="hover:text-white" data-editable="link-2">Subscriptions</a>
      <a href="#" class="hover:text-white" data-editable="link-3">About</a>
    </div>
    <div class="flex items-center gap-4">
      <svg class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.98-4.684 2.57-7.128.078-.324-.126-.68-.463-.75A48.451 48.451 0 007.5 5.25M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" /></svg>
    </div>
  </div>
</nav>`.trim(),
    editableFields: [
      { key: 'brand-name', label: 'Brand name', type: 'text' },
      { key: 'dropdown-label', label: 'Dropdown label', type: 'text' },
      { key: 'link-2', label: 'Link 2', type: 'text' },
      { key: 'link-3', label: 'Link 3', type: 'text' },
    ],
  },
];
