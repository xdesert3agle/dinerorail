---
paths:
  - "vite.config.ts"
  - "index.html"
  - ".github/**"
  - ".nvmrc"
  - "tsconfig*.json"
  - "src/engine/urls.ts"
---

# Build and deploy

- Every push to `main` runs the tests and the build, on the Node version in `.nvmrc`, and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
- `base: './'` makes the build work from any subfolder. Keep it.
- **Content Security Policy:** the build adds it as a `<meta>` (GitHub Pages allows no headers). Scripts only from the app plus the inline ones in `index.html` by hash; requests and images only to `EXTERNAL_ORIGINS` (`urls.ts`). A new external host goes there, or the build blocks it. It is build-only, so the dev server does not show the problem.
- `vite.config.ts` imports `urls.ts`, so that chain (`urls.ts` → `types.ts`) uses `.ts` extensions, which Vite's config loader needs (`allowImportingTsExtensions`).
- **`index.html`** has one inline script, before the first paint: it applies the saved skin and mode (from `hsr-jades:v1`), so the page does not flash Queen Aha and the system mode first. A new skin goes into its list.
