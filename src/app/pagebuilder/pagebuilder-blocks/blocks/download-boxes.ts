import { BlockCategory, BlockTemplate } from '../types';

export const downloadBoxes: BlockTemplate[] = [
  {
    id: 'download-01-ebook-card',
    category: BlockCategory.DownloadBoxes,
    name: 'Ebook/Guide Download Card',
    description: 'Card pairing a cover thumbnail with a download button — for lead magnets like guides, PDFs, or spec sheets.',
    html: `
<section class="w-full bg-slate-50 py-16 px-6">
  <div class="max-w-lg mx-auto bg-white rounded-2xl ring-1 ring-slate-200 p-6 flex gap-5 items-center">
    <div class="w-20 h-28 flex-shrink-0 rounded-md bg-slate-900 shadow-md"></div>
    <div>
      <h3 class="font-semibold text-slate-900" data-editable="title">The Beginner's Guide to Creatine</h3>
      <p class="mt-1 text-sm text-slate-600" data-editable="description">A free 12-page PDF covering dosing, timing, and what the research actually says.</p>
      <a href="#" class="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline" data-editable="cta-text">
        Download PDF
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
      </a>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'description', label: 'Description', type: 'text' },
      { key: 'cta-text', label: 'Button text', type: 'text' },
    ],
  },
  {
    id: 'download-02-app-store-badges',
    category: BlockCategory.DownloadBoxes,
    name: 'App Download with Store Badges',
    description: 'Centered promo block for a mobile app, with App Store and Google Play badges side by side.',
    html: `
<section class="w-full bg-slate-900 py-20 px-6">
  <div class="max-w-xl mx-auto text-center">
    <h2 class="text-3xl font-semibold tracking-tight text-white" data-editable="headline">Track every workout, on the go.</h2>
    <p class="mt-3 text-slate-300" data-editable="subheadline">Download the app to log sets, track PRs, and sync with your coach in real time.</p>
    <div class="mt-8 flex items-center justify-center gap-4 flex-wrap">
      <a href="#" class="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition" data-editable="ios-label">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17.06 2.94 12.5 4.7 9.5c.87-1.5 2.43-2.44 4.12-2.47 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.27-2.15 3.79.03 3.02 2.65 4.02 2.68 4.03-.02.07-.42 1.44-1.38 2.71zM13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
        App Store
      </a>
      <a href="#" class="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition" data-editable="android-label">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M3 20.5v-17c0-.59.34-1.11.84-1.35l10.36 9.85-10.36 9.85c-.5-.24-.84-.76-.84-1.35zM16.5 12l2.87-2.73 3.06 1.73c.53.3.53 1.07 0 1.37l-3.06 1.73L16.5 12zM14.3 9.9L5.4 1.5l9.6 5.44-.7 2.96zM14.3 14.1l.7 2.96-9.6 5.44 8.9-8.4z"/></svg>
        Google Play
      </a>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'text' },
      { key: 'ios-label', label: 'App Store button label', type: 'text' },
      { key: 'android-label', label: 'Google Play button label', type: 'text' },
    ],
  },
];
