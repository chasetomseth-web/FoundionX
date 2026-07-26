'use client';

import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';

export function CustomHtmlEditor({
  initialHtml = '',
  onSave,
  onChange,
}: {
  initialHtml?: string;
  onSave: (html: string) => void;
  onChange?: (html: string) => void;
}) {
  const [html, setHtml] = useState(initialHtml);

  useEffect(() => {
    setHtml(initialHtml);
  }, [initialHtml]);

  return (
    <div className="grid md:grid-cols-2 gap-4 h-[70vh]">
      <div className="flex flex-col">
        <label className="text-sm font-medium text-slate-700 mb-1">HTML</label>
        <div className="flex-1 rounded-lg border border-slate-300 overflow-hidden">
          <Editor
            height="100%"
            language="html"
            theme="vs-dark"
            value={html}
            onChange={(value) => {
              const next = value ?? '';
              setHtml(next);
              onChange?.(next);
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              automaticLayout: true,
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => onSave(html)}
          className="mt-3 self-start rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Save block
        </button>
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-medium text-slate-700 mb-1">Live preview</span>
        <iframe
          title="Custom HTML preview"
          srcDoc={`<script src="https://cdn.tailwindcss.com"></script>${html}`}
          sandbox="allow-same-origin"
          className="flex-1 rounded-lg border border-slate-300 bg-white"
        />
      </div>
    </div>
  );
}
