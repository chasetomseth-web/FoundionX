import { BlockCategory, BlockTemplate } from '../types';

export const footers: BlockTemplate[] = [
  {
    id: 'footer-01-simple',
    category: BlockCategory.Footers,
    name: 'Simple Footer',
    description: 'Minimal single-row footer: logo/name, a few links, and copyright. Good for landing pages.',
    html: `
<footer class="w-full bg-white border-t border-slate-200 py-8 px-6">
  <div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
    <span class="font-semibold text-slate-900" data-editable="brand-name">Combat Creatine</span>
    <nav class="flex items-center gap-6 text-sm text-slate-600">
      <a href="#" class="hover:text-slate-900" data-editable="link-1">Shop</a>
      <a href="#" class="hover:text-slate-900" data-editable="link-2">FAQ</a>
      <a href="#" class="hover:text-slate-900" data-editable="link-3">Contact</a>
    </nav>
    <span class="text-sm text-slate-400" data-editable="copyright">© 2026 Combat Creatine. All rights reserved.</span>
  </div>
</footer>`.trim(),
    editableFields: [
      { key: 'brand-name', label: 'Brand name', type: 'text' },
      { key: 'link-1', label: 'Link 1 text', type: 'text' },
      { key: 'link-2', label: 'Link 2 text', type: 'text' },
      { key: 'link-3', label: 'Link 3 text', type: 'text' },
      { key: 'copyright', label: 'Copyright text', type: 'text' },
    ],
  },
  {
    id: 'footer-02-multi-column-newsletter',
    category: BlockCategory.Footers,
    name: 'Multi-Column Footer with Newsletter',
    description: 'Full-featured footer: link columns, a newsletter signup, and social icons — for full storefronts.',
    html: `
<footer class="w-full bg-slate-950 text-slate-300 py-16 px-6">
  <div class="max-w-6xl mx-auto grid md:grid-cols-4 gap-10">
    <div class="md:col-span-2">
      <span class="text-lg font-semibold text-white" data-editable="brand-name">Combat Creatine</span>
      <p class="mt-3 text-sm text-slate-400 max-w-sm" data-editable="tagline">Clean-label supplements, tested and dosed exactly as labeled.</p>
      <form class="mt-5 flex max-w-sm">
        <input type="email" placeholder="Email address" class="flex-1 rounded-l-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none" />
        <button type="submit" class="rounded-r-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900" data-editable="newsletter-cta">Join</button>
      </form>
    </div>
    <div>
      <h4 class="text-sm font-semibold text-white" data-editable="col-1-title">Shop</h4>
      <ul class="mt-4 space-y-2.5 text-sm">
        <li><a href="#" class="hover:text-white" data-editable="col-1-link-1">All products</a></li>
        <li><a href="#" class="hover:text-white" data-editable="col-1-link-2">Subscriptions</a></li>
        <li><a href="#" class="hover:text-white" data-editable="col-1-link-3">Bundles</a></li>
      </ul>
    </div>
    <div>
      <h4 class="text-sm font-semibold text-white" data-editable="col-2-title">Support</h4>
      <ul class="mt-4 space-y-2.5 text-sm">
        <li><a href="#" class="hover:text-white" data-editable="col-2-link-1">Contact us</a></li>
        <li><a href="#" class="hover:text-white" data-editable="col-2-link-2">Shipping & returns</a></li>
        <li><a href="#" class="hover:text-white" data-editable="col-2-link-3">Lab results</a></li>
      </ul>
    </div>
  </div>
  <div class="max-w-6xl mx-auto mt-12 pt-6 border-t border-slate-800 text-sm text-slate-500" data-editable="copyright">© 2026 Combat Creatine. All rights reserved.</div>
</footer>`.trim(),
    editableFields: [
      { key: 'brand-name', label: 'Brand name', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'newsletter-cta', label: 'Newsletter button text', type: 'text' },
      { key: 'col-1-title', label: 'Column 1 title', type: 'text' },
      { key: 'col-2-title', label: 'Column 2 title', type: 'text' },
      { key: 'copyright', label: 'Copyright text', type: 'text' },
    ],
  },
];
