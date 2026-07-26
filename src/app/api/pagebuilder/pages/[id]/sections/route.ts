import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthFromRequest, unauthorizedResponse, hasPermission } from '@/lib/auth';
import { Prisma } from '@prisma/client';
import { sanitizeCustomHtml } from '@/app/pagebuilder/pagebuilder-blocks/render';
import { getBlockById } from '@/app/pagebuilder/pagebuilder-blocks';
import type { PageSectionInstance } from '@/app/pagebuilder/pagebuilder-blocks/types';

export const runtime = 'nodejs';

function toInstance(row: {
  id: string;
  order: number;
  kind: string;
  templateId: string | null;
  fieldValues: unknown;
  customHtml: string | null;
  embeddedPageId: string | null;
  children?: unknown;
  styleValues?: unknown;
  componentTree?: unknown;
}): PageSectionInstance {
  return {
    id: row.id,
    order: row.order,
    kind: row.kind as PageSectionInstance['kind'],
    templateId: row.templateId ?? undefined,
    fieldValues: (row.fieldValues as Record<string, string>) ?? undefined,
    customHtml: row.customHtml ?? undefined,
    embeddedPageId: row.embeddedPageId ?? undefined,
    children: (row.children as Record<string, PageSectionInstance[]>) ?? undefined,
    styleValues: (row.styleValues as Record<string, string> | undefined) ?? undefined,
    componentTree: row.componentTree ?? undefined,
  };
}

async function resolvePage(pageId: string, session: { organizationId: string }) {
  let store = await prisma.store.findFirst({ where: { organizationId: session.organizationId } });
  if (!store) store = await prisma.store.findFirst(); // fallback for dev/bypass auth
  if (!store) return null;
  const page = await prisma.merchantPage.findUnique({ where: { id: pageId } });
  if (!page || page.storeId !== store.id) return null;
  return page;
}

/** Maximum recursion depth for write-time cycle detection.
 *  Belt-and-suspenders alongside the visited-set check. */
const WRITE_TIME_MAX_DEPTH = 10;

/**
 * Write-time cycle guard for page-embed.
 *
 * When a user tries to embed targetPageId into sourcePageId, we check
 * whether the target page (transitively) already embeds the source page.
 * If so, saving would create a cycle (A -> B -> ... -> A), so we block it.
 *
 * Returns the name of the page that would cause the cycle (for a clear
 * error message), or null if no cycle would be created.
 */
async function wouldCreatePageEmbedCycle(
  sourcePageId: string,
  targetPageId: string
): Promise<{ cyclePageName: string } | null> {
  // ── DIRECT SELF-EMBED GUARD ───────────────────────────────────────
  // A page embedding itself is always a cycle, regardless of whether an
  // existing page-embed section already references itself. The recursive
  // walk below only finds cycles through EXISTING sections, so the
  // trivial case would slip through without this check.
  if (targetPageId === sourcePageId) {
    const page = await prisma.merchantPage.findUnique({
      where: { id: sourcePageId },
      select: { name: true },
    });
    return { cyclePageName: page?.name ?? sourcePageId };
  }

  const visited = new Set<string>();

  async function targetEmbedsSource(
    targetId: string,
    depth: number = 0
  ): Promise<string | null> {
    // Depth limit: second line of defense
    if (depth >= WRITE_TIME_MAX_DEPTH) return null;
    if (visited.has(targetId)) return null;
    visited.add(targetId);

    const sections = await prisma.pageSection.findMany({
      where: {
        merchantPageId: targetId,
        kind: 'page-embed',
      },
    });

    for (const section of sections) {
      if (!section.embeddedPageId) continue;
      if (section.embeddedPageId === sourcePageId) {
        // Found the cycle — fetch the target page's name for the error message
        const page = await prisma.merchantPage.findUnique({
          where: { id: targetId },
          select: { name: true },
        });
        return page?.name ?? targetId;
      }
      const result = await targetEmbedsSource(section.embeddedPageId, depth + 1);
      if (result) return result;
    }

    return null;
  }

  const cyclePageName = await targetEmbedsSource(targetPageId);
  return cyclePageName ? { cyclePageName } : null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();

  const page = await resolvePage(id, session);
  if (!page) return NextResponse.json({ sections: [] });

  const rows = await prisma.pageSection.findMany({
    where: { merchantPageId: page.id },
    orderBy: { order: 'asc' },
  });

  return NextResponse.json({ sections: rows.map(toInstance) });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();
  if (!hasPermission(session, 'settings:write')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const page = await resolvePage(id, session);
  if (!page) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const kind = body?.kind;
  if (kind !== 'template' && kind !== 'custom-html' && kind !== 'page-embed') {
    return NextResponse.json({ error: "kind must be 'template', 'custom-html', or 'page-embed'" }, { status: 400 });
  }

  const data: Prisma.PageSectionUncheckedCreateInput = { merchantPageId: page.id, kind, order: 0 };

  if (kind === 'template') {
    const templateId = body.templateId;
    if (!templateId || !getBlockById(templateId)) {
      return NextResponse.json({ error: 'Unknown templateId' }, { status: 400 });
    }
    data.templateId = templateId;
    data.fieldValues = body.fieldValues ?? {};
    if (body.componentTree !== undefined) {
      data.componentTree = body.componentTree;
    }
  } else if (kind === 'custom-html') {
    // CRITICAL: sanitize here on the server. Never trust the client pass —
    // a user can call this API directly and skip any client-side sanitize.
    data.customHtml = sanitizeCustomHtml(typeof body.customHtml === 'string' ? body.customHtml : '');
  } else if (kind === 'page-embed') {
    const embeddedPageId = body.embeddedPageId;
    if (!embeddedPageId) {
      return NextResponse.json({ error: 'embeddedPageId is required for page-embed kind' }, { status: 400 });
    }

    // Write-time cycle detection: block the save if embedding this page
    // would create a cycle (the target already embeds the source, directly
    // or transitively).
    const cycleResult = await wouldCreatePageEmbedCycle(page.id, embeddedPageId);
    if (cycleResult) {
      return NextResponse.json(
        {
          error: `This page already appears inside "${cycleResult.cyclePageName}" — embedding it here would create a loop`,
        },
        { status: 400 }
      );
    }

    data.embeddedPageId = embeddedPageId;
  }

  const count = await prisma.pageSection.count({ where: { merchantPageId: page.id } });
  data.order = count;

  const created = await prisma.pageSection.create({ data });
  return NextResponse.json({ section: toInstance(created) }, { status: 201 });
}
