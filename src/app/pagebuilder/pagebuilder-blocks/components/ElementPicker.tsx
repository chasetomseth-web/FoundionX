'use client';

import { useState } from 'react';
import { getElementPickerSections } from '../../pagebuilder-elements';
import type { ElementTemplate } from '../../pagebuilder-elements';

/**
 * Shown when the user clicks an empty `data-slot` region inside an
 * already-placed block (or clicks "+ Add element" inside one), scoped
 * to that slot. Layout elements that themselves define slots (e.g. the
 * two-column row) can be nested arbitrarily deep this way.
 */
export function ElementPicker({
  onSelectElement,
  slotLabel,
}: {
  onSelectElement: (element: ElementTemplate) => void;
  slotLabel?: string;
}) {
  const sections = getElementPickerSections();
  const [activeCategory, setActiveCategory] = useState(sections[0]?.category);
  const active = sections.find((s) => s.category === activeCategory);

  return (
    <div className="grid grid-cols-[180px_1fr] h-[500px] border border-slate-200 rounded-xl overflow-hidden">
      {slotLabel && (
        <div className="col-span-2 bg-indigo-50 px-4 py-2 text-xs font-medium text-indigo-700 border-b border-indigo-100">
          Adding to: {slotLabel}
        </div>
      )}
      <aside className="border-r border-slate-200 overflow-y-auto bg-slate-50">
        {sections.map((s) => (
          <button
            key={s.category}
            onClick={() => setActiveCategory(s.category)}
            className={`w-full text-left px-3 py-2 text-xs ${
              s.category === activeCategory ? 'bg-white font-semibold text-slate-900' : 'text-slate-600 hover:bg-white'
            }`}
          >
            {s.label} <span className="text-slate-400">({s.elements.length})</span>
          </button>
        ))}
      </aside>
      <div className="overflow-y-auto p-3 grid grid-cols-2 gap-2 content-start">
        {active?.elements.map((el) => (
          <button
            key={el.id}
            onClick={() => onSelectElement(el)}
            className="text-left rounded-lg border border-slate-200 p-2.5 hover:border-slate-400 hover:shadow-sm transition"
          >
            <div className="h-12 rounded bg-slate-100 mb-2" />
            <p className="text-xs font-medium text-slate-900">{el.name}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
