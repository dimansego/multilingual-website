# How text gets on the page

This page explains how a key in `js/i18n.js` becomes text in the browser.

## Keys

Every string has a dot-separated key. Shared text lives under `common.*`. Page text lives under the page or member name:

```js [js/i18n.js]
bannavong: { projects: { laotypo: { desc: "Công cụ kiểm tra chính tả tiếng Lào..." } } }
// key: bannavong.projects.laotypo.desc
```

## From key to element

HTML holds keys, never text. Components build that markup from `member` + `key` + a field name:

```html
<project-card member="bannavong" key="projects.laotypo"></project-card>
<!-- renders -->
<h3 data-i18n="bannavong.projects.laotypo.title"></h3>
<p data-i18n="bannavong.projects.laotypo.desc"></p>
```

`js/main.js` then fills every `[data-i18n]` with the text of the active language.

## Switching language

- A click in the header calls `i18next.changeLanguage()`. Every component refreshes, with no reload.
- `<html lang>` changes too, which switches the Lao and Khmer fonts.
- The choice is saved in `localStorage` under `lang`.
- First visit: the browser language, e.g. `en-US` → `en`. Anything unsupported → `vi`.
- A key missing in a language falls back to `vi`.

## Why one file

All five languages sit side by side in `js/i18n.js`, so they are easy to compare. The cost: every language is downloaded on first load.
