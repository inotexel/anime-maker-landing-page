<p align="center">
  <img src="assets/brand/icon.png" alt="Anime Recap Maker" height="72">
</p>

<p align="center"><strong>Anime Recap Maker</strong></p>

<p align="center">Landing page for Anime Recap Maker, a Windows app (beta) that turns anime episodes, a voice-over and a Word script into a ready-to-edit recap.</p>

<p align="center">
  Beta v1.9.50 &middot; Windows 10/11, 64-bit &middot; 250.7 MiB
</p>

## Theme

| Token | Ink (dark) | Paper (light) |
| --- | --- | --- |
| Background | `#131110` | `#F3EEE4` |
| Surface | `#1B1816` | `#FBF8F1` |
| Raised | `#26211E` | `#FFFFFF` |
| Text | `#EFE9DF` | `#1C1917` |
| Secondary text | `#A99F94` | `#5C544B` |
| Border | `#2F2926` | `#DCD3C3` |
| Accent (Jade) | `#93B8A5` | `#2E6A57` |

- One jade accent. Use it on the primary action, the active item and one highlight per section.
- Display font: Space Grotesk. UI font: Hanken Grotesk. Machine text (stage numbers, sizes, hashes): JetBrains Mono.
- Theme follows the system setting. The header toggle switches between Ink and Paper. Tokens live in `assets/tokens.css`.
- Folded-corner buttons are the signature. Source: `assets/button.css`.

## Structure

```
index.html            Page
assets/tokens.css     Colour, space, type and motion tokens (both themes)
assets/button.css     Folded-corner button
assets/css/site.css   Page styles
assets/js/site.js     Theme toggle, stage explorer, reveals, checksum copy
assets/fonts/         Space Grotesk, Hanken Grotesk, JetBrains Mono (OFL)
assets/img/           App screenshots (dark and light), favicon
assets/brand/         App icon
```

## Run locally

ES modules need HTTP, not `file://`:

```sh
npx serve .
```

## Deploy on Vercel

Import the repo. Framework preset: **Other**. No build command, no output directory. `vercel.json` sets clean URLs and cache and security headers. Every push to `main` redeploys.

## Before launch

- Download button is disabled until the installer is hosted. When the URL exists, set it on the button and check the SHA-256 shown in the checksum drawer.
- Installer is unsigned. The page tells visitors that Windows SmartScreen may warn.

## Licences

- Fonts: Space Grotesk, Hanken Grotesk and JetBrains Mono under the SIL Open Font License (licence files in `assets/fonts/`).
- App screenshots and icon: part of Anime Recap Maker.
