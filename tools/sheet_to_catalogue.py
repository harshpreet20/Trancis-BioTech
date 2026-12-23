#!/usr/bin/env python3
"""Build site/assets/js/catalogue.js from the TRANCIS BIOTECH product sheet.

Usage:
    python3 tools/sheet_to_catalogue.py <sheet.csv> [--trim data/products-sheet.csv]

<sheet.csv> is the Google Sheet exported as CSV (File > Download > CSV).
Layout: a header row, then section rows (INJECTABLE, T A B L E T S,
CAPSULES, ...) each followed by product rows: S. N., PRODUCT NAME,
COMPOSITION, PACK SIZE, M.R.P and further columns.

Only the first five columns are read. The marketplace columns are internal
and never reach the site. --trim writes a copy with those five columns only,
which is the copy the repository keeps.

Every product needs a reviewed entry in PRODUCTS: display name, dosage form,
therapy area and the composition as published. The entry also stores a
fingerprint of the sheet's composition cell. If the sheet cell changes, or a
new row appears, the build stops until someone reviews the entry. Pack size
and MRP are taken from the sheet as they are, with formatting only.

QUERIES lists open questions about numbers in the sheet. They are printed on
every build and never applied: the sheet stays the source of truth.
"""
import csv
import html
import hashlib
import json
import re
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'site' / 'assets' / 'js' / 'catalogue.js'

# Sheet section label (spaces and commas removed) -> (group key, default form)
SECTIONS = {
    'INJECTABLE': ('injection', 'Injection'),
    'TABLETS': ('tablet', 'Tablet'),
    'CAPSULES': ('capsule', 'Capsule'),
    'TOOTHPASTEDRYSYRUP&POWDERS': ('topical', 'Topical'),
    'LIQUIDS': ('liquid', 'Syrup'),
}

AREAS = [
    'Gastro care', 'Pain relief', 'Anti-infectives', 'Respiratory',
    'Nutrition', 'Liver & herbal', 'Skin & dental', "Women's health",
]

