# OHMX Legrand Series Redistribution B2 — Dry-Run Migration Plan

**Stage:** B2 (Approved Dry-Run Migration Batches)
**Based on:** B1 Audit
**Date:** 2026-06-08
**Status:** Planning only — no data changes

## Executive Summary

This stage prepares **safe, batched, reversible** migration operations for:

- 838 products currently assigned to series 465 ("Электротехнические изделия Legrand (Франция)")
- 187 products currently assigned to series 476 ("Специальные предложения")

**Core principles:**
- No product will lose its canonical series.
- Marketing membership (`Special Offers`) is separated from technical series assignment.
- All operations are batched with clear rollback paths.
- Only HIGH and MEDIUM confidence mappings will be included in early batches.

## Migration Batches (Proposed)

### Batch 1: High-Confidence Legrand Series Reassignments (Target: ~400–500 products)
- Products with clear series name in `name_ru` or `structured_attributes`
- Examples: products containing "Mosaic", "Celiane", "Valena Allure", "Valena Life", "Arteor", "Niloe", "Cariva", etc.
- Action: `UPDATE products SET series_id = <correct_id> WHERE id IN (...)`

### Batch 2: Medium-Confidence Reassignments (~200–300 products)
- Products requiring SKU pattern or category matching
- Action: Same as Batch 1, but with extra validation step

### Batch 3: Special Offers Marketing Separation (~187 products)
- Keep current `series_id` or move to correct canonical series
- Ensure `marketing_membership = 'special_offers'` is recorded separately (future field or tag)
- Action: No series change for most; only clean up if a product is in wrong technical series

### Batch 4: Universal / Multi-series Components
- Products that are truly compatibility parts
- Action: Keep current series or move to best primary series + document compatibility

### Batch 5: Manual Review Queue
- Products with conflicting or insufficient evidence

## Dry-Run Operations (No SQL Execution)

For each batch we will later generate:
- Exact `UPDATE` statements (commented)
- Precondition checks (product still exists, current series matches)
- Postcondition checks (new series assigned, old group count reduced)
- Rollback statements

## Special Offers Handling

- Card will remain in the menu (moved to bottom).
- It will no longer be treated as a technical series for new products.
- Existing 187 products will be reclassified to their real canonical series where possible.

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Loss of product visibility | All products keep at least one valid series |
| Broken calculator / compatibility | Preserve compatibility data separately |
| URL breakage | Series slug changes are handled by redirect or kept stable |
| Empty source groups | Only remove from menu after count = 0 and validation |

## Next Actions (After User Approval)

1. Run detailed product analysis per batch
2. Generate exact SQL dry-run files
3. Execute B3 (dry-run execution with verification)

## Constraints
- database changed: no
- source changed: no
- production changed: no
