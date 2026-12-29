# CWO independent public content platform

This repository powers the independent Cyber World Organization website at:

- Public website: https://cyber-world-organization.pages.dev/
- Student learning portal: https://cwo.gnomio.com/login/index.php

The public website is hosted on Cloudflare Pages. Its public content is stored in Cloudflare D1. Moodle remains a separate learning platform and continues to own student accounts, courses, enrolments, assessments, progress and approval controls.

## What belongs in CWO D1

The initial migration creates tables for:

- **site_settings** — organization name, tagline and public settings.
- **divisions** — the six CWO divisions and their approved descriptions.
- **learning_paths** — public learning tracks.
- **partners** — public partner/resource listings and their official websites.
- **admin_profiles** — the three public administrator profiles, roles and approved contact links.
- **events** — workshops, events, details, publication status and registration/application URLs.
- **social_links** — official CWO social profiles.
- **resource_links** — AICTE application, official reporting resources and other public links.
- **faqs** and **content_pages** — public FAQ and organization-page content.

The public API only returns published records. It is read-only: there is no public API for adding, editing or deleting content. Database editing stays in the Cloudflare account.

## Activate D1 on Cloudflare Pages

The repository includes Pages Functions routes at /api/health and /api/content. They return a safe database-not-configured response until the D1 database is created and bound.

1. Open the Cloudflare dashboard and choose **Workers & Pages → D1 SQL Database**.
2. Create a database named **cwo-public-content**.
3. Open that database's **Console / SQL** area.
4. Run the complete SQL migration from migrations/0001_cwo_content.sql.
5. Open **Workers & Pages → Overview → cyber-world-organization → Settings → Functions**.
6. Under **D1 database bindings**, choose **Add binding**.
7. Set the variable name to exactly **CWO_DB**, select the cwo-public-content database, and save.
8. Trigger a new deployment of the main branch so the Pages Functions receive the binding.

Verify the configuration after deployment:

- https://cyber-world-organization.pages.dev/api/health should return database=ready.
- https://cyber-world-organization.pages.dev/api/content should return database=connected plus the published CWO content.

If /api/health returns database=not_configured, check the binding name, selected database, production environment and latest deployment. If it returns connected_schema_pending, run the SQL migration in the selected D1 database.

**Important:** Cloudflare Pages Functions and the D1 binding are required for these API routes. The GitHub Pages backup can serve the static front end but cannot run the Cloudflare Pages Functions or access this D1 binding.

## Content publication workflow

Use the Cloudflare D1 Console to update public content. Keep draft or unverified information unpublished.

### Administrator profiles

Insert only information the person has approved for public display. is_published defaults to 0; set it to 1 only after the profile and links have been checked.

### Social profiles

Insert verified official social URLs into social_links. Only HTTPS URLs are rendered by the front end.

### AICTE internship application

The migration creates the unpublished placeholder row aicte-internship-application. Once CWO supplies the final HTTPS application URL, update that row and set is_published = 1.

### 14 January 2027 workshop

A draft event row is already present for 14 January 2027. It is intentionally unpublished because the topic, exact time, venue/format and registration link have not yet been provided. Publish the event only after those details are confirmed.

### Logos and image assets

Use same-origin assets stored under this repository's assets/ directory. Database image paths must be local paths on this domain, such as /assets/logos/cca-logo.png. The frontend rejects remote image URLs. The repository currently contains assets/cwo-symbol.svg; the other original CWO and division/partner image files still need to be added from the verified original source files before their logo paths are populated in D1.

## Security and data boundaries

- Never store Moodle passwords, student records, enrolment data, application submissions, secret keys or private admin credentials in this public content database.
- The D1 API is read-only and only exposes rows marked as published.
- Keep admin write access in the protected Cloudflare dashboard. A proper authenticated admin interface would need to be designed separately before exposing write operations.
- Public profile fields and contact links must be approved by the people concerned.
- Keep Moodle's authentication and controlled access workflow unchanged.
