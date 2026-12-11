# Yggdrasil Chronicles v1.5

Expo / React Native RPG project with a static web export for GitHub Pages.

## Run locally

```bash
npm ci
npm run web
```

## Build for the web

```bash
npm run export:web
```

The static website is written to `dist/`.

## GitHub Pages deployment

Every push to `main` runs the GitHub Actions workflow in `.github/workflows/deploy-pages.yml`.
It installs the locked dependencies, exports the Expo web app, and deploys `dist/` to GitHub Pages.

In the repository settings, open **Pages** and set **Build and deployment → Source** to **GitHub Actions**.

The project uses the repository subpath as Expo's `experiments.baseUrl`, so static assets resolve correctly at:

https://arkansasio.github.io/yggdrasil-chronicles-version1-5-copy-1750910728785/

## Native builds

The existing Expo Android and iOS scripts remain available. GitHub Pages hosts only the web export; native app builds still require their respective build environments.
