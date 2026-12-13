# AGENTS.md — xyzleonn.github.io (Leon)

Read this file before touching anything in this repo. It is the single source
of truth for project preferences and hard-won gotchas. Global rules
(`~/.config/opencode/AGENTS.md`) still apply.

## Project facts

- Static GitHub Pages site, repo `~/xyzleonn.github.io`, branch `main`, remote `origin`.
- Pages: `index.html`, the `photography/`, `vibecoding/`, `gfx/` subpages, and the
  two case studies `work/kinovault/`, `work/interface-lab/` (+ `404.html`). All
  share `styles.css` and `script.js`; subpages and case studies additionally load
  `portfolio-pages.css`. Header markup is duplicated per page — a header change
  means editing all six files plus `404.html`.
- `styles.css` is layered: legacy base → dark glass theme (`:root` redefined
  ~line 195) → width media queries → touch blocks → page-transition block.
  **Cascade order is load-bearing.** Appended blocks at the end win over
  earlier same-specificity rules. Read the relevant layer fully before editing.
- Verify with `node scripts/check-site.js` (link/asset integrity, image
  metadata, cache-version parity, header parity, sitemap/robots). Serve
  locally with `python3 -m http.server 8765` for browser tests.
- `404.html`, `robots.txt` and `sitemap.xml` are part of the deploy. GitHub
  Pages serves `404.html` for every missing URL depth, so that file uses
  root-absolute URLs (`/styles.css`, `/photography/`); relative ones resolve
  against the missing path and break.
- **Case studies** (`work/<project>/`): same subpage shell (header, footer,
  reveals, `portfolio-pages.css`), reachable **only through the project cards on
  `index.html`** — the owner's call, so the main nav stays at five links and no
  page gets an extra `aria-current`. Content is Problem → Approach → Process →
  Screens → Constraints → Next, plus a `.case-meta` strip (role, stack, status,
  links). Copy must be traceable to the project repos; **no invented metrics,
  quotes or process claims**. Each page carries its own 1200×420 OG card in
  `assets/work/<project>-social.jpg`.
- **Case-study imagery:** screenshots come from the project repos, are
  downscaled to ≤1200 px and stored as `assets/optimized-webp/work/<name>.webp`
  (plus `-800`/`-480`; phone shots `-320`) and
  `assets/optimized-jpeg/work/<name>.jpg`. Figures use `<picture>` so the hover
  prefetch warms the smallest candidate. Layouts: `work/kinovault/` pairs the
  desktop and phone shots side by side above 900 px (`.case-shots--duo`:
  `minmax(0, 1fr) 280px`, 24 px gap), with the desktop capped at 936 px, so its
  `sizes` is `(max-width: 640px) calc(100vw - 42px), (max-width: 900px)
  calc(100vw - 112px), (max-width: 1352px) calc(100vw - 416px), 936px` and the
  phone's is `(max-width: 900px) 300px, 280px`. Below 900 the duo stacks, the
  phone cap is 300 px, and the desktop uses `100vw - 112px`. The base
  `.case-figure--phone` cap is 320 px. `.case-pair` on `work/interface-lab/` is
  `calc(50vw - 67px)` (609 px cap) and `100vw - 42px` below 640. Changing a grid
  means recomputing these.
- **The wide hero carries retina variants (480/800/1200/1800/2400).** It renders
  up to 1240 px, so 1× desktops want 1200–1240 and 2× wants ~2480. The `sizes`
  cap stays at `1200px` on purpose: a truthful `1240px` would make every 1×
  desktop pick the 1800w file (+57 kB) to cover a 3% shortfall. 150% scaling
  (Windows default) lands on 1800, 200% on 2400 (195 kB, lazily loaded).
  Screenshots are text-heavy, which is why this one breaks the ≤1200 rule —
  don't copy it to photos or art.
- Design tokens: bg `#0b0f11`, accent blue `#a7c7df`/`#b8d5ea`, fonts Manrope +
  DM Mono, standard ease-out `cubic-bezier(0.23, 1, 0.32, 1)`. Focus rings use
  `--focus-ring` (`#527a9c` base, `#b8d5ea` in the dark layer) instead of a
  literal colour, so the outline visible on screen is the one defined once.
