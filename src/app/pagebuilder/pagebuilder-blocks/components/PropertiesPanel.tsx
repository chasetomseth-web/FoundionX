'use client';

import { useState } from 'react';
import type { EditableField, PageSectionInstance } from '../types';

/**
 * The panel that opens when a user selects an already-placed block OR
 * element instance in the canvas. Renders one input per editableField —
 * this is what makes "editing the elements inside the block" concrete:
 * selecting the button inside a CTA block opens THIS panel, scoped to
 * just that child instance's fieldValues, not the whole block.
 */
export function PropertiesPanel({
  fields,
  values,
  onChange,
  onDelete,
}: {
  fields: EditableField[];
  values: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
  onDelete?: () => void;
}) {
  const [local, setLocal] = useState(values);

  function update(key: string, value: string) {
    const next = { ...local, [key]: value };
    setLocal(next);
    onChange(next);
  }

  if (fields.length === 0) {
    return (
      <div className="p-4 text-sm text-slate-500">
        This element has no editable text/image fields.
        {onDelete && (
          <button onClick={onDelete} className="block mt-3 text-sm font-medium text-rose-600 hover:underline">
            Remove element
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {fields.map((field) => (
        <div key={field.key}>
          <label className="block text-xs font-medium text-slate-700 mb-1">{field.label}</label>
          {field.type === 'richtext' ? (
            <textarea
              rows={3}
              value={local[field.key] ?? ''}
              onChange={(e) => update(field.key, e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          ) : field.type === 'image' ? (
            <input
              type="text"
              placeholder="Image URL"
              value={local[field.key] ?? ''}
              onChange={(e) => update(field.key, e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          ) : (
            <input
              type="text"
              value={local[field.key] ?? ''}
              onChange={(e) => update(field.key, e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          )}
        </div>
      ))}
      {onDelete && (
        <button onClick={onDelete} className="text-sm font-medium text-rose-600 hover:underline">
          Remove element
        </button>
      )}
    </div>
  );
}
