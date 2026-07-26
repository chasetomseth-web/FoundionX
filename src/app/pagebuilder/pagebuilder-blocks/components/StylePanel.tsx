'use client';

import type { InstanceStyle } from '@/app/pagebuilder/pagebuilder-blocks/types';

interface StylePanelProps {
  values: InstanceStyle;
  onChange: (next: InstanceStyle) => void;
}

export function StylePanel({ values, onChange }: StylePanelProps) {
  function update<K extends keyof InstanceStyle>(key: K, value: InstanceStyle[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Background color</label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={values.backgroundColor ?? '#ffffff'}
            onChange={(e) => update('backgroundColor', e.target.value)}
            className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
          />
          <input
            type="text"
            value={values.backgroundColor ?? ''}
            onChange={(e) => update('backgroundColor', e.target.value)}
            placeholder="auto"
            className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Text color</label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={values.textColor ?? '#0F172A'}
            onChange={(e) => update('textColor', e.target.value)}
            className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
          />
          <input
            type="text"
            value={values.textColor ?? ''}
            onChange={(e) => update('textColor', e.target.value)}
            placeholder="auto"
            className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Padding top</label>
          <input
            type="text"
            value={values.paddingTop ?? ''}
            onChange={(e) => update('paddingTop', e.target.value)}
            placeholder="auto"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Padding bottom</label>
          <input
            type="text"
            value={values.paddingBottom ?? ''}
            onChange={(e) => update('paddingBottom', e.target.value)}
            placeholder="auto"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Padding left/right</label>
        <input
          type="text"
          value={values.paddingX ?? ''}
          onChange={(e) => update('paddingX', e.target.value)}
          placeholder="auto"
          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Font size</label>
          <input
            type="text"
            value={values.fontSize ?? ''}
            onChange={(e) => update('fontSize', e.target.value)}
            placeholder="auto"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Font weight</label>
          <select
            value={values.fontWeight ?? ''}
            onChange={(e) => update('fontWeight', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">auto</option>
            <option value="400">400</option>
            <option value="500">500</option>
            <option value="600">600</option>
            <option value="700">700</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Text align</label>
        <div className="flex gap-1">
          {(['left', 'center', 'right'] as const).map((align) => (
            <button
              key={align}
              onClick={() => update('textAlign', values.textAlign === align ? '' : align)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                values.textAlign === align
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {align === 'left' ? 'Left' : align === 'center' ? 'Center' : 'Right'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Border radius</label>
        <input
          type="text"
          value={values.borderRadius ?? ''}
          onChange={(e) => update('borderRadius', e.target.value)}
          placeholder="auto"
          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
      </div>
    </div>
  );
}