- **Machine-readable extras:** `site.webmanifest` (linked from all seven files,
  root-absolute `/site.webmanifest`) with `icon-192.png`/`icon-512.png`
  generated from `assets/leon-mark.svg`; `ProfilePage`/`Person` JSON-LD on
  `index.html` only. `icon-maskable-512.png` is the adaptive-icon variant, drawn
  at 82% so the X tips stay inside Android's 40% safe radius — the full-size
  512 would clip them under a circular mask. No service worker on purpose — a
  SW would add cache invalidation to a site that has none. Without one Chrome
  shows no install prompt; "Add to Home Screen" still uses the manifest.
- Fonts are **self-hosted** (`assets/fonts/`, OFL): `manrope-latin.woff2` (variable
  `wght` 200–800, one 24.5 kB file for every weight) and `dm-mono-400-latin.woff2`
  (static 400, 14.8 kB). Both are the exact latin-subset files Google Fonts served
  before, so glyphs/metrics/`unicode-range` are unchanged; the `@font-face` block
  lives at the top of `styles.css` instead of a separate `fonts.css` — no extra
  request, and fonts version with `styles.css?v=`. Zero third-party requests.
  `check-site.js` fails on any `fonts.googleapis.com`/`fonts.gstatic.com` reference,
  on a font preload that `styles.css` does not declare, and on a missing
  `font-display: swap`.

## Owner preferences (non-negotiable)

1. **Touch-only by default.** Mobile layout fixes go in
   `@media (hover: none) and (pointer: coarse) and (max-width: …)` blocks.
   Desktop (`pointer: fine`) stays pixel-unchanged, even in narrow windows.
   Exception: genuinely width-driven features (the ≤640px dropdown menu).
2. **Hover lifts are wanted — with one fatal exception.** Card/button hover
   lifts (`translateY(-3px/-4px)`, arrow shift, browser-frame tilt) are part of
   the feel; keep them. The exception: **never scale/transform images inside
   the photography multi-column gallery** — Firefox/Zen fails to paint them
   (black frames on hover). Hover feedback elsewhere is lift + colour/border.
   (Press feedback `scale(.985)` on contact buttons is also fine.)
3. **Pill shapes.** Site header is a pill; the Connect button and the mobile
   menu button use the same `border-radius: 999px` at every breakpoint.
4. **Perceived load time ≈ 0.** Internal navigation must feel instant:
   speculation-rules prerender/prefetch (Chrome) + JS prefetch on
   hover/focus/touch (everywhere else), including warming the target page's
   first **three** images at their smallest variant (~230 KB total, not the
   1.5 MB the old every-srcset-entry warm-up pulled). Skip prefetch on
   `saveData` / 2G.
5. **Showcase containers build up slowly and staggered.** Cards/frames fade+
   rise in sequence: 160ms steps (cap index 4), 800ms ease-out. Images fade
   in over 600ms once decoded — never pop.
6. **Lightweight without compromise.** Images sized to display (≤1200px,
   WebP q78 / JPEG q82). Every WebP derivative also ships `-480` and `-800`
   width variants (`<source srcset="…-480.webp 480w, …-800.webp 800w, ….webp
   1200w" sizes="…">`), generated from the `assets/optimized*` files — never
   from the originals — with Pillow (`LANCZOS`, WebP q78, `method=6`, alpha
   preserved). Only the WebP `<source>` gets a `srcset`; the JPEG/PNG `<img>`
   fallback stays a single full-size file. Transparent GFX PNG fallbacks are
   paletted (`-type PaletteAlpha -colors 256`) — ~90% smaller, alpha preserved.
   Originals in `assets/photography|gfx` stay untouched; only the
   `assets/optimized*` derivatives get resized/recompressed.
   **One exception:** the full-width case-study hero (KinoVault discovery)
   ships `-1800` and `-2400` retina variants; see the imagery note below.
7. **Commit and push after every fix** (user expects live deployment, ~1 min
   via GitHub Pages). Imperative English commit messages, e.g.
   `Fix black hover frames and restore staggered card reveals`.

## Workflow for every change

1. `git status` + read the relevant CSS/HTML layers fully. Check `git log -3`.
2. Minimal targeted diff. Shared markup → all six pages (header exists six times
   plus `404.html`). Keep touch gating.
