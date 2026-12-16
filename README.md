# Team i18n: multilingual static website

A static team site written once in Vietnamese and shown in five languages:
Tiếng Việt · English · ພາສາລາວ · ភាសាខ្មែរ · Українська.

HUST · IT4991 · 2026.1. Kimheng, Bannavong, Đạt. Supervisor: Thầy Tiến.

**Live site:** `https://<user>.github.io/<repo>/` (fill in after the first deploy)

## Quick start

```bash
npm run serve        # http://localhost:8080
npm run translate    # vi → en, km, lo, uk (needs .env, see docs)
npm run check        # same key check CI runs
```

## Docs

| Page | For |
| --- | --- |
| [Installation](docs/guide/installation.md) | running the site locally |
| [Edit your resume page](docs/guide/edit-your-page.md) | each member |
| [Translate the site](docs/guide/translate.md) | Apps Script setup, `.env` |
| [Review translations](docs/guide/review-translations.md) | Lao, Khmer, Ukrainian reviewers |
| [Deploy](docs/guide/deploy.md) | GitHub Pages |
| [Components](docs/reference/components.md) | tags, attributes, keys |
| [Translate CLI](docs/reference/translate-cli.md) | flags, env vars, files |
| [Troubleshooting](docs/troubleshooting.md) | common errors |

Rules for changes: [CONTRIBUTING.md](CONTRIBUTING.md).

## Status

- [ ] First real machine translation run: `en`/`km`/`lo`/`uk` are still hand-written seed text
- [ ] AC-1 Live site switches all five languages without reload
- [x] AC-2 No literal user-visible text in the HTML
- [ ] AC-3 `npm run translate -- --all` regenerates every target language
- [ ] AC-4 No Apps Script URL in the repo or its history
- [ ] AC-5 Lao and Khmer render without boxes on Chrome desktop and Android
- [ ] Q1 Ukrainian grammatical gender: keep `vi` gender-neutral, or per-member gendered keys?

## Credits

i18next and i18next-browser-languagedetector (MIT) · Google Fonts (OFL) ·
Simple Icons (CC0, [license](assets/icons/LICENSE-simple-icons.md)).