# key: sheet PRODUCT NAME, spaces removed, upper case
# value: (fingerprint of sheet composition, display name, form or None for
#         the section default, therapy area, composition as published)
PRODUCTS = {
    'PANCIS40MG': ('20c73bbf', 'Pancis 40 Injection', None, 'Gastro care', 'Pantoprazole 40 mg'),
    'ZESTY': ('5b843cac', 'Zesty', None, 'Nutrition', 'Methylcobalamin 1500 mcg'),
    'TRANS-D': ('e2f40905', 'Trans-D', None, 'Nutrition', 'Cholecalciferol 600,000 IU'),
    'CISCO-SP': ('6e796d11', 'Cisco-SP', None, 'Pain relief', 'Aceclofenac 100 mg + Paracetamol 325 mg + Serratiopeptidase 15 mg'),
    'CISCAL': ('886a7950', 'Ciscal', None, 'Nutrition', 'Calcium carbonate 1250 mg (elemental calcium 500 mg) + Vitamin D3 IP 250 IU + Magnesium 100 mg + Zinc 4 mg'),
    'KITO-DT': ('64cc39af', 'Kito-DT', 'Dispersible tablet', 'Pain relief', 'Ketorolac tromethamine 10 mg'),
    'CITRICOLDADV': ('b2c3328f', 'Citri Cold Adv', None, 'Respiratory', 'Paracetamol 500 mg + Phenylephrine 5 mg + Diphenhydramine 25 mg + Caffeine 30 mg'),
    'MEFCISTAB': ('9ea40727', 'Mefcis', None, 'Pain relief', 'Drotaverine 80 mg + Mefenamic acid 250 mg'),
    'MOTE-LC': ('8fe88e76', 'Mote-LC', None, 'Respiratory', 'Montelukast 10 mg + Levocetirizine 5 mg'),
    'CISCLAV-625LB': ('a0b1a7ad', 'Cisclav 625 LB', None, 'Anti-infectives', 'Amoxycillin 500 mg + Clavulanate 125 mg + Lactic acid bacillus 60 million spores'),
    'CVC-200LB': ('3c98a290', 'CVC-200 LB', None, 'Anti-infectives', 'Cefixime 200 mg + Lactic acid bacillus 60 million spores'),
    'CVC-OLB': ('1fb8f1b1', 'CVC-O LB', None, 'Anti-infectives', 'Cefixime 200 mg + Ofloxacin 200 mg'),
    'GULIWER': ('cf5caa36', 'Guliwer', None, 'Liver & herbal', 'Carica papaya leaf extract + Tinospora cordifolia'),
    'PANCIS40': ('30453324', 'Pancis 40', None, 'Gastro care', 'Pantoprazole 40 mg'),
    'ZIN': ('bc18ddc6', 'Zin', None, 'Respiratory', 'Levocetirizine 5 mg'),
    'OFCISOZ': ('8dbb78a9', 'Ofcis OZ', None, 'Anti-infectives', 'Ofloxacin 200 mg + Ornidazole 500 mg'),
    'FEROCISXT': ('32e4c1ea', 'Ferocis XT', None, 'Nutrition', 'Ferrous ascorbate 100 mg + Cyanocobalamin 15 mcg + Folic acid 1.5 mg + Zinc 22.5 mg'),
    'BANGZ': ('4e0493b7', 'Bang Z', None, 'Nutrition', 'Methylcobalamin 1500 mcg + Alpha lipoic acid 100 mg + Vitamin B1 10 mg + Vitamin B6 3 mg + Folic acid 1.5 mg + Zinc 4 mg'),
    'CISCLOX-LB': ('e81398d8', 'Cisclox-LB', None, 'Anti-infectives', 'Amoxycillin 250 mg + Cloxacillin 250 mg + Lactic acid bacillus 60 million spores'),
    'HEYDAYTAB': ('e670d265', 'Heyday', 'Tablet', 'Nutrition', 'Lycopene 5000 mcg + Ginseng 45 mg + Hyaluronic acid 5 mg + Biotin 25 mcg + Boswellia 250 mg + Lutein 250 mcg + Multivitamins and multiminerals'),
    'HEYDAYFORTETAB': ('f7a1841b', 'Heyday Forte', 'Tablet', 'Nutrition', 'Coenzyme Q10 100 mg + L-arginine 50 mg + L-carnitine 250 mg + Lycopene 5000 mcg + Grape seed extract + EPA + DHA + Multivitamins and multiminerals'),
    'GUT2+': ('0c830649', 'Gut 2+', None, 'Gastro care', 'Fructooligosaccharide 200 mg + L-glutamine 100 mg + Fungal amylase 50 mg + Bifidobacterium bifidum 150 million spores + Bifidobacterium longum 150 million spores + Lactobacillus acidophilus 300 million spores + Streptococcus thermophilus 150 million spores + Vitamin C 10 mg + Zinc 4 mg + Cranberry (Vaccinium oxycoccos) dried fruit powder 5 mg'),
    'HEYDAYGOLD': ('52cf5399', 'Heyday Gold', 'Tablet', 'Nutrition', 'Coenzyme Q10 50 mg + L-arginine 50 mg + L-carnitine 250 mg + Lycopene 5000 mcg + Grape seed extract + EPA + DHA + Multivitamins and multiminerals'),
    'PANCISDSR': ('8c261b0e', 'Pancis DSR', None, 'Gastro care', 'Pantoprazole 40 mg + Domperidone 30 mg'),
    'RECEDDSR': ('a518bc9a', 'Reced DSR', None, 'Gastro care', 'Rabeprazole 20 mg + Domperidone 30 mg'),
    'DARDENDTUBE': ('afcbda48', 'Dardend', 'Gel', 'Pain relief', 'Diclofenac diethylamine + Menthol + Methyl salicylate + Linseed oil'),
    'DERMICISTF': ('d8ff0597', 'Dermicis TF', 'Cream', 'Skin & dental', 'Ofloxacin + Tinidazole + Terbinafine + Clobetasol + Dexpanthenol'),
    'QUCISCREAM': ('e786e102', 'Qucis', 'Cream', 'Skin & dental', 'Ketoconazole 2% + Iodochlorhydroxyquinoline 1% + Tolnaftate 1% + Neomycin 0.1% + Clobetasol 0.5% + Dexpanthenol'),
    'EMPOWERENGDRINK': ('194b32cd', 'Empower Energy Drink', 'Oral powder', 'Nutrition', 'Sucrose 69%, glucose 21%, sodium citrate, sodium chloride, potassium chloride, magnesium sulphate, calcium lactate and zinc. Per 15 g serving: energy 54 kcal, carbohydrate 13.5 g, sodium 142.5 mg, potassium 75 mg, magnesium 9 mg, calcium 7.5 mg, chloride 165 mg, zinc 10 mg'),
    'HEYDYNE': ('0b22796e', 'Heydyne', 'Toothpaste', 'Skin & dental', 'Potassium nitrate 5% + Sodium monofluorophosphate 0.7% + Triclosan'),
    'PROREDPOWDER': ('46afd51a', 'Prored', 'Oral powder', 'Nutrition', 'Protein 25 g per 100 g + L-lysine 25 mg + Vitamin A 5000 IU + Vitamin B1 5 mg + Vitamin B2 5 mg + Vitamin B6 3 mg + Vitamin B12 5 mcg + Vitamin C 30 mg + Vitamin E 5 mg + Calcium D-pantothenate 3 mg + Folic acid 1.5 mg + DHA 80 mg + Niacinamide 25 mg + Calcium 600 mg + Phosphorus 425 mg + Selenium 60 mcg + Vitamin K 45 mcg + Iron 10 mg + Magnesium 10 mg + Zinc 7 mg + Copper 2 mg + Manganese 1 mg + Iodine 0.1 mg + Chromium 75 mcg'),
    'IULIVZYME': ('280d632e', 'Iulivzyme', None, 'Liver & herbal', 'Ayurvedic liver tonic'),
    'TRANSZYME': ('d2ca1b36', 'Transzyme', None, 'Gastro care', 'Fungal diastase (1:1200) 50 mg + Pepsin (1:3000) 10 mg per 5 ml'),
    'COFCISSYP': ('d22870fc', 'Cofcis', None, 'Respiratory', 'Dextromethorphan 10 mg + Chlorpheniramine 2 mg + Phenylpropanolamine 5 mg'),
    'VECOF': ('d22870fc', 'Vecof', None, 'Respiratory', 'Dextromethorphan 10 mg + Chlorpheniramine 2 mg + Phenylephrine 5 mg'),
    'HEYDAY(SUGARFREE))': ('39764188', 'Heyday Sugar Free', None, 'Nutrition', 'Iodine 50 mcg + Cyanocobalamin 250 mcg + Pyridoxine 1.5 mg + Nicotinamide 25 mg + Folic acid 3 mg + Magnesium 0.8 mg + Copper 100 mcg + Selenium 10 mcg + Molybdenum 8 mcg + Vitamin C 50 mg + Vitamin E 25 mg + Vitamin D 200 IU + Vitamin A 500 IU + Thiamine 2 mg'),
    'HEYDAYJUNIOR': ('201684ff', 'Heyday Junior', None, 'Nutrition', 'Sodium 1.7 mg + Vitamin B3 11 mg + L-lysine 75 mg + Zinc 5 mg + Vitamin E 2.5 mg + Vitamin B5 1.25 mg + Vitamin B2 0.75 mg + Vitamin B1 0.7 mg + Vitamin B6 0.5 mg + Vitamin A 375 mcg + Vitamin B12 0.5 mcg + Vitamin D3 2.5 mcg + Iron 0.44 mg + Copper 100 mcg + Iodine 50 mcg + Selenium 20 mcg + Omega-3 50 mg + Magnesium 2 mg'),
    'LIVGOLDSYP': ('c50deb03', 'Liv Gold', None, 'Liver & herbal', 'Silymarin extract + L-aspartate + Vitamins'),
    'PAMCISKID': ('b16c6fb2', 'Pamcis Kid', 'Suspension', 'Pain relief', 'Mefenamic acid 100 mg + Paracetamol 250 mg'),
    'GARGALIN100ML': ('197bc0c9', 'Gargalin', 'Gargle', 'Anti-infectives', 'Povidone-iodine 2% w/v'),
    'CYCLOAID': ('596f1005', 'Cycloaid', None, "Women's health", 'Saraca indica 400 mg + Symplocos 150 mg + Abroma augusta 150 mg + Mesua ferrea 150 mg + Santalum album 200 mg + Withania 100 mg + Woodfordia floribunda 200 mg'),
    'EXCOFLS': ('5ca5d658', 'Excof LS', None, 'Respiratory', 'Ambroxol 30 mg + Levosalbutamol 1 mg + Guaiphenesin 50 mg'),
    'EXCOF': ('0a159d07', 'Excof', None, 'Respiratory', 'Ambroxol 15 mg + Terbutaline 1.25 mg + Guaiphenesin 50 mg + Menthol 2.5 mg'),
}

