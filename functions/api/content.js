const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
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

function rows(result) {
  return Array.isArray(result && result.results) ? result.results : [];
}

export async function onRequestGet({ env }) {
  if (!env.CWO_DB) {
    return Response.json(
      { ok: false, database: "not_configured", message: "The CWO content database has not been connected yet." },
      { status: 503, headers: JSON_HEADERS }
    );
  }

  try {
    const db = env.CWO_DB;
    const [
      settingsResult,
      divisionsResult,
      learningPathsResult,
      partnersResult,
      adminsResult,
      eventsResult,
      socialLinksResult,
      resourcesResult,
      faqsResult,
      pagesResult
    ] = await Promise.all([
      db.prepare("SELECT key, value FROM site_settings WHERE key IN ('organization_name', 'tagline') ORDER BY key").all(),
      db.prepare("SELECT slug, name, focus, description, logo_path, display_order FROM divisions WHERE is_published = 1 ORDER BY display_order, name").all(),
      db.prepare("SELECT slug, title, category, description, display_order FROM learning_paths WHERE is_published = 1 ORDER BY display_order, title").all(),
      db.prepare("SELECT slug, name, description, website_url, logo_path, display_order FROM partners WHERE is_published = 1 ORDER BY display_order, name").all(),
      db.prepare("SELECT id, name, role_title, bio, photo_path, linkedin_url, instagram_url, contact_url, email, display_order FROM admin_profiles WHERE is_published = 1 ORDER BY display_order, name").all(),
      db.prepare("SELECT id, slug, title, summary, details, event_date AS starts_at, event_time, timezone, venue, format, registration_url, application_url, poster_path, is_featured FROM events WHERE is_published = 1 AND status = 'published' ORDER BY event_date, event_time").all(),
      db.prepare("SELECT id, platform, label, url, display_order FROM social_links WHERE is_published = 1 ORDER BY display_order, label").all(),
      db.prepare("SELECT id, category, label, description, url, display_order FROM resource_links WHERE is_published = 1 ORDER BY category, display_order, label").all(),
      db.prepare("SELECT id, question, answer, display_order FROM faqs WHERE is_published = 1 ORDER BY display_order, id").all(),
      db.prepare("SELECT slug, title, kicker, body, content_json, updated_at FROM content_pages WHERE is_published = 1 ORDER BY slug").all()
    ]);

    const settings = Object.fromEntries(rows(settingsResult).map(item => [item.key, item.value]));
    return Response.json({
      ok: true,
      database: "connected",
      generated_at: new Date().toISOString(),
      data: {
        settings,
        divisions: rows(divisionsResult),
        learning_paths: rows(learningPathsResult),
        partners: rows(partnersResult),
        admins: rows(adminsResult),
        events: rows(eventsResult),
        social_links: rows(socialLinksResult),
        resources: rows(resourcesResult),
        faqs: rows(faqsResult),
        pages: rows(pagesResult)
      }
    }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("CWO content API failed", error);
    return Response.json(
      { ok: false, database: "unavailable", message: "CWO content is temporarily unavailable." },
      { status: 503, headers: JSON_HEADERS }
    );
  }
}

export async function onRequest({ request }) {
  if (request.method === "GET") return new Response("Use GET /api/content.", { status: 405, headers: { ...JSON_HEADERS, allow: "GET" } });
  return new Response("Method not allowed.", { status: 405, headers: { ...JSON_HEADERS, allow: "GET" } });
}
