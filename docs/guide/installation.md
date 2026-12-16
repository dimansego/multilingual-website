---
order: 1
---

# Installation

This page gets the site running on `localhost`.

## Prerequisites

- Node.js 18 or newer
- Git, and write access to the repository

## 1. Clone

```bash
git clone https://github.com/<user>/<repo>.git
cd <repo>
```

There are no dependencies to install.

## 2. Serve over HTTP

ES modules do not load from `file://`, so use a local server:

::: code-group

```bash [npm]
npm run serve        # http://localhost:8080
```

```bash [python]
python -m http.server 8080
```

:::

`npm run serve` does not reload the page: press F5 after each change.

## 3. Check the console

On `localhost`, keys missing in the active language are logged to the browser console. Add `?debug` to the URL to get the same log on the live site.

## Next steps

- [Quick start](./quick-start.md)
