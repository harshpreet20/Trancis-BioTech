# Trancis BioTech: web experience and storyboard film

The Trancis BioTech homepage, built as a scroll-driven storyboard. All product content comes from the TRANCIS BIOTECH product sheet: 43 formulations, 8 therapy areas and 5 dosage groups, with composition, pack size and MRP for each. A Remotion film tells the first version of the story (see "Film" under Before launch).

```
site/      Static website (HTML, CSS and vanilla JS, no build step)
data/      products-sheet.csv: the product sheet, first five columns only
tools/     sheet_to_catalogue.py: builds site/assets/js/catalogue.js from the sheet
film/      Remotion project: "TrancisStoryboard", 1920x1080, 30 fps, 27.3 s
hairline/  Source and standalone page of the Blister figure (hairline-create skill)
```

## Run the site

```bash
cd site && python3 -m http.server 4173
```

Open http://localhost:4173. You can deploy the folder to any static host as it is.

## Update the product catalogue

The product finder reads `site/assets/js/catalogue.js`, which is generated from the Google Sheet. Do not edit it by hand.

1. In the sheet, choose File > Download > Comma-separated values.
2. Run the script on the download. It rewrites `catalogue.js` and the trimmed copy in `data/`:

```bash
python3 tools/sheet_to_catalogue.py ~/Downloads/TRANCIS\ BIOTECH\ -\ Sheet1.csv --trim data/products-sheet.csv
```

The script reads only S. N., product name, composition, pack size and MRP. The marketplace columns are internal and never reach the site or the repo.

Each product has a reviewed entry in `PRODUCTS` inside the script: display name, dosage form, therapy area and the composition as published (spelling corrected, numbers unchanged). The entry stores a fingerprint of the sheet's composition cell. If a composition changes, or a new product row appears, the build stops and names the row, so nothing unreviewed reaches the site. Pack size and MRP flow straight through.

The script also writes the homepage's **Featured products** shelf into `site/index.html`, between the `featured:start` and `featured:end` markers, as static HTML that search engines can read without running JavaScript. To change which products appear, edit the `FEATURED` list in the script (one key per card, in order) and rerun it. Each card opens its product in the finder.

Counts in `index.html` (43 products, the per-area and per-form counts, MRP bands, median MRP) are written into the page by hand. The script prints them on every run: if they change, update the page to match.

## Deploy on Vercel

The Vercel project `trancis-biotech` (HotBot Studios team) is connected to this repo. Every push to the production branch deploys automatically.

All settings live in the root `vercel.json`, not the dashboard, so the repo alone describes the deploy:

- `outputDirectory: "site"` with a no-op build. Only `site/` is served. `film/`, `hairline/` and the README are never public. Leave the dashboard Root Directory empty: if you set it to `site`, Vercel stops reading this root config.
- Clean URLs.
- Security headers: nosniff, referrer policy, frame options, permissions policy and HSTS.
- Cache rules. Assets are not fingerprinted, so browsers cache CSS and JS for 5 minutes and images for 1 day. The Vercel CDN holds them for a year, and every deploy purges it.
- `X-Robots-Tag: noindex` on every `*.vercel.app` host. Preview hosts must not compete with the real domain in search. A custom domain does not match the rule, so it becomes indexable once attached, and the canonical already points to `www.trancisbiotech.com`.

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

| # | Chapter | Site treatment | Data source |
|---|---------|----------------|-------------|
| 00 | Prologue | Preloader, masked headline, live DNA helix canvas (reacts to the pointer), hairline crosshair with a coordinate readout, parallax photo card, therapy-area marquee | Sheet: product and area counts |
| 01 | Who we are | Statement lights up word by word as you scroll; vision and values cards | Copy |
| 02 | The range | Bento grid with count-up stats and a meter | Sheet: 43 products, 8 areas, 5 dosage groups, 35 under ₹200, 12 nutrition |
| 03 | Therapy areas | Section pins while 8 therapy-area cards scroll sideways | Sheet: products per area, brand names |
| 03.1 | Product finder | Search by brand or molecule with highlighting, therapy-area segmented control (arrow keys), dosage-form toggles (OR), sticky spec sheet with composition, pack and MRP, "Show all", "/" to focus | `catalogue.js` |
| 04 | Formulations | Bars by dosage group; four formulation themes | Sheet: products per dosage form |
| 05 | Quality | Sticky split: Source, Make, Test, Deliver steps activate in turn; Blister hairline figure as a live dose tracker | Copy (to confirm, see below) |
| 06 | Pricing | MRP bands; dotted globe marking India | Sheet: MRP |
| 07 | Responsible use | Safe-use message, nutrition ring, side-effect reporting | Sheet: nutrition share |
| 08 | Contact | Orders and distribution, audience cards, careers card with a brand ticker | 2023 product flyer: phone numbers |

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
- **SEO:** a single H1, ordered H2 and H3 headings, meta description, canonical, Open Graph, and Organization JSON-LD with sales phone contact points and `areaServed: IN`. The product list renders client-side; Google renders it, but per-product pages (one URL per brand, server-rendered) are the next step for ranking on brand and molecule searches. Images have dimensions and lazy loading, and the hero image is preloaded. The featured shelf is static HTML, so its six brands, compositions and MRPs are indexable on the first render.

