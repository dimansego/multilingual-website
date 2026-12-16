---
order: 6
---

# Deploy

Every push to `main` checks the keys and publishes the site to GitHub Pages.

## 1. Set up the repository (once)

1. Create a **public** repository under one member's account and add the others as collaborators.
2. Push to `main`.
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.

## 2. What CI does

`.github/workflows/deploy.yml` runs:

1. `node scripts/check-keys.js`: fails on a missing, extra or empty key, or a changed `{{placeholder}}`
2. copies `index.html members css js assets` into the artifact
3. deploys to `https://<user>.github.io/<repo>/`

A failed check blocks the deploy. Pull requests are checked but never deployed.

CI never translates: run `npm run translate` on your computer and commit the result.

## Next steps

- [Troubleshooting](../troubleshooting.md)
