# Components

The eight Web Components in `js/components/`, with their attributes and keys.

All render into light DOM, so global CSS and `:lang()` fonts apply. `<member>` is the `member` attribute.

| Tag | Attributes | Keys |
| --- | --- | --- |
| `<site-header>` | none | `common.nav.*` |
| `<profile-hero>` | `member`, `photo`, `variant` | `<member>.hero.name`, `.role`, `.photoAlt` |
| `<cv-section>` | `member`, `key` | `<member>.<key>.title` |
| `<cv-timeline>` | `member`, `key`, `count` | `<member>.<key>.items.<n>.years`, `.org`, `.role` |
| `<skill-tags>` | `items`, `icons` | none |
| `<project-card>` | `member`, `key`, `href`, `tags` | `<member>.<key>.title`, `.desc`, `common.viewOnGithub` |
| `<contact-links>` | `github`, `linkedin` | `common.contact.*` |
| `<site-footer>` | none | `common.footer.*` |

## Attributes

| Attribute | On | Default | Description |
| --- | --- | --- | --- |
| `variant` | `profile-hero` | `default` | `default`, `band` (accent strip) or `card` (centred, for a sidebar) |
| `photo` | `profile-hero` | none | Path to the photo; initials are shown if missing or broken |
| `count` | `cv-timeline` | `1` | Number of items, numbered from `0` |
| `items` | `skill-tags` | none | Comma-separated Simple Icons slugs or plain labels; not translated |
| `icons` | `skill-tags` | off | `"true"` shows an icon from `assets/icons/<slug>.svg` |
| `href` | `project-card` | none | Link target; no link is shown without it |
| `tags` | `project-card` | none | Comma-separated tech names, shown as chips; not translated |
| `github`, `linkedin` | `contact-links` | none | Profile URLs; a button per attribute given |

`<cv-section>` keeps whatever you put inside it.

## Plain elements

| Attribute | Example | Effect |
| --- | --- | --- |
| `data-i18n` | `data-i18n="index.hero.title"` | Sets the element's text |
| `data-i18n-attr` | `data-i18n-attr="alt:k1;title:k2"` | Sets one or more attributes |
| `data-i18n-options` | `data-i18n-options='{"year":2026}'` | Values for `{{year}}` placeholders |
