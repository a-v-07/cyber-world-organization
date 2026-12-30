# Contributing

Thanks for your interest in improving the Cyber World Organization (CWO) website.

## Before opening a change

1. Check existing issues and discussions to avoid duplicating work.
2. Keep changes focused and explain the user-facing problem they solve.
3. Do not commit API keys, passwords, private contact details, student records, or applicant submissions.
4. Use only assets that CWO is permitted to publish, and preserve attribution where required.

## Local development

From the repository root, run a static server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`. A basic static server does not emulate Cloudflare Pages Functions or D1.

## Quality checklist

Before submitting a pull request:

- [ ] Check the changed pages at desktop and mobile widths.
- [ ] Verify links, navigation, and interactive controls affected by the change.
- [ ] Preserve keyboard accessibility and reduced-motion support.
- [ ] Keep the existing blue/red visual direction consistent.
- [ ] Check browser console output and JavaScript syntax where relevant.
- [ ] Explain any Cloudflare Pages, Functions, or D1 configuration needed.
- [ ] Confirm that no secrets or private data were added.

## Pull requests

Use a descriptive title and include:

- What changed
- Why the change is needed
- How it was tested
- Screenshots for meaningful visual changes
- Any known limitations or deployment steps

Please keep claims in documentation aligned with features that are actually implemented and tested.
