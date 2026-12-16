# AGENTS.md

Rules for AI coding agents working in this repo. Humans: see CONTRIBUTING.md.

## Project

Static site, no build step, no framework. i18next from CDN. All text in `js/i18n.js` (`vi` = source).
Spec: 5 locales `vi en km lo uk`; deployed to GitHub Pages under `/<repo>/`.

## Must

- Write user-visible text only as keys in the `vi` block of `js/i18n.js`; reference it with `data-i18n` / `data-i18n-attr`.
- Run `npm run check` before finishing any change that touches `js/i18n.js` or HTML.
- Use relative paths only (the site runs under a sub-path).
- Use tokens from `css/tokens.css`; components render into light DOM, never Shadow DOM.
- Keep `js/i18n.js` JSON-shaped: `scripts/translate.js` rewrites the whole file.

## Never

- Edit `en`, `km`, `lo`, `uk` in `js/i18n.js` by hand. Corrections go in `scripts/overrides.json`.
- Read, print or commit `.env`, or write an Apps Script URL anywhere in the repo.
- Run `npm run translate` without the user asking: it calls an external API and uses quota.
- Add a bundler, framework, npm dependency or build step.
- Change shared components in `js/components/` to fix one member's layout; use `css/members/<member>.css`.
- Publish phone numbers, addresses, student IDs or dates of birth.
- Push to `main` or commit unless asked.

## Commands

```bash
npm run serve                      # local server, http://localhost:8080
npm run check                      # key consistency (also runs in CI)
npm run translate -- --dry-run     # safe: shows what would be translated
```

## Map

`js/components/` Web Components · `js/main.js` i18next setup · `scripts/` translate + check (Node, dev only) · `docs/` user docs
