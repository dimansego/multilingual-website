# Team i18n

A static team site whose text is written once in Vietnamese and shown in five languages.

The site has a landing page and one resume page per member. Every string lives in `js/i18n.js`. [i18next](https://www.i18next.com/) renders it at runtime in Tiếng Việt, English, ພາສາລາວ, ភាសាខ្មែរ and Українська. A Node script fills the four target languages with Google Translate.

There is no build step: GitHub Pages serves the files as they are.

## Start here

- [Installation](./guide/installation.md): run the site on your computer
- [Quick start](./guide/quick-start.md): change a sentence and see it in five languages
- [Edit your resume page](./guide/edit-your-page.md): for each member

## Learn more

- [How text gets on the page](./concepts/how-text-works.md)
- [Components](./reference/components.md)
- [Translate CLI](./reference/translate-cli.md)
