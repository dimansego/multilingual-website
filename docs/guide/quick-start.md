---
order: 2
---

# Quick start

Change one Vietnamese sentence and publish it in all five languages.

## 1. Edit the source text

Only the `vi` block is written by hand:

```js [js/i18n.js]
vi: {
  translation: {
    index: {
      hero: {
        title: "Ba thành viên, năm ngôn ngữ, một trang web.",
```

## 2. Translate the change

```bash
npm run translate    # sends only new or changed vi keys
npm run check        # every language must have the same keys as vi
```

Translation needs a one-time setup: see [Translate the site](./translate.md).

## 3. Look and commit

Reload the page, switch languages in the header, then commit:

```bash
git add js/i18n.js scripts/translation-source.json
git commit -m "i18n: update hero title"
```

## Next steps

- [Edit your resume page](./edit-your-page.md)
- [How text gets on the page](../concepts/how-text-works.md)
