import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest, unauthorizedResponse } from "@/lib/auth";
import { getDomainStatus, getDnsInstructions } from "@/lib/cloudflare";

export const runtime = 'nodejs';
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthFromRequest(req);
  if (!session) return unauthorizedResponse();

  const domain = await prisma.domain.findFirst({
    where: { id: params.id, organizationId: session.organizationId },
    include: { site: true },
  });

  if (!domain) {
    return NextResponse.json({ error: "Domain not found" }, { status: 404 });
  }

  let verificationState = domain.verificationState;
  let sslState = domain.sslState;
  let errorMessage: string | null = null;

  try {
    const statusData = await getDomainStatus(domain.hostname);

    if (statusData.skipped) {
      verificationState = "pending";
    } else if (statusData.result && statusData.result.length > 0) {
      verificationState = "verified";
    } else {
      verificationState = "pending";
    }

    if (verificationState === "verified") {
      sslState = "ready";
    } else {
      sslState = "pending";
    }
  } catch (err) {
    verificationState = "error";
    errorMessage = err instanceof Error ? err.message : "Verification check failed";
  }

  const updated = await prisma.domain.update({
    where: { id: params.id },
    data: {
      verificationState,
      sslState,
      lastCheckedAt: new Date(),
      errorMessage: errorMessage ?? domain.errorMessage,
    },
    include: { site: true },
  });

  return NextResponse.json({ domain: updated });
}