## Before launch

1. **Sheet queries.** Resolved on 2026-12-23 and applied in `tools/sheet_to_catalogue.py`; the sheet itself still holds the old values, so correct it too:
   - Zesty: methylcobalamin 1500 mcg (owner; matches the flyer).
   - Bang Z: alpha lipoic acid 100 mg (owner).
   - Cisclox-LB: still sold; "NA" in the sheet is a stray note. Composition from the 2023 flyer: amoxycillin 250 mg + cloxacillin 250 mg + lactic acid bacillus 60 million spores (owner).
   - Heyday Gold: pack 1 x 10 (owner).
   - Vecof: phenylephrine 5 mg, from the 2023 flyer (owner chose the flyer).
   - Heyday tablet: composition from the 2023 flyer (owner chose the flyer).
   - Every other product on the flyer now uses the flyer composition (owner, 2026-12-23): Cisclav 625 LB, CVC-200 LB, CVC-O LB, Mefcis, Ferocis XT, Heyday Forte, Heyday Gold (now a tablet, bottle of 10), Gut 2+, Prored, Transzyme, Heyday Junior, Heyday Sugar Free, Cycloaid, Excof LS, Excof and Gargalin. Bang Z keeps the owner-confirmed 100 mg alpha lipoic acid (flyer: 10 mg) and the sheet's zinc 4 mg.
   - Empower Energy Drink: composition and per-serving values taken from the pack label. The serving is 15 g, not 35 g; carbohydrate is 13.5 g; the label adds zinc 10 mg and has no sugar figure.

   Still open. The site shows the sheet value until these are answered, and the build prints them:
   - Qucis: clobetasol 0.5%. The usual topical strength is 0.05%. Qucis is not on the flyer, so the pack is the only source.
   - Empower Energy Drink: the sheet says 105 g; the label's "Mix 100 gm in 750 ml" suggests 100 g.

   Flyer readings to confirm against the packs (the flyer is abbreviated in places):
   - Heyday Sugar Free is mapped to the flyer's "Heyday syrup 250 ml". The flyer composition has no lycopene or coenzyme Q10 and does not say sugar-free.
   - Gut 2+: "150ms" read as 150 million spores.
   - Prored: "K 45mcg" read as vitamin K, "Co 2mg" as copper, "Ma 1mg" as manganese. Only protein is stated per 100 g.
   - Heyday Forte and Heyday Gold: "EPE" read as EPA.
   - Heyday Junior: "Fe.44mg" read as iron 0.44 mg; "B2.75mg", "B1.70mg", "B6.50mg" as 0.75, 0.7 and 0.5 mg.

   Monte Trio (montelukast 10 mg + levocetirizine 5 mg + ambroxol 75 mg SR) and Heyday Recharge (5 g sachet) are on the flyer but not in the sheet, so they have no MRP or pack size and are not on the site.

2. **Regulatory review.** The finder publishes composition and MRP for prescription medicines, with a note that they are for use under a registered medical practitioner. Have this checked against the Drugs and Magic Remedies Act and UCPMP 2024 before the domain goes live.
3. **Quality copy.** The Quality chapter states batch testing, QA release and manufacture under Schedule M GMP at licensed facilities. Confirm these with the manufacturing partner, or edit them.
4. **Phone numbers.** +91 70116 78839 and +91 93126 84466 come from the 2023 flyer. Confirm that they are current and that they may be used for side-effect reports.
5. **Imagery.** The Drive folder holds two CorelDraw files and no photos. The smaller file is the product flyer. The larger one (`TRANCIS BIOTECH FINAL 2023.cdr`, 37 MB) is over the Drive connector's 10 MB limit. The photos in `site/assets/img` are still AI-generated stand-ins, including the hero (`hero-sales.jpg`, a medical representative with a pharmacist; the packs in it are deliberately unbranded). Replace them with real pack shots (JPG or PNG, at least 1600 px wide).
6. **Domain.** Canonical, OG and JSON-LD URLs assume `www.trancisbiotech.com`.
7. **Legal pages.** Privacy and Disclaimer link to the footer. Write them before launch.
8. **Film.** `film/` still has the first draft's content (global footprint, oncology and biosimilars, placeholder stats). Re-cut it from the current site before rendering.
9. **Fonts.** The site loads Plus Jakarta Sans, Instrument Serif and JetBrains Mono from Google Fonts. Self-host them if your privacy policy or CSP requires it.
