import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAuthFromRequest, unauthorizedResponse, hasPermission } from '@/lib/auth';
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

async function resolveSection(pageId: string, sectionId: string, session: { organizationId: string }) {
  let store = await prisma.store.findFirst({ where: { organizationId: session.organizationId } });
  if (!store) store = await prisma.store.findFirst();
  if (!store) return null;
  const page = await prisma.merchantPage.findUnique({ where: { id: pageId } });
  if (!page || page.storeId !== store.id) return null;
  const section = await prisma.pageSection.findUnique({ where: { id: sectionId } });
  if (!section || section.merchantPageId !== page.id) return null;
  return section;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; sectionId: string } }
) {
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();
  if (!hasPermission(session, 'settings:write')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const existing = await resolveSection(params.id, params.sectionId, session);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const data: Prisma.PageSectionUncheckedUpdateInput = {};
  if (typeof body.order === 'number') data.order = body.order;
  if (body.fieldValues !== undefined) data.fieldValues = body.fieldValues;

  const updated = await prisma.pageSection.update({ where: { id: params.sectionId }, data });
  return NextResponse.json({ section: toInstance(updated) });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; sectionId: string } }
) {
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();
  if (!hasPermission(session, 'settings:write')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const existing = await resolveSection(params.id, params.sectionId, session);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await prisma.pageSection.delete({ where: { id: params.sectionId } });
  return NextResponse.json({ success: true });
}