# Pack sizes the owner confirmed as wrong in the sheet: key -> (sheet value, correct value).
# Applied only while the sheet still holds the old value, so a sheet fix wins.
PACK_FIXES = {
    'HEYDAYGOLD': ('1x11', '1 x 10'),  # confirmed by the owner, 2026-12-23
}

# Sources for corrections made in PRODUCTS (sheet cell left as it is):
#   ZESTY      1500 mcg: confirmed by the owner (matches the 2023 flyer), 2026-12-23
#   BANGZ      alpha lipoic acid 100 mg: confirmed by the owner, 2026-12-23
#   CISCLOX-LB "NA" in the sheet is a stray note; product still sold (owner, 2026-12-23).
#              Composition from the 2023 flyer: cloxacillin, not dicloxacillin (owner, 2026-12-23)
#   VECOF      phenylephrine 5 mg, from the 2023 flyer (owner chose flyer values, 2026-12-23)
#   HEYDAYTAB  composition from the 2023 flyer (owner chose flyer values, 2026-12-23)
#   FLYER-ALL  Owner chose the 2023 flyer over the sheet for every product on it
#              (2026-12-23), except Bang Z, where the owner confirmed 100 mg alpha
#              lipoic acid (flyer: 10 mg) and the sheet's zinc 4 mg is kept.
#              Spelling corrected; units and amounts as printed. Readings to confirm:
#              Heyday Sugar Free = flyer "Heyday syrup 250 ml"; Gut 2+ "150ms" read as
#              million spores; Prored "K" read as vitamin K, "Co" as copper, "Ma" as
#              manganese; "EPE" read as EPA; Heyday Gold is a 10-tablet bottle.
#   EMPOWERENGDRINK  composition and per-serving values from the pack label (photo, 2026-12-23)

