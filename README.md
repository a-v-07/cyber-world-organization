# Cyber World Organization — Cyberverse Website

A cinematic, interactive public website for **Cyber World Organization (CWO)**, built to showcase the organization, its divisions, learning pathways, events, and public resources.

**Live website:** https://cyber-world-organization.pages.dev/  
**Learning portal:** https://cwo.gnomio.com/login/index.php  
**Source code:** https://github.com/a-v-07/cyber-world-organization

## Project highlights

- **Interactive Cyberverse:** a Three.js-powered, multi-scene experience with animated navigation.
- **Responsive interface:** designed for desktop and mobile, with reduced-motion support.
- **CWO directory:** public-facing division and learning-path information.
- **Event and resource surfaces:** structured places for announcements, FAQs, partners, and public links.
- **Progressive content loading:** static fallback content keeps the core website usable when the database service is unavailable.
- **Security-conscious separation:** the public website and content API are separate from Moodle authentication and learner records.

## Technology

| Area | Technology |
| --- | --- |
| Interface | HTML, CSS, JavaScript |
| 3D experience | Three.js / WebGL |
| Hosting | Cloudflare Pages |
| Dynamic public content | Cloudflare Pages Functions + D1 |
| Learning management | Moodle, hosted separately |
| Source control | Git and GitHub |

## Repository map

```text
.
├── index.html                 # Main Cyberverse experience
├── cybernexus.html            # CyberNexus initiative
├── cybernexus-ctf.html        # CyberNexus CTF experience
├── cybernexus-story-mode.html # CyberNexus story mode
├── css/                       # Responsive styles and visual system
├── js/                        # Scene effects and client-side features
├── assets/                    # Local visual assets
├── functions/api/             # Public read-only Pages Function endpoints
├── migrations/                # D1 schema and starter content
├── CWO_CONTENT_OPERATIONS.md  # Database setup and publishing notes
├── _headers                   # Static response security headers
├── robots.txt
└── 404.html
```

## Architecture

- **Cloudflare Pages** serves the public site and runs its Pages Functions.
- **Cloudflare D1** is intended for published public content such as divisions, learning paths, events, FAQs, and resources.
- **Pages Functions** expose read-only endpoints at `/api/health` and `/api/content`.
- **Moodle** remains a separate learning platform for student accounts, enrolments, assessments, and learner progress.

The public content API is not an administrative write interface. Do not place passwords, API keys, private contact details, student records, or applicant submissions in this repository or the public content database.

## Current status and known setup requirement

The website includes static fallback content so the main experience can remain available without a configured database. **Database-backed content requires a Cloudflare D1 database, the initial SQL migration, and a Pages binding named `CWO_DB`.** Until that setup is complete, dynamic content endpoints may report that the database is unavailable.

See [CWO_CONTENT_OPERATIONS.md](CWO_CONTENT_OPERATIONS.md) for the setup and publishing procedure.

## Run locally

This is a static-first website. From the repository root, start a local static server, then open the local URL it prints. For example:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`. Some Cloudflare Pages Function and D1 features will not run in a basic static server.

## Deployment

For Cloudflare Pages, use:

- **Production branch:** `main`
- **Build command:** none
- **Build output directory:** `/` (repository root)

Pages Functions in `functions/` are handled by Cloudflare Pages. A GitHub Pages backup, if enabled, is static-only and does not provide the D1-backed API.

## Security and responsible operation

- Keep secrets in platform environment variables; never commit tokens or credentials.
- Keep Moodle authentication and student data within Moodle.
- Publish only information and assets approved for public release.
- Keep public endpoints read-only unless a separately authenticated administrative workflow is designed.
- Treat external intelligence, links, and reputation data as leads that require verification.

## Roadmap / release checks

Before a public release, verify:

- [ ] All scene navigation and interactive controls work.
- [ ] Mobile layout and reduced-motion behavior are usable.
- [ ] Event registration, social, and external links point to approved destinations.
- [ ] Local logos and image assets are present and correctly attributed.
- [ ] Cloudflare D1 binding and migrations are configured if dynamic content is required.
- [ ] `/api/health` and `/api/content` return expected responses when D1 is configured.
- [ ] No secrets, private records, or unapproved personal information are included.

---

*Cyber World Organization (CWO) is the organization behind the public Cyberverse website. CyberNexus is presented as a CWO initiative, not as an unrelated organization.*


## Code organisation and contributor guidelines

Read **[DEVELOPMENT.md](DEVELOPMENT.md)** before making substantial visual or structural changes. The site is intentionally static-first; preserve its existing scene navigation and responsive behaviour.

### Editing rules

- Keep HTML semantic and group related regions with descriptive comments (header, scenes, directory, footer).
- Keep CSS grouped by component/feature. Prefer editing the component's existing rule over adding another override at the bottom of the stylesheet.
- Add a short comment for non-obvious layout, animation, accessibility, and fallback behaviour.
- Use the original approved organisation/division logo assets. Never create a replacement logo or circular placeholder to imitate a missing brand image.
- Keep JavaScript features in their relevant `js/` module where possible; use descriptive function names and explain non-obvious state or event handling.
- Preserve keyboard access, responsive layouts, reduced-motion support, and meaningful image alt text.
- Before committing, check the changed page at desktop and mobile widths, inspect the browser console, and verify every image URL.
