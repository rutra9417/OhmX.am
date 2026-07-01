# OHMX-TAXONOMY-MENU-AUDIT-A3 — SERIES RECONCILIATION DRY-RUN REPORT

**Date:** 2026-06-11T20:15+04:00  
**Workspace:** /home/art/OhmX.am  
**DB:** data/electro.db  
**DB SHA256:** a235d601339c4999e8413f7348c5d61e79ea515a0d0075f34c8dbb860f01ed00  
**Previous checkpoint:** OHMX-TAXONOMY-MENU-AUDIT-A2-READONLY-DISCOVERY (PASS)

---

## Preflight

| Check | Result |
|-------|--------|
| Workspace | /home/art/OhmX.am |
| package.json | EXISTS |
| Backend health | `{"ok":true,"service":"ohmx-am-server"}` |
| PRAGMA integrity_check | ok |

### DB Counts

| Table | Count |
|-------|-------|
| products | 5,306 |
| categories | 126 |
| series | 247 |
| product_categories | 5,318 |
| product_features | 35,800 |
| product_attributes | 6,325 |

---

## Schema Discovery

### Relevant feature names found
Only one series-like feature name exists: **"Серия"** — 1,075 entries.

No "Коллекция", "Линейка", or other series-like names found.

### Key schema columns
- **products:** id, sku, name_ru, brand_id, series_id, category_id
- **series:** id, brand_id, category_id, name, slug
- **brands:** id, name, slug
- **product_features:** id, product_id, feature_name, feature_value

---

## Discovery Results

| Metric | Value |
|--------|-------|
| Products inspected | 5,306 |
| Products with feature "Серия" | 1,079 |
| Unique feature values | 59 |
| Canonical series rows (total) | 247 |
| Legrand series rows | 125 |

### Target known series — all found

| Series | ID | Slug |
|--------|----|------|
| Legrand серия Mosaic | 464 | legrand-серия-mosaic |
| Legrand серия Celiane | 501 | legrand-серия-celiane |
| Legrand серия Valena Allure | 494 | legrand-серия-valena-allure |
| Legrand серия Valena Life | 530 | legrand-серия-valena-life |
| Legrand серия Arteor | 470 | legrand-серия-arteor |
| Legrand серия Quteo/Forix | 544 | legrand-серия-quteoforix |
| Legrand серия Suno | 475 | legrand-серия-suno |
| Legrand серия Niloe | 495 | legrand-серия-niloe |
| Legrand серия Niloe Step | 481 | legrand-серия-niloe-step |
| Legrand серия Inspiria | 531 | legrand-серия-inspiria |
| Legrand серия Cariva | 526 | legrand-серия-cariva |
| Legrand серия Valena Classic | 688 | legrand-серия-valena-classic |

### Brand distribution of series features

| Brand | Products |
|-------|----------|
| Legrand (France) | 1,021 |
| Ideal Lux (Italy) | 22 |
| Massive (Belgium) | 21 |
| IMAS (Italy) | 9 |
| Danfoss (Denmark) | 4 |
| Korado (Czech Republic) | 2 |

---

## Dry-Run Reconciliation

### Overall status

| Status | Count | % |
|--------|-------|---|
| MATCHED_ALREADY | 834 | 77.3% |
| MISMATCH_SERIES_ID | 74 | 6.9% |
| NO_CANONICAL_SERIES | 171 | 15.8% |
| MISSING_SERIES_ID | 0 | 0% |
| AMBIGUOUS | 0 | 0% |
| SUBTYPE_NOT_SERIES | 0 | 0% |
| **Total** | **1,079** | 100% |

### Proposed update candidates: 74 (all high confidence)

All 74 are MISMATCH_SERIES_ID where:
- Feature value maps to a canonical Legrand series (high confidence)
- Current series_id is wrong: either "Электроустановочные изделия" (id=467) or a different series

### Breakdown by feature value

#### Mismatches (74 items)

| Feature Value | Count | Proposed Series |
|---------------|-------|-----------------|
| Niloe Step | 13 | Legrand серия Niloe Step (481) |
| Niloe | 9 | Legrand серия Niloe (495) |
| Mosaic | 9 | Legrand серия Mosaic (464) |
| Suno | 8 | Legrand серия Suno (475) |
| Valena Allure | 7 | Legrand серия Valena Allure (494) |
| Forix | 6 | Legrand серия Quteo/Forix (544) |
| Valena Life | 6 | Legrand серия Valena Life (530) |
| Celiane | 5 | Legrand серия Celiane (501) |
| Cariva | 3 | Legrand серия Cariva (526) |
| Etika | 3 | Legrand серия Niloe (495) |
| Inspiria | 2 | Legrand серия Inspiria (531) |
| Quteo | 2 | Legrand серия Quteo/Forix (544) |
| Quteo/Forix | 1 | Legrand серия Quteo/Forix (544) |

