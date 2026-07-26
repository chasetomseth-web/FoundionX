'use client';

import { renderSection } from '../render';
import type { PageSectionInstance } from '../types';

/**
 * Renders a single page section — template-based or custom HTML — through
 * the shared sanitize/merge path. Used both in the live builder canvas and
 * in the public-facing page render, so there is exactly one code path that
 * ever turns "block data" into "html on the page."
 */
export function BlockRenderer({ section }: { section: PageSectionInstance }) {
  const html = renderSection(section);
  return <div className="pagebuilder-section" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function PageRenderer({ sections }: { sections: PageSectionInstance[] }) {
  const ordered = [...sections].sort((a, b) => a.order - b.order);
  return (
    <>
      {ordered.map((section) => (
        <BlockRenderer key={section.id} section={section} />
      ))}
    </>
  );
}