QUERIES = {
    'QUCISCREAM': 'Clobetasol 0.5%: the usual topical strength is 0.05%. Not on the 2023 flyer; needs the pack.',
    'EMPOWERENGDRINK': 'Sheet pack size 105 g; the label says "Mix 100 gm in 750 ml". Confirm the pack weight.',
}


def key(name):
    return re.sub(r'\s+', '', name).upper()


def fingerprint(text):
    return hashlib.sha1(' '.join(text.split()).encode()).hexdigest()[:8]


def clean_pack(text):
    t = ' '.join(text.split()).upper()
    t = re.sub(r'^(\d+)\s*X\s*(\d+)$', r'\1 x \2', t)
    t = re.sub(r'^(\d+)\s*(GM|G)$', r'\1 g', t)
    t = re.sub(r'^(\d+)\s*ML$', r'\1 ml', t)
    return t.replace('1 UNIT', '1 unit')


# Products shown on the homepage shelf, in order: one per main therapy area.
# The cards are written into site/index.html between the featured markers, as
# static HTML, so search engines see them without running the finder script.
FEATURED = ['CISCLAV-625LB', 'PANCISDSR', 'DARDENDTUBE', 'EXCOFLS', 'HEYDAYTAB', 'LIVGOLDSYP']
INDEX = ROOT / 'site' / 'index.html'
MARK_START, MARK_END = '<!-- featured:start (generated by tools/sheet_to_catalogue.py) -->', '<!-- featured:end -->'
# Card accent per therapy area, in AREAS order (muted versions of the flyer's colour bars).
BANDS = ['#1d4d45', '#e0782f', '#2f6f8f', '#5b8c6e', '#d9a03a', '#6b7f2a', '#8a5a83', '#b5536b']
ARROW = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg>'


def nbsp_units(text):
    # Keep each amount on one line with its unit, as the finder does.
    return re.sub(r'(\d) (?=(?:mg|mcg|g|IU|ml|million)\b)', '\\1&nbsp;', text)


def rupees(v):
    return '₹' + (f'{v:,.2f}' if v % 1 else f'{v:,.0f}')


def featured_html(by_key, total):
    e = html.escape
    pad = ' ' * 10
    items = []
    for i, k in enumerate(FEATURED):
        p = by_key[k]
        band = BANDS[AREAS.index(p['area'])]
        items.append(f'''{pad}<li class="shelf__item" data-reveal data-delay="{i % 4}">
{pad}  <a class="pack bezel" href="#products" data-open-product="{p['id']}" style="--band:{band}">
{pad}    <div class="bezel__core">
{pad}      <p class="pack__meta"><span>{e(p['area'])}</span><span>{e(p['form'])}</span></p>
{pad}      <h3 class="pack__name">{e(p['name'])}</h3>
{pad}      <p class="pack__comp">{nbsp_units(e(p['comp']))}</p>
{pad}      <dl class="pack__foot">
{pad}        <div><dt>Pack</dt><dd>{e(p['pack'])}</dd></div>
{pad}        <div><dt>MRP</dt><dd>{rupees(p['mrp'])}</dd></div>
{pad}      </dl>
{pad}      <span class="pack__cta">Composition and details<span class="btn__icon">{ARROW}</span></span>
{pad}    </div>
{pad}  </a>
{pad}</li>''')
    items.append(f'''{pad}<li class="shelf__item" data-reveal data-delay="{len(FEATURED) % 4}">
{pad}  <a class="pack pack--all bezel bezel--dark" href="#products">
{pad}    <div class="bezel__core">
{pad}      <p class="eyebrow">Product finder</p>
{pad}      <h3 class="pack__name">All {total} products</h3>
{pad}      <p class="pack__comp">Search by brand or molecule, filter by therapy area and dosage form.</p>
{pad}      <span class="btn__icon btn__icon--lg">{ARROW}</span>
{pad}    </div>
{pad}  </a>
{pad}</li>''')
    return '\n'.join(items)