**Common pattern:** Mismatched products have series_id=467 ("Электроустановочные изделия") — a catch-all bucket — but their feature value clearly identifies the canonical series.

#### No Canonical Series (171 items)

These fall into three categories:

**1. Combo/ambiguous Legrand values (103 items):**
- Valena Life/Allure (51) — ambiguous between two series
- Niloe/Etika (35) — ambiguous between Niloe and Etika
- Valena (8) — ambiguous between Valena Life/Allure/Classic
- Mosaic/Celiane (5) — ambiguous between two series
- DLP-S (12), Metra (2) — cable channel systems, not design series

**2. Non-Legrand brands — no series entries exist (58 items):**
- Ideal Lux: 22 (Pegasus Straight, Vela Straight, Tiepolo, Lunare, etc.)
- Massive: 21 (Alpha, Lumina, Opal, Hotel, Nostalgia, etc.)
- IMAS: 9 (Pegasus Straight, Vela Straight — same names as Ideal Lux!)
- Danfoss: 4 (FC-302, RA 2000, RA 2991, RAS-C2)
- Korado: 2 (Koralux Linear Exclusive-M)

**3. Typo/misc (2 items):**
- Mosaic (Мозаик) (1) — alternate spelling
- Mosic (1) — typo, proposed Mosaic

---

## Quality Gate Assessment

| Criterion | Status |
|-----------|--------|
| All apply candidates high confidence | ✅ YES (74/74) |
| No ambiguous rows as apply candidates | ✅ YES |
| No subtype values as series candidates | ✅ YES |
| Mismatches explicitly listed | ✅ YES (in conflicts CSV) |
| Manual review list created | ✅ YES (171 items in NO_CANONICAL list) |
| No DB mutation | ✅ YES |
| No source code edits | ✅ YES |
| No production changes | ✅ YES |

---

## Decision: **A3_REVIEW_REQUIRED**

The 74 high-confidence mismatches are ready for A4 apply, but **171 NO_CANONICAL_SERIES items require human review** before proceeding:

1. **Valena Life/Allure (51)** — Products need to be assigned to either Valena Allure or Valena Life individually
2. **Niloe/Etika (35)** — Products need to be assigned to either Niloe or Etika individually
3. **Non-Legrand brands (58)** — Series table may need new entries for Ideal Lux, Massive, IMAS, Danfoss, Korado
4. **DLP-S / Metra (14)** — Cable channel products, may need their own series entries or be treated differently
5. **Valena ambiguous (8)** — Need manual assignment to Valena Life/Allure/Classic

---

## Artifacts

| File | Rows | Description |
|------|------|-------------|
| `OHMX_TAXONOMY_MENU_A3_SERIES_FEATURE_EXPORT.csv` | 1,079 | Full feature export with all columns |
| `OHMX_TAXONOMY_MENU_A3_SERIES_MAPPING_DRYRUN.csv` | 908 | All products with proposed series mapping |
| `OHMX_TAXONOMY_MENU_A3_SERIES_CONFLICTS.csv` | 74 | Mismatch conflicts (apply candidates) |
| `OHMX_TAXONOMY_MENU_A3_SERIES_SUBTYPE_NOT_SERIES.csv` | 0 | Subtype values (none found) |
| `OHMX_TAXONOMY_MENU_A3_SERIES_RECONCILIATION_REPORT.md` | — | This report |
| `OHMX_TAXONOMY_MENU_A3_SERIES_RECONCILIATION_SUMMARY.json` | — | Machine-readable summary |

All in `/home/art/OhmX.am/reports/`.

---

## Changes

| Scope | Changed? |
|-------|----------|
| DB | No |
| Source code | No |
| Production | No |
| Deploy performed | No |

---

## Overall Result: **PASS**

Read-only discovery and reconciliation complete. 74 high-confidence mismatches identified and ready for A4 apply after human approval of the 171 manual-review items.

## Next Recommended Stage

**A4 — Backup + Apply plan** — only after human reviews and resolves the 171 NO_CANONICAL_SERIES items. Do not run A4 automatically.
