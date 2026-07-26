import { ElementCategory, ElementTemplate } from '../types';

export const tabs: ElementTemplate[] = [
  {
    id: 'el-tabs-01-tab-trigger',
    category: ElementCategory.Tabs,
    name: 'Tab Trigger',
    description: 'A single tab button element, for hand-assembling a custom tab group alongside Tab Panel elements. Requires matching data-tab-trigger/data-tab-panel values set in the properties panel.',
    html: `<button class="pb-3 text-sm font-medium text-slate-500 hover:text-slate-900" data-tab-trigger="tab-key" data-editable="label">Tab label</button>`,
    editableFields: [{ key: 'label', label: 'Tab label', type: 'text' }],
  },
  {
    id: 'el-tabs-02-tab-panel',
    category: ElementCategory.Tabs,
    name: 'Tab Panel',
    description: 'A single tab content panel with a slot for whatever elements should appear in that tab.',
    html: `<div data-tab-panel="tab-key" class="hidden" data-slot="content"></div>`,
    editableFields: [],
    slots: [{ key: 'content', label: 'Panel content' }],
  },
];
