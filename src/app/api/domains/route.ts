import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest, unauthorizedResponse } from "@/lib/auth";
import { addDomainToCloudflare } from "@/lib/cloudflare";

export const runtime = 'nodejs';
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    console.log('[api/domains] POST called', {
      headers: Object.fromEntries(req.headers),
      body: rawBody,
    });

    const body = JSON.parse(rawBody) as {
      siteId: string;
      hostname: string;
    };

    const session = await getAuthFromRequest(req);
    if (!session) return unauthorizedResponse();

    const { siteId, hostname: rawHostname } = body;

    if (!siteId || !rawHostname) {
      return NextResponse.json(
        { error: "siteId and hostname are required" },
        { status: 400 }
      );
    }

    const normalized = rawHostname
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/+$/, "")
      .replace(/\.+$/, "");

    const site = await prisma.site.findFirst({
      where: { id: siteId, organizationId: session.organizationId },
    });

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    const existing = await prisma.domain.findUnique({
      where: { hostname: normalized },
    });

    if (existing) {
      return NextResponse.json(
        { error: "This hostname is already in use" },
        { status: 409 }
      );
    }

    let cfData: { id?: string; result?: Array<{ id: string }> } = {};
    try {
      const result = await addDomainToCloudflare(normalized);
      cfData = result as typeof cfData;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add domain to Cloudflare";
      const friendly = message.includes("authorized")
        ? "Couldn't connect to Cloudflare right now. Try again shortly."
        : message.includes("not found")
        ? "Cloudflare zone not found. Check your zone configuration."
        : "Domain registration with Cloudflare failed. Please try again.";
      return NextResponse.json({ error: friendly }, { status: 502 });
    }

    const recordId = cfData?.result?.[0]?.id || cfData?.id;

    const domain = await prisma.domain.create({
      data: {
        organizationId: session.organizationId,
        siteId,
        hostname: normalized,
        cloudflareRecordId: recordId,
      },
      include: { site: true },
    });

    return NextResponse.json({ domain }, { status: 201 });
  } catch (error) {
    console.error('[api/domains] FATAL ERROR:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
