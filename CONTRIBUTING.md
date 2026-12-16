# Contributing

Rules for every change to this repo. How-to details are in [docs/](docs/index.md).

## Workflow

1. Branch from `main`: `git switch -c <you>/<topic>`.
2. Make the change, then run `npm run check`.
3. Open a pull request. CI checks the keys; another member reviews.
4. Merge. The push to `main` deploys the site.

Never push directly to `main`.

## Text and translations

| Do | Don't |
| --- | --- |
| Edit Vietnamese text in the `vi` block of `js/i18n.js` | Edit `en`, `km`, `lo`, `uk` in `js/i18n.js` |
| Put reviewer fixes in `scripts/overrides.json` | Write text directly in HTML |
| Run `npm run translate` after changing `vi` | Run translation in CI |
| Commit `js/i18n.js` with `scripts/translation-source.json` | Rename keys without updating the HTML |

Keep `vi` text gender-neutral where you can, so Ukrainian translates cleanly.

## Your page

- Change only `members/<you>.html`, `css/members/<you>.css`, your `vi` keys and your photo.
- Don't change `js/components/` or `css/style.css` for your own layout. Ask the team first: it affects every page.
- Use design tokens from `css/tokens.css`, not raw colors or sizes.

## Secrets and personal data

- Never commit `.env`, the Apps Script URL or a token. Not in code, issues, PRs or GitHub secrets.
- Publish only name, photo, education, skills, projects and public profile links.
- Never publish a phone number, address, student ID or date of birth. Git history keeps deleted data.
- Each member approves their own page before it is merged.

## Before you open a PR

- [ ] `npm run check` passes
- [ ] Page works in all five languages (switch in the header)
- [ ] Lao and Khmer show no boxes
- [ ] Page works at phone width
- [ ] No secrets or private data in the diff
