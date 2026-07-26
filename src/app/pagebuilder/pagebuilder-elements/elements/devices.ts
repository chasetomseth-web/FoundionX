import { ElementCategory, ElementTemplate } from '../types';

export const devices: ElementTemplate[] = [
  {
    id: 'el-device-01-phone-mockup',
    category: ElementCategory.Devices,
    name: 'Phone Mockup',
    description: 'A phone-frame image mockup for showcasing an app screenshot.',
    html: `<div class="mx-auto w-[220px] rounded-[2rem] border-8 border-slate-900 bg-slate-900 shadow-xl"><div class="aspect-[9/19] rounded-[1.4rem] overflow-hidden bg-white"><img src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=400&q=80" class="w-full h-full object-cover" data-editable="screenshot" /></div></div>`,
    editableFields: [{ key: 'screenshot', label: 'Screenshot', type: 'image' }],
  },
  {
    id: 'el-device-02-browser-mockup',
    category: ElementCategory.Devices,
    name: 'Browser Mockup',
    description: 'A browser-window frame for showcasing a desktop/web screenshot.',
    html: `<div class="rounded-xl overflow-hidden shadow-lg ring-1 ring-slate-200"><div class="flex items-center gap-1.5 bg-slate-100 px-3 py-2"><span class="h-2.5 w-2.5 rounded-full bg-slate-300"></span><span class="h-2.5 w-2.5 rounded-full bg-slate-300"></span><span class="h-2.5 w-2.5 rounded-full bg-slate-300"></span></div><img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80" class="w-full object-cover" data-editable="screenshot" /></div>`,
    editableFields: [{ key: 'screenshot', label: 'Screenshot', type: 'image' }],
  },
];
