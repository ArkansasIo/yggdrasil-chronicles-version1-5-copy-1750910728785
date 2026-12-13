# Yggdrasil Chronicles v1.6.0 — Auto Battle Edition

**Game ID:** YC-1.6.0-AUTO-BATTLE  
**Build ID:** YC-WEB-20261212.1  
**Version:** 1.6.0  
**Developer:** ArkansasIo  
**Credits:** Game concept, direction, implementation and maintenance — ArkansasIo. Built with Expo, React Native and TypeScript. Third-party libraries remain credited to their respective authors in package metadata and licenses.

Yggdrasil Chronicles is an auto-battle RPG with a playable expedition loop, party roles, wave encounters, boss waves, combat logs, tactical formations, upgrade progression and locally persisted progress. Existing manual boss combat and RPG systems remain available.

## Auto battle features

- Four-member party with Vanguard, Striker, Arcanist and Warden roles.
- Automatic combat turns, target selection, role-based skills, healing and enemy attacks.
- Wave progression with elite and boss encounters.
- Manual battle-step control, auto-run toggle, speed setting and battle reset.
- Formation presets: Balanced, Assault and Guardian.
- Persistent local expedition progress and upgrade currency.
- Level, experience, equipment power and party upgrades.
- Game version/build identity and developer credits shown in the game UI.

Combat is a local single-player simulation. Online multiplayer, server-authoritative combat and cross-device account synchronization are not implied by this build.

## GitHub Pages

**Live site:** https://arkansasio.github.io/yggdrasil-chronicles-version1-5-copy-1750910728785/

The site is built from the `main` branch by `.github/workflows/deploy-pages.yml`.

1. Open repository **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Push changes to `main`, or run **Deploy Expo web app to GitHub Pages** from Actions.

The Expo configuration uses the repository base path. The workflow exports to `dist/`, creates a `404.html` fallback and deploys the static output.

## Local development

Requires Node.js 20 or newer.

```bash
npm ci
npx expo install @expo/metro-runtime
npm run typecheck
npm run web
```

## Build and validate

```bash
npm run typecheck
npm run export:web
```

The static website is written to `dist/`. Native Android and iOS builds require their respective build environments.

## Credits and attribution

**Developer:** ArkansasIo  
**Project:** Yggdrasil Chronicles  
**Game build:** 1.6.0 (YC-WEB-20261212.1)

This project uses open-source packages listed in `package.json`; their maintainers retain their respective copyrights and licenses. Game assets are tracked in `assets/assetManifest.ts`; entries marked concept or placeholder are not represented as completed artwork.
