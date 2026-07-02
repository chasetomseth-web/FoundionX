const CLOUDFLARE_API_BASE = "https://api.cloudflare.com/client/4";
const CF_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const CF_ZONE_ID = process.env.CLOUDFLARE_ZONE_ID;

export function checkCloudflareEnv() {
  const missing: string[] = [];
  if (!CF_API_TOKEN) missing.push("CLOUDFLARE_API_TOKEN");
  if (!CF_ZONE_ID) missing.push("CLOUDFLARE_ZONE_ID");
  return missing;
}

if (checkCloudflareEnv().length > 0) {
  console.warn(
    `[cloudflare.ts] Missing Cloudflare env vars: ${checkCloudflareEnv().join(", ")}. Domain operations will fail until these are configured.`
  );
}

function cfHeaders() {
  if (!CF_API_TOKEN) {
    return null;
  }
  return {
    Authorization: `Bearer ${CF_API_TOKEN}`,
    "Content-Type": "application/json",
  };
}

export async function addDomainToCloudflare(hostname: string) {
  if (!CF_API_TOKEN || !CF_ZONE_ID) {
    console.warn('[cloudflare.ts] Skipped addDomainToCloudflare: Cloudflare not configured');
    return { skipped: true };
  }
  const res = await fetch(
    `${CLOUDFLARE_API_BASE}/zones/${CF_ZONE_ID}/dns_records`,
    {
      method: "POST",
      headers: cfHeaders() || {},
      body: JSON.stringify({
        type: "CNAME",
        name: hostname,
        content: process.env.NEXT_PUBLIC_SITE_URL?.replace("https://", "") || "wiastro.com",
        proxied: true,
        ttl: 1,
      }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data?.errors?.[0]?.message || "Failed to add DNS record to Cloudflare");
  return data;
}

export async function getDomainStatus(hostname: string) {
  if (!CF_API_TOKEN || !CF_ZONE_ID) {
    console.warn('[cloudflare.ts] Skipped getDomainStatus: Cloudflare not configured');
    return { skipped: true };
  }
  const res = await fetch(
    `${CLOUDFLARE_API_BASE}/zones/${CF_ZONE_ID}/dns_records?type=CNAME&name=${hostname}`,
    { headers: cfHeaders() || {} }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data?.errors?.[0]?.message || "Failed to fetch DNS record status");
  return data;
}

export async function removeDomainFromCloudflare(hostname: string, recordId?: string) {
  if (!CF_API_TOKEN || !CF_ZONE_ID) {
    console.warn('[cloudflare.ts] Skipped removeDomainFromCloudflare: Cloudflare not configured');
    return true;
  }

  let targetRecordId = recordId;

  if (!targetRecordId) {
    const status = await getDomainStatus(hostname);
    targetRecordId = status?.result?.[0]?.id;
  }

  if (!targetRecordId) {
    return true;
  }

  const res = await fetch(
    `${CLOUDFLARE_API_BASE}/zones/${CF_ZONE_ID}/dns_records/${targetRecordId}`,
    { method: "DELETE", headers: cfHeaders() || {} }
  );
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data?.errors?.[0]?.message || "Failed to remove DNS record from Cloudflare");
  }
  return true;
}

export async function getDnsInstructions(hostname: string) {
  return {
    type: "CNAME",
    name: hostname,
    content: process.env.NEXT_PUBLIC_SITE_URL?.replace("https://", "") || "wiastro.com",
    proxied: true,
    ttl: 1,
  };
}