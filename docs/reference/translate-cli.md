# Translate CLI

Flags, environment variables and files of `scripts/translate.js` and `scripts/check-keys.js`.

## Commands

```bash
npm run translate [-- <flags>]
npm run check
```

## Flags

| Flag | Description |
| --- | --- |
| `--all` | Retranslate every key, not only new or changed ones |
| `--lang=lo,km` | Only these target languages |
| `--dry-run` | Show keys and characters that would be sent; write nothing |
| `--provider=mymemory` | Use MyMemory even if `APPS_SCRIPT_URL` is set |

## Environment (`.env`)

| Name | Required | Description |
| --- | --- | --- |
| `APPS_SCRIPT_URL` | for Google | Web App URL ending in `/exec` |
| `APPS_SCRIPT_TOKEN` | no | Must match the `TOKEN` script property, if set |
| `MYMEMORY_EMAIL` | no | Raises the MyMemory limit from about 5,000 to 50,000 characters a day |

## Files

| File | Written by | Commit it |
| --- | --- | --- |
| `js/i18n.js` | you (`vi`), the script (others) | yes |
| `scripts/translation-source.json` | the script | yes |
| `scripts/overrides.json` | reviewers | yes |
| `.env` | you | **never** |

`translation-source.json` records, per language, the `vi` text each key was last translated from. A key is sent again only when its `vi` text changed.

## Placeholders

`{{name}}` placeholders are protected from MT. If a provider still changes one, the script keeps the `vi` text, warns, and retries that key on the next run. `npm run check` fails if any placeholder differs from `vi`.