3. Bump cache versions on **all** pages: `styles.css?v=N`, `script.js?v=N`,
   `portfolio-pages.css?v=N`, icons `?v=N` (whenever that asset changed), font
   `?v=N` in **both** the `@font-face` source and the `<link rel="preload">` on
   every page (they must stay byte-identical, otherwise the browser downloads
   the font twice).
4. Run `node scripts/check-site.js` — it now also fails on cache-version
   drift, a page without `script.js`, header markup that differs from
   `index.html`, sitemap/robots mistakes, relative URLs in `404.html`, and any
   third-party font reference or undeclared font preload.
5. Browser-test locally: desktop unchanged, JS toggles/transitions work.
   Note: the in-app/desktop browser is `pointer: fine` — touch media queries
   cannot be visually tested there; verify via CSSOM/`matchMedia` evaluation
   and code inspection, and say so honestly in the reply.
6. Commit + push. Reply in German, concise, with the commit hash.

## Gotchas — errors already made, do not repeat

- **View Transitions are a trap for cross-document navigation.** Firefox and
  Safari expose `startViewTransition` (same-document) but do not animate
  cross-document navigations. Gating a JS fallback on
  `"startViewTransition" in document` silently disables the fallback there —
  shipped once, user saw no fades at all. Page fades here are a universal JS
  body fade (see end of `script.js` / `styles.css`); keep it that way.
- **Reveal-by-transition loses to later transition shorthands.** `.reveal`
  transitions were overridden by the `transition:` shorthand on
  `.project-card` / `.subpage-card` (equal specificity, later in cascade), so
  reveals popped instantly with no delay. Reveal now uses a backwards-filled
  `@keyframes reveal-in` animation, which cannot be overridden that way and
  leaves hover transforms functional afterwards.
- **Transforms on images inside CSS multi-column galleries paint black in
  Firefox/Zen.** The photography gallery uses `columns:` — never put
  transform/hover-scale on `.photo-frame img`. This is the *only* place hover
  motion is banned; removing hover lifts site-wide (done once, reverted) is
  overcorrection the owner explicitly rejected.
- **Subpages originally loaded no `script.js`** — any JS feature added only to
  the main page is silently dead on subpages. All four pages must include it.
- **`overflow-x: hidden` on ancestors breaks `position: sticky`.**
  Use `overflow-x: clip` (used for the sticky pill header).
- **`page-enter` fill-mode overrides `page-leaving`.** The click handler
  removes `.page-enter` and flushes styles (`void root.offsetWidth`) before
  adding `.page-leaving`, otherwise the exit fade never starts.
- **BFCache/prerender restores skip the build-up.** Reveals reset on
  `pageshow` (persisted) and `prerenderactivation`; keep that wiring.
- **Jump scrolls deliver no intersection change.** Dragging the scrollbar, End,
  a restored scroll position or a programmatic jump can move from before a
  section to after it, so IntersectionObserver never reports it and the section
  stays transparent above the viewport (blank gaps when scrolling back). The
  reveal setup in `script.js` therefore sweeps on load and on scroll, reveals
  anything whose bottom edge is above the viewport, and detaches the listener
  once nothing is pending. Keep the sweep when touching the reveal code.
- **`sizes` is hand-computed from the grid CSS.** The values in
  `photography/index.html` (`calc(50vw - 24.5px)` / `calc(33.33vw - 46.7px)` /
  `404px`) and `gfx/index.html` (`calc(100vw - 76px)` / `284px` /
  `calc(50vw - 101px)` / `364px`) mirror the column counts, gaps, shell width
  and the 18px art padding. Changing `.photo-gallery`, `.subpage-grid`,
  `.subpage-main` widths or the `.gfx-image-art` height means recomputing them
  — an outdated `sizes` silently serves the wrong variant.
- **`check-site.js` splits `srcset` candidates** before resolving them; a
  multi-candidate `srcset` used to look like one broken path. Keep the split
  when touching that loop.
- **Legacy icon cache.** A green legacy favicon survived in iOS Safari's cache
  long after the asset changed. Icons were regenerated from the SVG mark;
  always bump icon `?v=` when they change (see README).
- **Nav overflow at ≤640px.** Inline links with `nowrap` overflow their grid
  track into the Connect button. Below 640px the links live in the dropdown
  panel (button toggles `.is-open`, `aria-expanded`; closes on link click,
  outside click, Escape). The header becomes `display:flex` there.
