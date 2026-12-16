---
order: 5
---

# Review translations

Native speakers fix the machine output in `scripts/overrides.json`, so the next run never undoes it.

| Language | Reviewer |
| --- | --- |
| `lo` Lao | Bannavong |
| `km` Khmer | Kimheng |
| `uk` Ukrainian | Đạt |
| `en` English | everyone |

## The flow

```
1. edit vi            js/i18n.js (vi block only)
2. machine-translate  npm run translate      → writes en/km/lo/uk into js/i18n.js
3. review             read the site in your language
4. fix                scripts/overrides.json  ← here, never in js/i18n.js
5. apply              npm run translate      (no API call if vi did not change)
6. check and commit   npm run check
```

## 1. Find the key

Right-click the wrong text → **Inspect**. The element shows its key:

```html
<p data-i18n="bannavong.projects.kadaan.desc">...</p>
```

## 2. Write the fix

```json [scripts/overrides.json]
{
  "lo": { "bannavong.projects.kadaan.desc": "ເວັບແບ່ງປັນເອກະສານສຳລັບຄູລາວ" },
  "km": {},
  "uk": {},
  "en": {}
}
```

## 3. Apply and commit

```bash
npm run translate    # copies every override into js/i18n.js
npm run check        # also warns about override keys that don't exist in vi
git add scripts/overrides.json js/i18n.js
git commit -m "i18n(lo): fix kadaan description"
```

Write down what you fixed and why: it goes in section 6 of the report.

## Where to fix what

| Problem | Fix in |
| --- | --- |
| Wrong word in one language | `scripts/overrides.json` |
| Vietnamese source is unclear, so every language is off | the `vi` block, then `npm run translate` |
| A name or product name was translated | `KEEP_AS_IS` in `scripts/translate.js` |

Never edit `en`, `km`, `lo` or `uk` in `js/i18n.js`: a later run can overwrite it.

::: warning Stale fixes
An override always wins, even after the `vi` text changes meaning. When that happens, `npm run translate` prints `vi text changed; check the <lang> override`. Update or delete that override.
:::

## Keep names untranslated

```js [scripts/translate.js]
const KEEP_AS_IS = [
  /\.name$/,                                        // people's names
  /^bannavong\.projects\.(laotypo|kadaan)\.title$/, // product names
];
```

## Next steps

- [Deploy](./deploy.md)
