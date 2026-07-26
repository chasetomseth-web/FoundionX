import { ElementCategory, ElementTemplate } from '../types';

/**
 * "Groove Apps" in the original GroovePages product is a catalog of
 * third-party embeds/integrations. We don't have a live integrations
 * catalog yet, so this ships as a generic embed-code element plus a
 * chat-widget placeholder — both meant as the pattern to extend once
 * specific integrations (e.g. a booking widget, review widget) are
 * identified. See README for how to add a real one.
 */
export const grooveApps: ElementTemplate[] = [
  {
    id: 'el-groove-01-embed-code',
    category: ElementCategory.GrooveApps,
    name: 'Embed Code',
    description: 'Generic third-party embed container (widget scripts, booking calendars, review widgets). Content is sandboxed like Custom HTML — see render.ts.',
    html: `<div class="w-full" data-embed-block data-editable-embed="embed-html"><div class="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">Paste embed code in the properties panel</div></div>`,
    editableFields: [{ key: 'embed-html', label: 'Embed HTML/script', type: 'text' }],
  },
  {
    id: 'el-groove-02-chat-widget-placeholder',
    category: ElementCategory.GrooveApps,
    name: 'Chat Widget Slot',
    description: 'Fixed-position placeholder that reserves screen space and a mount point for a live chat integration (Intercom, Crisp, etc.) to attach to at runtime.',
    html: `<div data-chat-widget-mount class="fixed bottom-6 right-6 z-40"></div>`,
    editableFields: [],
  },
];
