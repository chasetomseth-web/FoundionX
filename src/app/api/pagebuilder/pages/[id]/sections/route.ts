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
}): PageSectionInstance {
  return {
    id: row.id,
    order: row.order,
    kind: row.kind as PageSectionInstance['kind'],
    templateId: row.templateId ?? undefined,
    fieldValues: (row.fieldValues as Record<string, string>) ?? undefined,
    customHtml: row.customHtml ?? undefined,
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

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();

  const page = await resolvePage(params.id, session);
  if (!page) return NextResponse.json({ sections: [] });

  const rows = await prisma.pageSection.findMany({
    where: { merchantPageId: page.id },
    orderBy: { order: 'asc' },
  });

  return NextResponse.json({ sections: rows.map(toInstance) });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();
  if (!hasPermission(session, 'settings:write')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const page = await resolvePage(params.id, session);
  if (!page) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const kind = body?.kind;
  if (kind !== 'template' && kind !== 'custom-html') {
    return NextResponse.json({ error: "kind must be 'template' or 'custom-html'" }, { status: 400 });
  }

  const data: Prisma.PageSectionUncheckedCreateInput = { merchantPageId: page.id, kind, order: 0 };

  if (kind === 'template') {
    const templateId = body.templateId;
    if (!templateId || !getBlockById(templateId)) {
      return NextResponse.json({ error: 'Unknown templateId' }, { status: 400 });
    }
    data.templateId = templateId;
    data.fieldValues = body.fieldValues ?? {};
  } else {
    // CRITICAL: sanitize here on the server. Never trust the client pass —
    // a user can call this API directly and skip any client-side sanitize.
    data.customHtml = sanitizeCustomHtml(typeof body.customHtml === 'string' ? body.customHtml : '');
  }

  const count = await prisma.pageSection.count({ where: { merchantPageId: page.id } });
  data.order = count;

  const created = await prisma.pageSection.create({ data });
  return NextResponse.json({ section: toInstance(created) }, { status: 201 });
}
