# Cyber World Organization — Independent Public Website

The independent CWO Cyberverse is the public-facing website. It combines the cinematic interactive Three.js experience with an independently managed public-content database.

- Public website: https://cyber-world-organization.pages.dev/
- Moodle student portal: https://cwo.gnomio.com/login/index.php
- Source: https://github.com/a-v-07/cyber-world-organization

## Architecture

- **Cloudflare Pages:** hosts the CWO public website and Pages Functions.
- **Cloudflare D1:** stores public organization content such as divisions, learning paths, partners, leadership profiles, events, social links, FAQs and public resources.
- **Pages Functions:** expose read-only endpoints at /api/health and /api/content.
- **Moodle:** remains the independent learning management system for student login, courses, enrolments, assessments, learner progress and controlled access.

The CWO D1 database does not replace Moodle and must never store Moodle passwords, student records or enrolment data. Public API responses include only records marked as published. There are no public write endpoints.

## Project structure

- index.html — six-scene Cyberverse, directory and public navigation.
- css/style.css — cinematic glass UI, responsive layout, blue/red palette and scene transitions.
- js/effects.js — Three.js scene, Earth texture, preserved equirectangular land polygons, orbiting division planets, scene navigation and in-site directory.
- js/cwo-content.js — loads published CWO content from the same-origin D1 API; keeps the static site usable while D1 is not configured.
- js/threat-intel.js — threat-intelligence view.
- assets/cwo-symbol.svg — existing local CWO vector mark and favicon.
- functions/api/health.js — D1 binding/schema health endpoint.
- functions/api/content.js — read-only public content API.
- migrations/0001_cwo_content.sql — initial D1 schema and safe starter content.
- CWO_CONTENT_OPERATIONS.md — D1 setup, content publication and security boundaries.
- _headers — baseline static response security headers.

## Globe and motion

- The central globe uses a locally generated Earth-like map texture. Its continent polygon coordinates and the global map layout are preserved.
- The map texture and division-planet labels render at higher resolution; the globe geometry has more segments.
- Central branding reads **Cyber World Organization** with blue neon glow and a red accent tagline.
- Division worlds retain their existing orbital paths and labels. Their animated rainbow colour cycling was removed in favour of fixed blue/red colours.
- The WebGL canvas is rendered at a capped device-pixel ratio to balance image quality and GPU load.
- The project prefers a full-screen cinematic experience and supports reduced-motion preferences.

## Activate the D1 database

Follow CWO_CONTENT_OPERATIONS.md. In summary: create a D1 database, run the SQL migration, add a D1 database binding to the Cloudflare Pages project with the exact variable name CWO_DB, and redeploy.

Before that binding is configured, /api/health reports that the database is not configured and the site remains on its built-in fallback content. The GitHub Pages backup is static-only and does not run Pages Functions or the D1 binding.

## Content awaiting CWO confirmation

The database includes the six division records, three learning paths, basic partner/resource entries, FAQs and page content. The following remain draft/unpublished until verified information is supplied:

- Three principal administrator profiles, designations and approved contact details.
- Official CWO LinkedIn, Instagram and other social profile URLs.
- AICTE internship application URL.
- Full details for the 14 January 2027 workshop (topic, time, venue/format, poster and registration link).
- Original full CWO, division and partner logo files. Only assets/cwo-symbol.svg is currently local in this repository; remaining image assets must be imported before publishing their paths.

## Deploy

Cloudflare Pages should use this GitHub repository, branch main, no build command, and repository root / as the build output directory. Pages Functions under functions/ are automatically used by the Cloudflare Pages deployment.

The repository also includes a GitHub Actions workflow for a static GitHub Pages backup. The backup does not include D1 functionality.

## Safety and release checks

- Do not store passwords, API keys, private contact data, student records or applicant submissions in the public content database.
- Keep administrator writes inside authenticated Cloudflare account access until a separate secured admin interface has been designed.
- Verify public contact links and logos before publishing.
- Keep Moodle login and approval controls intact.
- Test all six scenes, directory navigation, keyboard controls, mobile layout, reduced-motion behavior, /api/health, /api/content and Moodle links after deployment.
