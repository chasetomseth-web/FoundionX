import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizeCustomHtml } from "@/app/pagebuilder/pagebuilder-blocks/render";

export const runtime = "nodejs";
export async function GET(req: NextRequest, { params }: { params: Promise<{ hostname: string }> }) {
  const { hostname: encodedHostname } = await params;
  const hostname = decodeURIComponent(encodedHostname);

  const domain = await prisma.domain.findUnique({
    where: { hostname },
    include: { site: true },
  });

  if (!domain || !domain.site || !domain.site.isPublished) {
    return new NextResponse("Not found", { status: 404 });
  }

  const html = sanitizeCustomHtml(domain.site.htmlContent ?? "");
  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
