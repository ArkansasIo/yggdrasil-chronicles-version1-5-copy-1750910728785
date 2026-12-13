# Yggdrasil Chronicles v1.5

Yggdrasil Chronicles is an Expo / React Native RPG application with a static web build for GitHub Pages.

## GitHub Pages

**Live site:** https://arkansasio.github.io/yggdrasil-chronicles-version1-5-copy-1750910728785/

The site is built from the `main` branch by `.github/workflows/deploy-pages.yml`.

1. Open the repository's **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Push changes to `main`, or run **Deploy Expo web app to GitHub Pages** from the Actions tab using **Run workflow**.

The Expo configuration uses the repository base path:

`/yggdrasil-chronicles-version1-5-copy-1750910728785`

The workflow exports the web app into `dist/`, creates a `404.html` fallback for client-side navigation, adds `.nojekyll`, and deploys the static output. Do not publish the repository root or the `screens/` source directory directly.

## Local development

Requires Node.js 20 or newer.

```bash
npm ci
npx expo install @expo/metro-runtime
npm run web
```

## Build and validate

```bash
npm ci
npx expo install @expo/metro-runtime
npm run typecheck
npm run export:web
```

The static website is written to `dist/`. Test it locally with a static HTTP server before publishing.

## Native builds

The existing Android and iOS scripts remain available. GitHub Pages hosts only the web export; native builds require their respective build environments.
