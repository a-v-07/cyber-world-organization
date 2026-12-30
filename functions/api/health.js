const HEALTH_HEADERS = {
  "cache-control": "no-store",
  "access-control-allow-origin": "https://cyber-world-organization.pages.dev",
  "x-content-type-options": "nosniff",
  "cross-origin-opener-policy": "same-origin",
  "x-permitted-cross-domain-policies": "none",
  "x-dns-prefetch-control": "off",
  "origin-agent-cluster": "?1",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "content-security-policy": "default-src 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'"
};

export async function onRequestGet({ env }) {
  if (!env.CWO_DB) {
    return Response.json(
      { ok: false, database: "not_configured" },
      { status: 503, headers: HEALTH_HEADERS }
    );
  }

  try {
    const table = await env.CWO_DB.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'site_settings' LIMIT 1"
    ).first();

    if (!table) {
      return Response.json(
        { ok: false, database: "connected_schema_pending" },
        { status: 503, headers: HEALTH_HEADERS }
      );
    }

    return Response.json(
      { ok: true, database: "ready", service: "CWO public content" },
      { headers: HEALTH_HEADERS }
    );
  } catch (error) {
    console.error("CWO database health check failed", error);
    return Response.json(
      { ok: false, database: "unavailable" },
      { status: 503, headers: HEALTH_HEADERS }
    );
  }
}
