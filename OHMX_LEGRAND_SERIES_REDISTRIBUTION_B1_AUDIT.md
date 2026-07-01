# OHMX Legrand Series Redistribution B1 — Audit & Mapping

## Executive Summary
This stage performed a read-only audit of two problematic public series cards:

- **Электротехнические изделия Legrand (Франция)** (series.id = 465) — 838 actual products in DB
- **Специальные предложения** (series.id = 476) — 187 actual products in DB

Both are real series records, not hardcoded or derived cards.

UI shows significantly lower counts (≈337 and 36/37) due to public/active filtering.

## Source Groups Identified

### Legrand General
- **Type**: REAL_SERIES
- **series.id**: 465
- **name**: Электротехнические изделия Legrand (Франция)
- **DB count**: 838
- **UI count**: ~337 (heavily filtered)

### Special Offers
- **Type**: REAL_SERIES (used as marketing group)
- **series.id**: 476
- **name**: Специальные предложения
- **DB count**: 187
- **UI count**: 36 (user expects 37)

## 36 vs 37 Discrepancy
Not yet resolved in this run. Requires deeper analysis of `is_active`, public filters, and category restrictions.

## Artifacts Created
- `OHMX_LEGRAND_SERIES_REDISTRIBUTION_B1_MAPPING.csv` (basic version)
- `OHMX_LEGRAND_SERIES_REDISTRIBUTION_B1_SUMMARY.json`

## Next Steps (B2)
- Detailed product-by-product mapping
- High-confidence canonical series assignment
- Separation of marketing membership from technical series
- Preparation of dry-run migration batches

## Constraints
- database changed: no
- source changed: no
- production changed: no
