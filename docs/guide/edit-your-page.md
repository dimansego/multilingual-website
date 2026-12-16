---
order: 3
---

# Edit your resume page

Each member owns one page, its text keys and one CSS file.

| You edit | Path |
| --- | --- |
| Text (Vietnamese) | your block under `vi` in `js/i18n.js`, e.g. `vi.translation.bannavong` |
| Layout and links | `members/<you>.html` |
| Styles | `css/members/<you>.css` |
| Photo | `assets/img/members/<you>.webp` |

Do not edit the shared components in `js/components/`: a change there breaks the other pages.

## 1. Replace the placeholders

Search your `vi` block for `[...]` placeholders such as `[Vai trò]` and `[Tên dự án]`, and write real text.

## 2. Set attributes

```html [members/kimheng.html]
<contact-links github="https://github.com/<you>"></contact-links>
<skill-tags items="react,nodedotjs,docker" icons="true"></skill-tags>
<cv-timeline member="kimheng" key="experience" count="2"></cv-timeline>
```

See [Components](../reference/components.md) for every attribute.

## 3. Add a project

Add the keys under `vi`, then the card:

```js [js/i18n.js]
projects: {
  myapp: { title: "MyApp", desc: "Ứng dụng ..." },
},
```

```html [members/<you>.html]
<project-card member="<you>" key="projects.myapp" href="https://github.com/<you>/myapp"></project-card>
```

## 4. Add a photo

WebP, 400 × 400 px, at most 200 KB:

```bash
cwebp -q 80 -resize 400 400 photo.jpg -o assets/img/members/<you>.webp
```

Until the file exists, the page shows your initials.

::: danger Personal data
Publish only your name, photo, education, skills, projects and public profile links. Never your phone number, address, student ID or date of birth. Git history keeps deleted files.
:::

## Next steps

- [Translate the site](./translate.md)
