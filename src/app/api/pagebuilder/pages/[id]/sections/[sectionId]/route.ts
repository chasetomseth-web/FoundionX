import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAuthFromRequest, unauthorizedResponse, hasPermission } from '@/lib/auth';
import { sanitizeCustomHtml } from '@/app/pagebuilder/pagebuilder-blocks/render';
import type { ComponentNode } from '@/app/pagebuilder/pagebuilder-blocks/component-tree/types';

export const runtime = 'nodejs';

function sanitizeComponentTree(node: ComponentNode | undefined): ComponentNode | undefined {
  if (!node || typeof node !== 'object') return node;
  const sanitized: ComponentNode = { ...node };
  if (typeof sanitized.content === 'string') {
    sanitized.content = sanitizeCustomHtml(sanitized.content);
  }
  if (Array.isArray(sanitized.children)) {
    sanitized.children = sanitized.children
      .map((child) => sanitizeComponentTree(child as ComponentNode))
      .filter((child): child is ComponentNode => child !== undefined);
  }
  return sanitized;
}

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
  { params }: { params: Promise<{ id: string; sectionId: string }> }
) {
  const { id, sectionId } = await params;
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();
  if (!hasPermission(session, 'settings:write')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const existing = await resolveSection(id, sectionId, session);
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
  if (body.componentTree !== undefined) data.componentTree = sanitizeComponentTree(body.componentTree as ComponentNode);

  const updated = await prisma.pageSection.update({ where: { id: sectionId }, data });
  return NextResponse.json({ section: toInstance(updated) });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; sectionId: string }> }
) {
  const { id, sectionId } = await params;
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();
  if (!hasPermission(session, 'settings:write')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const existing = await resolveSection(id, sectionId, session);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await prisma.pageSection.delete({ where: { id: sectionId } });
  return NextResponse.json({ success: true });
}
