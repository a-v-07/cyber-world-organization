# Cyber World Organization — Public Website

The public-facing CWO website. This is a lightweight static frontend; Moodle remains the learning management system.

## Architecture

- Primary public website: this repository, intended for Cloudflare Pages.
- Backup static hosting: GitHub Pages, deployed automatically by `.github/workflows/deploy-pages.yml` when GitHub Pages is enabled for this repository.
- Source control: GitHub.
- Student portal: https://cwo.gnomio.com/
- Student login: https://cwo.gnomio.com/login/index.php
- Courses, enrolments, assessments and learner progress: managed in Moodle.

This website does not collect Moodle passwords or store student information. Student portal links send learners to Moodle.

## Project structure

- index.html — public landing page and content sections.
- css/style.css — visual system, responsive layout, glass effects, planetary illustration and animations.
- js/effects.js — Three.js-powered 3D scene, camera navigation, drag controls, procedural world texture, starfield, scroll reveal and mobile navigation.
- assets/cwo-symbol.svg — original vector mark and favicon.
- _headers — baseline static response security headers.

## Backup hosting with GitHub Pages

The repository includes a GitHub Actions workflow for deploying the static site to GitHub Pages on every push to `main`.

To activate the backup host once:
1. Open the repository Settings → Pages.
2. Under Build and deployment, choose **GitHub Actions** as the source.
3. The existing workflow will run and publish the site. The resulting address is usually `https://a-v-07.github.io/cyber-world-organization/`.

GitHub Pages is a backup hosting destination; Cloudflare Pages remains the intended primary host. GitHub Pages requires the Pages source to be enabled in repository settings before the workflow can publish.

## Interactive 3D navigation

- The Three.js scene is loaded from a pinned jsDelivr CDN module; no local build step is required.
- Drag inside the 3D cockpit to orbit the view. Click the destination shortcuts or use the previous/next controls to travel between Home, Domains, Programs and About.
- Scrolling through those sections moves the virtual camera to the matching destination. Visible 3D nodes can also be clicked when they appear inside the scene.
- The Motion toggle pauses/resumes decorative planet, station and particle motion. System reduced-motion preferences disable decorative motion and snap camera transitions.
- If WebGL or the CDN is unavailable, the text content and ordinary section navigation remain usable; the 3D canvas falls back to the basic starfield layer.

## Cloudflare Pages deployment

1. In Cloudflare, open Workers & Pages and create a Pages project.
2. Connect the GitHub repository a-v-07/cyber-world-organization.
3. Select the main branch.
4. Choose None for the framework preset.
5. Leave the build command empty.
6. Set the build output directory to / (repository root).
7. Deploy and test the generated pages.dev URL.

## Before public launch

- Confirm final CWO wording, official contact details and social links.
- Confirm advertised programs are active and approved.
- Test desktop and mobile layouts after deployment, including drag/orbit, section-based camera travel, destination shortcuts, keyboard focus, and reduced-motion behavior.
- Verify student portal links.
- Keep Moodle access controls separate; do not expose admin pages or credentials here.
- Never commit API keys, passwords or private student records.

## Local preview

Open index.html in a browser, or run a local static HTTP server from the repository root.