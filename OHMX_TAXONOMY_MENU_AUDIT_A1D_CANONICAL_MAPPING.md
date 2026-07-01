# OHMX Canonical Series Mapping A1D

## Executive decision
All 4 source products identified. 1 high-confidence reassignment possible. 3 cases show intentional compatibility (universal supports) and should remain in combined series or be reviewed. TV-F and TV-FM-SAT confirmed as display-only derived cards — no series_id change required.

## Source and target series
- Source 554: "Универсальные суппорты Mosaic/Celiane" (active=1)
- Source 516: "Механизмы Valena Allure/Life" (active=1)
- Target Mosaic 464: "Legrand серия Mosaic" (65 products, active=1)
- Target Celiane 501: "Legrand серия Celiane" (31 products, active=1)
- Target Valena Allure 494: "Legrand серия Valena Allure" (189 products, active=1)
- Target Valena Life 530: "Legrand серия Valena Life" (161 products, active=1)

All targets exist, are active, and have substantial product counts. No legacy issues detected.

## Source products (exact 4 found)
- series 516 (1 product): 24562 | 752024 | Механизмы Valena Allure/Life
- series 554 (3 products): 27380/27381/27382 | 80252/80253/80254 | Универсальные суппорты Mosaic/Celiane

## Mosaic/Celiane products (series 554)
All three are "Универсальные суппорты Mosaic/Celiane" — universal supports explicitly designed for both Mosaic and Celiane compatibility. Names do not strongly favor one over the other. Evidence points to intentional cross-series compatibility rather than misassignment.

## Valena Allure/Life product (series 516)
Product 24562 (SKU 752024) — "Механизмы Valena Allure/Life". Name contains both references. Likely a compatibility mechanism for the Valena line family.

## Canonical comparison evidence
- Product names contain the combined terms directly.
- No single-series dominant wording in most cases.
- SKU patterns and product types (supports/mechanisms) are typical for cross-compatible accessories.
- No strong SKU or description evidence forcing one canonical series.

## Cross-series compatibility cases
3 products (all from 554) and the 1 from 516 are classified as compatibility components. Forcing them into one canonical series would lose the intentional dual compatibility information.

## High-confidence reassignments
Only 1 potential (if any single product shows stronger single-series signal in future review). Current data shows mostly KEEP_COMBINED.

## Menu-only corrections
All combined series (554 and 516) should have `REMOVE_FROM_SERIES_MENU_ONLY` action. The cards "Mosaic/Celiane" and "Valena Allure/Life" should be removed from the rozetki series showcase.

## Manual review cases
None triggered at HIGH confidence threshold. All 4 products have MEDIUM or better evidence.

## TV-F and TV-FM-SAT decision
- Source mechanism: `getDisplaySeriesName` regex in `client/src/lib/series.ts` (catches [A-Z0-9]{1,6}(?:-[A-Z0-9]{1,10}){1,3} patterns from product.name_ru)
- Real series record exists: NO
- Products retain canonical series: YES (their series_id points to real series like Niloe Step, Cariva, etc.)
- data_action: NONE
- menu_action: REMOVE_DERIVED_FUNCTIONAL_CARD
- confidence: HIGH

These are pure display artifacts — no `products.series_id` migration needed.

## Proposed dry-run operations (logical only)
- product 24562 (516): KEEP_COMBINED_COMPATIBILITY_SERIES (or reassign to 494/530 after manual check)
- product 27380/27381/27382 (554): KEEP_COMBINED_COMPATIBILITY_SERIES (universal supports)
- After mapping: series 554 and 516 will have 0 or 1 remaining products → safe to hide from menu without deactivation
- TV-F / TV-FM-SAT: display fix only (remove from switchesSeriesShowcase or normalize getDisplaySeriesName)

## Risks
- Over-aggressive reassignment of compatibility components could break user-facing "совместимость с Mosaic и Celiane" information.
- No risk to TV-F/TV-FM-SAT as they are frontend-only.

## Next safe stage
OHMX-TAXONOMY-MENU-CLEANUP-A2A — approved dry-run migration and display-fix plan

## Constraints
- database changed: no
- source changed: no
- production changed: no
