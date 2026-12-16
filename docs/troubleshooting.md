# Troubleshooting

Common problems and their fixes.

## A page shows Vietnamese in another language

The key is missing in that language and fell back to `vi`. Open the console on `localhost` to see which key, then run `npm run translate`.

## "response is not JSON"

The Apps Script deployment is not public. In **Deploy → Manage deployments**, set Who has access to **Anyone**.

## The Apps Script change has no effect

A deployment keeps the old code. Use **Manage deployments → Edit → Version: New version**. The URL stays the same.

## MyMemory: daily limit

Set `APPS_SCRIPT_URL`, or set `MYMEMORY_EMAIL` in `.env`, or translate one language a day with `--lang=`.

## CI fails at "Check i18n keys"

A language has a missing, extra or empty key. Run `npm run check` locally, then `npm run translate`, and commit `js/i18n.js`.

## Lao or Khmer shows boxes

The font did not load. Check the Google Fonts `<link>` in the page `<head>` and that `<html lang>` is `lo` or `km`.
