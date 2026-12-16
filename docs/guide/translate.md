---
order: 4
---

# Translate the site

Set up Google Translate once, then run one command after every change to `vi`.

## 1. Deploy the Apps Script (once)

1. Open <https://script.google.com>, create a **New project** and paste `scripts/apps-script/Code.gs`.
2. Run `testTranslate` once in the editor and allow the permissions.
3. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**.
4. Copy the URL that ends in `/exec`.

Optional: in Project Settings → Script properties, add `TOKEN` with a random string. Then only requests carrying that token are accepted.

## 2. Create `.env`

```bash
cp .env.example .env
```

```ini [.env]
APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
APPS_SCRIPT_TOKEN=
```

::: warning
`.env` is git-ignored. Never paste the URL in code, issues, chat or GitHub secrets.
:::

## 3. Run

```bash
npm run translate
npm run check
```

::: tip First run
The `en`, `km`, `lo` and `uk` text in the repo today is hand-written seed text, not Google output. Because `scripts/translation-source.json` does not exist yet, the first run replaces all of it with machine translation. Do that before the native review.
:::

Without `APPS_SCRIPT_URL` the script uses MyMemory, which allows about 5,000 characters a day. A full run of all four languages needs more than that.

## Next steps

- [Review translations](./review-translations.md)
- [Translate CLI reference](../reference/translate-cli.md)
