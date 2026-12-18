# Trancis BioTech: web experience and storyboard film

A corporate pharma homepage that follows the information architecture of sunpharma.com: About, Products, Innovation, Quality, Responsibility, Investors, Media, Careers, a worldwide market picker, and adverse-event reporting. It is rebuilt as a scroll-driven storyboard with Trancis branding. A Remotion film tells the same story in the same chapter order.

```
site/      Static website (HTML, CSS and vanilla JS, no build step)
film/      Remotion project: "TrancisStoryboard", 1920x1080, 30 fps, 27.3 s
hairline/  Source and standalone page of the Blister figure (hairline-create skill)
```

## Run the site

```bash
cd site && python3 -m http.server 4173
```

Open http://localhost:4173. You can deploy the folder to any static host as it is.

## Deploy on Vercel

The Vercel project `trancis-biotech` (HotBot Studios team) is connected to this repo. Every push to the production branch deploys automatically.

All settings live in the root `vercel.json`, not the dashboard, so the repo alone describes the deploy:

- `outputDirectory: "site"` with a no-op build. Only `site/` is served. `film/`, `hairline/` and the README are never public. Leave the dashboard Root Directory empty: if you set it to `site`, Vercel stops reading this root config.
- Clean URLs.
- Security headers: nosniff, referrer policy, frame options, permissions policy and HSTS.
- Cache rules. Assets are not fingerprinted, so browsers cache CSS and JS for 5 minutes and images for 1 day. The Vercel CDN holds them for a year, and every deploy purges it.
- `X-Robots-Tag: noindex` on every `*.vercel.app` host. The site has placeholder data and AI imagery, so it must not be indexed there. A custom domain does not match the rule, so it becomes indexable once attached, and the canonical already points to `www.trancisbiotech.com`.

## Run the film

```bash
cd film && npm install
```

```bash
npm run studio
```

```bash
npm run render
```

The scenes follow the Remotion Studio interactivity rules. Every animated element is a named `Interactive.*` element (or `Img`). Its styles are inline, and its `interpolate()` calls are inline and use hardcoded ranges. Only `scale`, `translate` and `rotate` are used, never `transform`. So you can select, drag and re-keyframe titles, cards, bars and images in the Studio. The helix and globe are procedural, so they are plain components that you position through their `Interactive.Div` wrapper.

## Storyboard (shared by site and film)

| # | Chapter | Site treatment | Film scene |
|---|---------|----------------|------------|
| 00 | Prologue | Preloader, masked headline, live DNA helix canvas (reacts to the pointer), hairline crosshair with a coordinate readout, parallax photo card, therapy-area marquee | Helix and headline reveal |
| 01 | Who we are | Statement lights up word by word as you scroll; vision and values cards | Line-by-line statement and photo |
| 02 | Scale | Bento grid with count-up stats and an R&D meter | Count-up stat cards |
| 03 | Portfolio | Section pins while 8 therapy-area cards scroll sideways | Card track pan |
| 03.1 | Product finder | Live search with match highlighting, therapy-area segmented control (arrow keys), market toggles, sticky spec sheet, empty state, "/" to focus | (site only) |
| 04 | Science | Pipeline bars by phase; platform list | Bars grow, image push-in |
| 05 | Quality | Sticky split: Source, Make, Test, Deliver steps activate in turn; Blister hairline figure as a live dose tracker | Steps cascade over the plant |
| 06 | Footprint | Rotating dotted globe with supply arcs; hovering a region turns the globe to it | Globe with arcs drawing out |
| 07 | Responsibility | Community photo, net-zero ring, EHS, report download | (outro) |
| 08 | Connect | Investors, media, careers ticker, adverse-event reporting | Brand mark and wordmark |

A storyboard rail (desktop) and a floating chapter chip (all sizes) show which scene the reader is in.

## Hairline figure: Blister

`hairline/blister.js` is a bespoke figure made with the `hairline-create` skill from [lucasmarkes/hairline](https://github.com/lucasmarkes/hairline) (MIT). It shows a foil blister card of ten capsule tablets with doses 01 and 02 already taken. The domes near the pointer press in, falling off with distance, and the dose under the pointer takes the bright edge and its day dot. The read-out shows `dose 07`, or `rest`. The slider is the press reach.

- `hairline/hairline-blister.html` is the skill's self-contained page, with the intensity slider, theme switch and play button.
- On the site, `site/assets/js/hairline/` holds the kernel and the figure, both copied unchanged, plus `host.js`. The host mounts the figure with the bench's contract and plays its tour once the card is on screen. A real pointer takes over the moment it arrives.
- Colours come from `--hairline-*` custom properties on `.hl-card` in `main.css`, so the kernel and the figure stay untouched.
- To change the figure, edit `hairline/blister.js`, re-run the skill's `look.mjs`, then copy the file over `site/assets/js/hairline/blister.js`.

## Engineering notes

- **Performance:** one passive scroll listener feeds one rAF loop. Each scroll-driven module runs only while an IntersectionObserver reports its section on screen. Reveals, counters and step states use IntersectionObserver alone. Canvases pause when off screen or when the tab is hidden. Animations use only `transform`, `opacity` and `filter`. Bars and rings use `scale` and `stroke-dashoffset`, never width.
- **Accessibility:** skip link, `prefers-reduced-motion` support (no preloader, no pinning, static reveals), keyboard-reachable region list, Escape closes the menu, focus-visible styles.
- **Graceful degradation:** content is fully visible without JS (`no-js` class). Below 768px, pinning turns into native horizontal scroll with snap.
- **Responsive:** tested at 320 to 1920px wide, in portrait and landscape.
  - Layout bands: phone below 768px, tablet up to 1100px, laptop, wide desktop, plus separate rules for very small phones and short landscape screens.
  - No section may widen the layout viewport. `html { overflow-x: clip }` is a safety net behind that, not the fix.
  - Portfolio pinning needs at least 620px of height. Below that, the cards scroll sideways natively.
  - The sticky Quality column drops its step counter on screens shorter than 820px, so it always fits.
  - On touch screens, buttons and links are at least 44px tall, and hover-only motion is limited to devices with a real hover.
- **SEO:** a single H1, ordered H2 and H3 headings, meta description, canonical, Open Graph, and Organization JSON-LD with a pharmacovigilance contact point. Images have dimensions and lazy loading, and the hero image is preloaded.

## Before launch

1. **Sample catalogue.** The product finder runs on a 16-item sample array (`CATALOGUE` in `site/assets/js/main.js`). Replace it with the real catalogue, ideally fetched from your PIM or CMS, so registrations stay in sync per market.
2. **Placeholder figures.** Every number marked `data-placeholder` in `site/index.html` is illustrative, and so are the stats in `film/src/scenes/Scale.tsx`: markets, molecules, sites, R&D %, scientists, pipeline counts, site counts, the net-zero year and the renewables share. Replace them with audited figures. Publishing unverified numbers on a listed pharma site is a disclosure risk.
3. **Domain.** Canonical, OG and JSON-LD URLs assume `www.trancisbiotech.com`.
4. **Links.** Nav and footer links point to section anchors. Wire them to real pages (product finder, investor pages, careers portal, adverse-event form).
5. **Imagery.** The photos in `site/assets/img` are AI-generated stand-ins. Replace them with commissioned photography of your own sites and people before launch.
6. **Fonts.** The site loads Plus Jakarta Sans, Instrument Serif and JetBrains Mono from Google Fonts. Self-host them if your privacy policy or CSP requires it.
