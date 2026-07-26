import { ElementCategory, ElementTemplate } from '../types';

export const checkoutForms: ElementTemplate[] = [
  {
    id: 'el-checkout-01-card-field',
    category: ElementCategory.CheckoutForms,
    name: 'Card Number Field',
    description: 'Single card-number input styled for a checkout form — pairs with the Expiry/CVC field element.',
    html: `<div><label class="block text-sm font-medium text-slate-700 mb-1" data-editable="label">Card number</label><input type="text" placeholder="1234 1234 1234 1234" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" /></div>`,
    editableFields: [{ key: 'label', label: 'Field label', type: 'text' }],
  },
  {
    id: 'el-checkout-02-discount-code',
    category: ElementCategory.CheckoutForms,
    name: 'Discount Code Field',
    description: 'Inline discount/promo code input with an Apply button, for embedding into any checkout layout.',
    html: `<div class="flex gap-2"><input type="text" placeholder="Discount code" class="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" /><button type="button" class="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-200 transition" data-editable="cta-text">Apply</button></div>`,
    editableFields: [{ key: 'cta-text', label: 'Button text', type: 'text' }],
  },
];
