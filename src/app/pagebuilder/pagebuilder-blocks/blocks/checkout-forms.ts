import { BlockCategory, BlockTemplate } from '../types';

export const checkoutForms: BlockTemplate[] = [
  {
    id: 'checkout-01-single-column',
    category: BlockCategory.CheckoutForms,
    name: 'Single-Column Checkout',
    description: 'Linear, one-column checkout form — contact, shipping, and payment stacked in order. Lowest cognitive load for mobile.',
    html: `
<section class="w-full bg-slate-50 py-16 px-6">
  <div class="max-w-lg mx-auto bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 p-8">
    <h2 class="text-xl font-semibold text-slate-900" data-editable="headline">Checkout</h2>
    <form class="mt-6 space-y-5">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
        <input type="email" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" placeholder="you@example.com" />
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">First name</label>
          <input type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Last name</label>
          <input type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
        </div>
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Shipping address</label>
        <input type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Card number</label>
        <input type="text" placeholder="1234 1234 1234 1234" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
      </div>
      <div class="grid grid-cols-2 gap-4">
        <input type="text" placeholder="MM / YY" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
        <input type="text" placeholder="CVC" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
      </div>
      <button type="submit" class="w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="submit-text">Pay $48.00</button>
    </form>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'submit-text', label: 'Submit button text', type: 'text' },
    ],
  },
  {
    id: 'checkout-02-order-summary-split',
    category: BlockCategory.CheckoutForms,
    name: 'Checkout with Order Summary',
    description: 'Two-column checkout: form on the left, sticky order summary with line items on the right. Standard for multi-item carts.',
    html: `
<section class="w-full bg-white py-16 px-6">
  <div class="max-w-5xl mx-auto grid lg:grid-cols-5 gap-10">
    <form class="lg:col-span-3 space-y-5">
      <h2 class="text-xl font-semibold text-slate-900" data-editable="headline">Payment details</h2>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
        <input type="email" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600" />
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Card information</label>
        <input type="text" placeholder="Card number" class="w-full rounded-t-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600" />
        <div class="grid grid-cols-2">
          <input type="text" placeholder="MM / YY" class="rounded-bl-lg border border-t-0 border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600" />
          <input type="text" placeholder="CVC" class="rounded-br-lg border border-t-0 border-l-0 border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600" />
        </div>
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Name on card</label>
        <input type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600" />
      </div>
      <button type="submit" class="w-full rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition" data-editable="submit-text">Complete order</button>
    </form>
    <div class="lg:col-span-2 bg-slate-50 rounded-xl p-6 h-fit">
      <h3 class="text-sm font-semibold text-slate-900 mb-4" data-editable="summary-title">Order summary</h3>
      <div class="space-y-3 text-sm">
        <div class="flex justify-between"><span class="text-slate-600">Creatine Monohydrate (2x)</span><span class="text-slate-900 font-medium">$38.00</span></div>
        <div class="flex justify-between"><span class="text-slate-600">Shipping</span><span class="text-slate-900 font-medium">$5.00</span></div>
      </div>
      <div class="mt-4 pt-4 border-t border-slate-200 flex justify-between text-sm font-semibold text-slate-900">
        <span>Total</span><span data-editable="total">$43.00</span>
      </div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'summary-title', label: 'Summary title', type: 'text' },
      { key: 'total', label: 'Total amount', type: 'text' },
      { key: 'submit-text', label: 'Submit button text', type: 'text' },
    ],
  },
];
