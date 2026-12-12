# Yggdrasil Chronicles — Art & Asset Library

This folder is the canonical home for original game artwork. The visual language is dark mythic fantasy: weathered stone, bronze-gold ornament, ember light, deep burgundy cloth, cold mist, ancient forests and monumental architecture. All characters, symbols, monsters, maps and interface compositions must remain original.

## Generated concept art

The current concept images establish direction but are not yet committed as production files in this repository:
- **The Shattered Crown — Dragonfall Citadel:** panoramic key art; warrior, golden world tree, gothic citadel and molten dragon.
- **Yggdrasil Chronicles — Systems Showcase:** promotional collage showing the four combat/story modes and broad RPG/MMORPG feature families.

Before adding them to this repository, export/copy the approved originals into the paths declared in `assetManifest.ts`, optimize to WebP, and update each record's status to `ready`. The manifest is metadata; it does not pretend a missing binary exists.

## Directory layout

```
assets/
  images/
    key-art/
    regions/
    dungeons/
    raids/
    bosses/
    enemies/
    classes/
    icons/
      weapons/
      armor/
      items/
      skills/
      status/
    ui/
    maps/
    vfx/
  assetManifest.ts
```

## Production specifications

| Asset family | Recommended size | Format / alpha | Notes |
|---|---:|---|---|
| Title and loading art | 2048×1152 | WebP, opaque | 16:9; keep focal subject inside central 70% for mobile crops |
| Region backgrounds | 1920×1080 | WebP, opaque | 16:9; reserve quiet space behind labels |
| Dungeon/raid scenes | 1600×900 or 1920×1080 | WebP, opaque | Distinct silhouettes and lighting per encounter |
| Boss portraits | 1024×1024 | WebP/PNG, transparent | Full silhouette, no text or UI |
| Class portraits | 768×1024 | WebP/PNG, transparent | Consistent camera, lighting and framing |
| Inventory icons | 256×256 | WebP/PNG, transparent | One centered object, readable at 64 px |
| Skill/status icons | 128×128 | PNG/WebP, transparent | Strong silhouette and distinct palette |
| UI frames | 9-slice friendly | PNG/WebP, transparent | Avoid baked-in text; preserve stretchable edges |
| Map markers | 128×128 | PNG, transparent | Simple silhouette and consistent outline |
| VFX sheets | 512–1024 px cells | PNG, transparent | Equal-size frames; atlas metadata required |

## Naming and provenance

Use lowercase kebab-case: `boss-rootheart-drake.webp`, `icon-ashen-greatblade.webp`, `skill-cinderfall-cleave.webp`. Keep stable IDs in `assetManifest.ts`; never use display names as runtime identifiers. Record source, creator/tool, generation date, license/usage terms, edits, and approval in a companion `assets/ASSET_PROVENANCE.md` before shipping. Do not add scraped game art, logos, screenshots, or extracted assets from other titles.

## Expo integration

Import committed assets statically from screens/components (Metro requires statically discoverable `require()` paths). Keep asset IDs in the manifest and map them to static imports in a typed `assets/index.ts` module once files exist. Use `ImageBackground` for scene art and `Image` with `resizeMode="contain"` for transparent icons. Provide a neutral fallback for every optional asset. Do not use remote image URLs as a substitute for bundled production assets.

## Acceptance checklist

- [ ] Original art; no copied protected characters, maps, logos or UI.
- [ ] Correct aspect ratio and mobile-safe focal point.
- [ ] Transparent assets have clean alpha edges.
- [ ] Icons remain legible at 64 px and 32 px.
- [ ] Optimized file size and no unnecessary duplicate variants.
- [ ] Manifest path matches the committed file exactly.
- [ ] Provenance and usage rights recorded.
- [ ] Tested on iOS, Android and web.
