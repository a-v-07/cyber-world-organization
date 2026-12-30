# CWO Website — Development Guide

This guide is for future human contributors. Keep changes small, understandable, accessible, and easy to review.

## Project map

- `index.html` — main Cyberverse page, scenes, directory overlay, and global footer.
- `css/style.css` — design tokens, layout, scene styles, responsive rules, animation, and footer styling.
- `js/effects.js` — scene navigation, motion effects, overlays, and client-side interaction.
- `js/cwo-content.js` — loading and rendering public CWO content.
- `js/threat-intel.js` — threat-intelligence view behaviour.
- `js/notice-rotator.js` — homepage notice rotation.
- `assets/` — visual assets; `assets/logos/` contains partner artwork.
- `functions/api/` and `migrations/` — public content endpoints and database setup.
- `cybernexus*.html` — CyberNexus pages. CyberNexus is an initiative under CWO.

## Safe editing workflow

1. Read the comments around the component or scene before editing.
2. Search for the existing CSS selector and edit its original rule instead of adding a duplicate override.
3. Keep each change focused; do not reformat unrelated files in the same commit.
4. Use descriptive Git commit messages that state the visible or functional change.
5. Test at desktop and mobile widths, with reduced motion enabled, and inspect the browser console.
6. Confirm that links, images, scene navigation, and the footer work before calling the change complete.

## HTML conventions

- Use semantic elements and stable IDs for navigation targets.
- Add a short HTML comment before major regions and scenes.
- Use meaningful `alt` text for informative images and empty alt text only for decorative images.
- Keep page metadata and asset references near the top of the document.
- Keep repeated navigation or footer links grouped together.

## CSS conventions

- Group rules by component: global tokens, page layout, header/navigation, scenes, cards, overlays, footer, then responsive/reduced-motion rules.
- Use existing CSS custom properties for shared colours and typography.
- Keep responsive changes inside the relevant media query; keep reduced-motion overrides in the reduced-motion section.
- Avoid repeated end-of-file overrides. When a temporary override becomes permanent, move it into the component's main rule and remove the superseded declaration.
- Add a comment when a rule is intentionally overriding another component or preserving a compatibility behaviour.
- Preserve the established blue/red visual palette; do not introduce green as a theme colour.

## JavaScript conventions

- Keep one responsibility per function and use names that explain intent.
- Prefer small helpers over long inline event handlers.
- Use comments to explain why complex timing, event propagation, fallback, or state logic exists—not to narrate obvious syntax.
- Avoid creating duplicate listeners or adding a second implementation of an existing feature.
- Check that missing content or an unavailable image does not break the rest of the page.

## Branding and logo integrity

- Use the approved original CWO logo artwork for the main header, About scene, directory header, and footer.
- Use the official CWO symbol only where a compact icon is appropriate (for example, the browser favicon).
- Use original division artwork for CCA and DFOTL. Never draw a substitute badge, generate a replacement logo, or use a decorative circle as a logo fallback.
- When a logo fails to load, show a clear text fallback with the organisation/division name rather than an invented graphic.

## CSS maintenance note

The current stylesheet contains accumulated historical override blocks from iterative visual revisions. For safety, this update adds targeted, commented rules rather than attempting a risky wholesale rewrite. Future maintenance should consolidate duplicate selectors component-by-component, testing each change visually.

## Pre-commit checklist

- [ ] No unrelated sections changed.
- [ ] Original logos and image paths verified.
- [ ] No duplicate CSS override added when an existing rule can be edited.
- [ ] Desktop and mobile layouts checked.
- [ ] Scene links, overlays, and footer navigation checked.
- [ ] Reduced-motion behaviour and keyboard access preserved.
- [ ] No secrets, private records, or unapproved claims added.