- **Image fade-in must stay no-JS-safe.** Images start at `opacity: 0` only
  under `html.js`, and the inline head script adds `.js` + `.page-enter`
  before first paint, so a JS failure can never blank the page (the enter
  animation also ends at opacity 1 via its fill mode).
- **`404.html` is served for any missing URL depth.** Relative asset paths
  resolve against the missing path (so `/foo/bar/` would look for
  `/foo/bar/assets/…`). Keep every internal reference in that file
  root-absolute — `check-site.js` enforces it. It also carries
  `<meta name="robots" content="noindex">` and stays out of the sitemap.

- **The `font-weight: 400 800` range on Manrope is load-bearing.** The variable
  file carries `wght` 200–800 with a 200 default; Google used to declare five
  fixed faces (400–800), so the `font-weight: 300` on `.round-link span` (the ↓
  glyph) resolved to 400. Widening the declaration to `200 800` silently renders
  a *real* 300 there and thins the arrow. Only 400/500/600/800 are used by the
  CSS; the old 700 face was dead weight and is gone. DM Mono ships 400 only —
  its 500 face was never used.
- **Font preloads must match the `@font-face` src exactly** (path *and* `?v=`).
  A drifted href warms a different URL, and the page downloads the font twice.
  `check-site.js` rejects preloads that are not declared in `styles.css`.
- **Case-study figures carry their own fade rule** (`html.js .case-frame img` in
  `portfolio-pages.css`) because the shared fade list in `styles.css` only
  covers `.photo-frame`, `.gfx-image-art` and `.browser-viewport` images. A new
  image container needs adding to one of those lists, or it pops in. The fade
  must stay off without JS (`html.js` scope) and off under reduced motion.
- **Print needs three fixes, not just colours.** (1) `.js .reveal` sits at
  opacity 0 until it is scrolled into view, so a printed subpage would lose every
  section below the fold — the print block forces it visible. (2) A
  `loading="lazy"` image that never entered the viewport is not requested, so it
  prints as an empty frame; `script.js` promotes lazy images to eager on
  `beforeprint`. (3) Body enter animation and dark panels (`.contact-section`,
  `.kino-art`, `.browser-frame`, …) are flattened to white, otherwise the page
  is only readable when "background graphics" is *off*. The print rules live in
  `styles.css` and use `!important` because `portfolio-pages.css` loads after it.
  Verify by copying `styles.css` with `@media print` flipped to `@media screen`
  and loading that last — that is the only way to see print output in the
  desktop browser, which cannot emulate the print medium.
- **`site.webmanifest` is not versioned.** Browsers re-read it; there is no
  `?v=` and `check-site.js` only requires the link to resolve. The icons are
  drawn from the SVG geometry with Pillow (supersampled lines) — there is no
  SVG rasteriser on this machine, and `cairosvg`/`sharp` are not worth adding
  for two files.
- **The phone figure is capped, not stretched.** `.case-figure--phone` sets a
  320 px (300 px ≤900) max width so a stacked full-width grid still renders the
  phone at phone proportions; `.case-shots--duo` narrows that to its 280 px
  column above 900. Its `sizes` mirrors both values (`(max-width: 900px) 300px,
  280px`) — a `vw`-based `sizes` would make the browser download the 640w file
  for a 318 px slot and waste ~30 kB on every view.

## Current motion/behaviour inventory

- Page transitions: body fade-out 260ms (navigate at 140ms), enter 300ms;
  skipped entirely under `prefers-reduced-motion`.
- Reveal: `@keyframes reveal-in`, 800ms, delay `--reveal-delay` (160ms steps);
  sections skipped by a jump scroll are revealed by the scroll sweep.
- Images: fade-in 600ms on `img-loaded` (listeners attach before the `complete`
  check, so a fast image cannot miss its class).
- Decorative loops (chrome float, orb drift, ring morph): keep, they are
  ambient, not hover.
- Focus: `:focus-visible` only, `2px solid var(--focus-ring)`, offset 4px.
  `main` inherits the skip-link target but draws no ring of its own.
- Print: all motion off, reveals visible, lazy images promoted on `beforeprint`.
