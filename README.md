<div align="center">
  <img src="assets/readme-cover.svg" alt="Leon — creative developer portfolio" width="100%" />

  <p>
    <a href="https://xyzleonn.github.io/">Live portfolio</a>
    · <a href="https://xyzleonn.github.io/photography/">Photography</a>
    · <a href="https://xyzleonn.github.io/vibecoding/">Vibecoding</a>
    · <a href="https://xyzleonn.github.io/gfx/">GFX</a>
  </p>

  <p><strong>A small home for thoughtful interfaces, visual experiments, and useful digital things.</strong></p>
</div>

---

## About

Leon is a Cologne-based creative developer exploring the space between design and code. This portfolio brings together selected projects, photography, creative coding, and graphic experiments.

## Explore

| Area | What’s inside |
| --- | --- |
| **Selected work** | [KinoVault](https://xyzleonn.github.io/work/kinovault/) and [Interface Lab](https://xyzleonn.github.io/work/interface-lab/) |
| **Photography** | A collection of moments, textures, and details |
| **Vibecoding** | Small experiments and useful products built through curiosity |
| **GFX** | Digital objects, typography, and visual studies |

## Built with

This is a lightweight static site built with **HTML, CSS, and vanilla JavaScript**. It has no build step or runtime dependencies and is published with GitHub Pages. Manrope and DM Mono are self-hosted (latin subsets, OFL) from `assets/fonts/`, so the site loads nothing from third-party origins.

## Run locally

From the repository root, start a small local server:

```bash
python3 -m http.server 4173
```

Check internal links, local assets, image attributes, social metadata, cache
versions, header parity, self-hosted fonts, and the sitemap with:

```bash
node scripts/check-site.js
```

Then open [http://localhost:4173](http://localhost:4173).

## Project structure

```text
.
├── index.html
├── 404.html             # Served for any missing URL (root-absolute paths)
├── robots.txt
├── sitemap.xml
├── styles.css
├── portfolio-pages.css
├── script.js
├── site.webmanifest
├── photography/
├── vibecoding/
├── gfx/
├── work/
│   ├── kinovault/       # Case study: product, five surfaces
│   └── interface-lab/   # Case study: themes, tokens, components
└── assets/
    ├── photography/       # Original photographs
    ├── gfx/               # Original visual assets
    ├── optimized-jpeg/    # JPEG fallbacks for photography and case studies
    ├── optimized/         # PNG fallbacks for GFX artwork
    ├── optimized-webp/    # WebP at display widths (-480/-800, larger where a shot renders wide)
    ├── work/              # 1200×420 social cards for the case studies
    ├── fonts/             # Self-hosted Manrope (variable) + DM Mono 400, latin
    ├── asterisk.svg       # Wordmark symbol (prevents emoji rendering)
    ├── leon-mark.svg      # Browser tab icon (same symbol, bolder strokes)
    ├── favicon-32.png     # Raster tab icon for browsers without SVG support
    ├── apple-touch-icon.png # Home screen icon for iOS
    ├── icon-192.png       # Manifest icon, drawn from leon-mark.svg
    ├── icon-512.png       # Manifest icon
    ├── icon-maskable-512.png # Manifest adaptive icon, padded for circular masks
    └── readme-cover.svg   # Repository cover artwork
```

All three icon links carry a `?v=` cache key. Bump it on every page when the icon artwork changes, so browsers drop the old favicon.

`site.webmanifest` (linked from every page) carries the name, theme colour and the 192/512 icons plus a padded 512 maskable icon, so "Add to Home Screen" on Android and iOS picks up the mark instead of a screenshot and Android's circular mask does not clip the X tips. There is deliberately no service worker: the site is a handful of static files and a service worker would only add cache invalidation. The home page also ships `ProfilePage`/`Person` JSON-LD.

`styles.css` ends with a `@media print` block: white paper, dark ink, no sticky header, reveals forced visible and dark panels flattened, so a case study prints as a document rather than a screenshot of a dark app.

## Contact

Find Leon on [GitHub](https://github.com/xyzleonn) or say hello on Discord: **sovair**.
