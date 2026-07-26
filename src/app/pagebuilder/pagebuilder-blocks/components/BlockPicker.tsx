'use client';

import { useState, useRef } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { getBlockPickerSections } from '../index';
import type { BlockTemplate } from '../types';

function DraggableBlockCard({ block, onSelect }: { block: BlockTemplate; onSelect: (block: BlockTemplate) => void }) {
  const isDraggingRef = useRef(false);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: block.id,
    data: { type: 'block-insert', blockId: block.id },
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <button
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (isDraggingRef.current) {
          isDraggingRef.current = false;
          return;
        }
        onSelect(block);
      }}
      className="text-left rounded-lg border border-slate-200 p-3 hover:border-slate-400 hover:shadow-sm transition cursor-grab"
    >
      <div className="aspect-video rounded bg-slate-100 mb-2" />
      <p className="text-sm font-medium text-slate-900">{block.name}</p>
      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{block.description}</p>
    </button>
  );
}

export function BlockPicker({
  onSelectTemplate,
  onSelectCustomHtml,
}: {
  onSelectTemplate: (block: BlockTemplate) => void;
  onSelectCustomHtml: () => void;
}) {
  const sections = getBlockPickerSections();
  const [activeCategory, setActiveCategory] = useState(sections[0]?.category);
  const active = sections.find((s) => s.category === activeCategory);

  return (
    <div className="grid grid-cols-[220px_1fr] h-[600px] border border-slate-200 rounded-xl overflow-hidden">
      <aside className="border-r border-slate-200 overflow-y-auto bg-slate-50">
        <button
          onClick={onSelectCustomHtml}
          className="w-full text-left px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 border-b border-slate-200"
        >
          + Custom HTML
        </button>
        {sections.map((s) => (
          <button
            key={s.category}
            onClick={() => setActiveCategory(s.category)}
            className={`w-full text-left px-4 py-2.5 text-sm ${
              s.category === activeCategory ? 'bg-white font-semibold text-slate-900' : 'text-slate-600 hover:bg-white'
            }`}
          >
            {s.label} <span className="text-slate-400">({s.blocks.length})</span>
          </button>
        ))}
      </aside>
      <div className="overflow-y-auto p-4 grid grid-cols-2 gap-3 content-start">
        {active?.blocks.map((block) => (
          <DraggableBlockCard key={block.id} block={block} onSelect={onSelectTemplate} />
        ))}
      </div>
    </div>
  );
}
