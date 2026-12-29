export async function onRequestGet({ env }) {
  if (!env.CWO_DB) {
    return Response.json(
      { ok: false, database: "not_configured" },
      { status: 503, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" } }
    );
  }

  try {
    const table = await env.CWO_DB.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'site_settings' LIMIT 1"
    ).first();

    if (!table) {
      return Response.json(
        { ok: false, database: "connected_schema_pending" },
        { status: 503, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" } }
      );
    }

    return Response.json(
      { ok: true, database: "ready", service: "CWO public content" },
      { headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" } }
    );
  } catch (error) {
    console.error("CWO database health check failed", error);
    return Response.json(
      { ok: false, database: "unavailable" },
      { status: 503, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" } }
    );
  }
}