def write_featured(by_key, total):
    page = INDEX.read_text(encoding='utf-8')
    a, b = page.find(MARK_START), page.find(MARK_END)
    if a < 0 or b < a:
        raise SystemExit(f'featured markers not found in {INDEX}')
    lines_before = page[:a + len(MARK_START)]
    INDEX.write_text(lines_before + '\n' + featured_html(by_key, total) + '\n' + ' ' * 10 + page[b:], encoding='utf-8')


def fixed_pack(k, raw):
    fix = PACK_FIXES.get(k)
    if fix and re.sub(r'\s+', '', raw).upper() == re.sub(r'\s+', '', fix[0]).upper():
        return fix[1]
    return clean_pack(raw)


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    src = Path(argv[1])
    trim = Path(argv[argv.index('--trim') + 1]) if '--trim' in argv else None

    rows = list(csv.reader(src.open(encoding='utf-8')))
    products, kept, section, problems, by_key = [], [rows[0][:5]], None, [], {}
    for row in rows[1:]:
        row = [c.strip() for c in (row + [''] * 5)[:5]]
        sn, name, comp, pack, mrp = row
        label = re.sub(r'[\s,]', '', sn).upper()
        if label in SECTIONS:
            section = SECTIONS[label]
            kept.append(row)
            continue
        if not sn.isdigit() or not name:
            continue  # notes and blank rows below the table
        kept.append(row)
        k = key(name)
        entry = PRODUCTS.get(k)
        if not entry:
            problems.append(f'new product "{name}" (key {k}, fingerprint {fingerprint(comp)}): add a reviewed entry')
            continue
        fp, display, form, area, published = entry
        if fp != fingerprint(comp):
            problems.append(f'"{name}" composition changed in the sheet (now {fingerprint(comp)}): review "{comp}"')
            continue
        assert area in AREAS, area
        # The sheet lists Heyday and Heyday Forte tablets under CAPSULES: the
        # dosage form decides the filter group, not the sheet section.
        group = 'tablet' if form and 'tablet' in form.lower() else section[0]
        products.append({
            'id': int(sn), 'name': display, 'group': group, 'form': form or section[1],
            'comp': published, 'pack': fixed_pack(k, pack), 'mrp': round(float(mrp), 2), 'area': area,
        })
        by_key[k] = products[-1]

    gone = set(PRODUCTS) - {key(r[1]) for r in rows[1:] if len(r) > 1 and r[0].strip().isdigit()}
    problems += [f'"{k}" is no longer in the sheet: remove its entry' for k in sorted(gone)]
    if problems:
        print('\n'.join(problems), file=sys.stderr)
        return 1

    if trim:
        with trim.open('w', newline='', encoding='utf-8') as f:
            csv.writer(f).writerows(kept)

    mrps = [p['mrp'] for p in products]
    stats = {
        'count': len(products),
        'groups': {g: sum(p['group'] == g for p in products) for g, _ in SECTIONS.values()},
        'byArea': {a: sum(p['area'] == a for p in products) for a in AREAS},
        'mrpMin': min(mrps), 'mrpMax': max(mrps), 'mrpMedian': statistics.median(mrps),
        'under200': sum(m < 200 for m in mrps),
    }
    OUT.write_text(
        '/* Generated by tools/sheet_to_catalogue.py from the TRANCIS BIOTECH product sheet.\n'
        '   Do not edit by hand: change the sheet or the script, then rebuild. */\n'
        f'window.TRANCIS_CATALOGUE = {json.dumps(products, ensure_ascii=False, indent=1)};\n',
        encoding='utf-8')

    missing = [k for k in FEATURED if k not in by_key]
    if missing:
        print(f'featured products not in the sheet: {missing}', file=sys.stderr)
        return 1
    write_featured(by_key, len(products))

    print(json.dumps(stats, indent=1))
    print(f'Wrote {OUT.relative_to(ROOT)} ({len(products)} products) and the featured shelf in {INDEX.relative_to(ROOT)}')
    for k, q in QUERIES.items():
        print(f'QUERY {k}: {q}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
