import { BlockCategory, BlockTemplate } from '../types';

export const contactUs: BlockTemplate[] = [
  {
    id: 'contact-01-form-and-info',
    category: BlockCategory.ContactUs,
    name: 'Contact Form with Info Panel',
    description: 'Split layout: contact form on one side, direct contact details and hours on the other.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-5xl mx-auto grid md:grid-cols-2 gap-12">
    <div>
      <h2 class="text-3xl font-semibold tracking-tight text-slate-900" data-editable="headline">Get in touch</h2>
      <p class="mt-3 text-slate-600" data-editable="subheadline">We usually reply within one business day.</p>
      <form class="mt-8 space-y-4">
        <input type="text" placeholder="Name" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
        <input type="email" placeholder="Email" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
        <textarea rows="4" placeholder="Message" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"></textarea>
        <button type="submit" class="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="submit-text">Send message</button>
      </form>
    </div>
    <div class="bg-slate-50 rounded-2xl p-8">
      <dl class="space-y-6">
        <div>
          <dt class="text-sm font-semibold text-slate-900">Email</dt>
          <dd class="mt-1 text-slate-600" data-editable="email">support@yourstore.com</dd>
        </div>
        <div>
          <dt class="text-sm font-semibold text-slate-900">Phone</dt>
          <dd class="mt-1 text-slate-600" data-editable="phone">(555) 012-4567</dd>
        </div>
        <div>
          <dt class="text-sm font-semibold text-slate-900">Hours</dt>
          <dd class="mt-1 text-slate-600" data-editable="hours">Mon–Fri, 9am–5pm ET</dd>
        </div>
      </dl>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'submit-text', label: 'Submit button text', type: 'text' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'text' },
      { key: 'hours', label: 'Hours', type: 'text' },
    ],
  },
  {
    id: 'contact-02-centered-simple',
    category: BlockCategory.ContactUs,
    name: 'Centered Simple Contact',
    description: 'Compact, centered contact form for a support or FAQ page footer — no extra info panel.',
    html: `
<section class="w-full bg-slate-50 py-20 px-6">
  <div class="max-w-xl mx-auto text-center">
    <h2 class="text-2xl font-semibold tracking-tight text-slate-900" data-editable="headline">Questions? Ask us anything.</h2>
    <p class="mt-2 text-slate-600" data-editable="subheadline">Fill out the form below and our team will follow up shortly.</p>
    <form class="mt-8 text-left space-y-4 bg-white rounded-xl p-6 ring-1 ring-slate-200">
      <input type="email" placeholder="Email address" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" />
      <textarea rows="3" placeholder="How can we help?" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"></textarea>
      <button type="submit" class="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition" data-editable="submit-text">Send</button>
    </form>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'submit-text', label: 'Submit button text', type: 'text' },
    ],
  },
];
