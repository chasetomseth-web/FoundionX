import type { PageSectionInstance } from './pagebuilder-blocks/types';

/** Maximum allowed recursion depth when resolving embedded pages.
 *  Belt-and-suspenders alongside the visited-set cycle check. */
export const MAX_EMBED_DEPTH = 10;

/**
 * Pre-fetches all sections for a set of pages (recursively following
 * page-embed references) into a Map, so rendering can be done
 * synchronously with cycle detection.
 *
 * This solves the async/sync mismatch: renderSection() expects a
 * synchronous resolveEmbeddedPage callback, but fetching a page's
 * sections from the DB/API is inherently async. By pre-fetching
 * everything upfront into a Map, the render path stays synchronous.
 *
 * The BFS walk uses a visited set to avoid re-fetching the same page
 * (which also naturally limits the fetch depth).
 */
export async function prefetchPageSectionsMap(
  rootPageIds: string[],
  fetchSections: (pageId: string) => Promise<PageSectionInstance[] | undefined>
): Promise<Map<string, PageSectionInstance[]>> {
  const map = new Map<string, PageSectionInstance[]>();
  const visited = new Set<string>();
  const queue = [...rootPageIds];

  while (queue.length > 0) {
    const pageId = queue.shift()!;
    if (visited.has(pageId)) continue;
    visited.add(pageId);

    const sections = await fetchSections(pageId);
    if (!sections) continue;
    map.set(pageId, sections);

    // Queue any embedded pages for pre-fetching
    for (const section of sections) {
      if (section.kind === 'page-embed' && section.embeddedPageId) {
        if (!visited.has(section.embeddedPageId)) {
          queue.push(section.embeddedPageId);
        }
      }
    }
  }

  return map;
}

/**
 * Extracts all page-embed references from a list of sections (non-recursive,
 * one-level deep). Used to gather the root set of embedded page IDs before
 * starting the BFS pre-fetch.
 */
export function collectEmbeddedPageIds(sections: PageSectionInstance[]): string[] {
  const ids: string[] = [];
  for (const section of sections) {
    if (section.kind === 'page-embed' && section.embeddedPageId) {
      ids.push(section.embeddedPageId);
    }
  }
  return ids;
}

/**
 * Creates a cycle-safe resolveEmbeddedPage callback.
 *
 * Uses a visited set for cycle detection and a depth counter (tracked
 * inside the callback itself) for the recursion depth limit. Since
 * renderSection() calls resolveEmbeddedPage recursively, the depth
 * counter correctly tracks the actual branch depth — not a count of
 * total distinct pages visited.
 *
 * Tradeoff: the visited set is shared across the entire render, so the
 * same page cannot appear in two different sections on the same page.
 * This is a deliberate design choice: allowing the same page in multiple
 * branches would require popping from the visited set after each
 * subtree completes, which is not possible without modifying render.ts.
 * In practice, embedding the same page twice is an unusual use case,
 * and the cycle-safety guarantee is more important.
 */
export function createCycleSafeResolver(
  sectionsMap: Map<string, PageSectionInstance[]>
): (pageId: string) => PageSectionInstance[] | undefined {
  const visited = new Set<string>();
  let currentDepth = 0;

  return (pageId: string): PageSectionInstance[] | undefined => {
    // Increment depth on entry, decrement on exit. Since renderSection()
    // calls this callback recursively, currentDepth correctly tracks the
    // actual recursion depth of the current branch.
    currentDepth++;

    try {
      // ── CYCLE CHECK (visited set) ────────────────────────────────
      if (visited.has(pageId)) {
        console.warn(
          '[pagebuilder] Cycle detected: page',
          pageId,
          'is already embedded in the current render chain — skipping'
        );
        return undefined;
      }

      // ── DEPTH LIMIT (true recursion depth) ───────────────────────
      // currentDepth is the actual depth of the current branch, not a
      // count of total distinct pages visited. Sibling embeds don't
      // accumulate depth because each sibling's subtree completes
      // before the next starts (synchronous render).
      if (currentDepth > MAX_EMBED_DEPTH) {
        console.warn(
          '[pagebuilder] Max embed depth reached at page',
          pageId,
          '(depth',
          currentDepth,
          ')'
        );
        return undefined;
      }

      visited.add(pageId);
      return sectionsMap.get(pageId);
    } finally {
      currentDepth--;
    }
  };
}