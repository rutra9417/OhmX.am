# OHMX Legrand B1R1 Display Membership Reconciliation

## Executive Decision
**B1_INCOMPLETE** — Raw series membership (838 / 187) does not equal UI membership (337 / 36). Proper UI filter pipeline must be established before any canonical mapping.

## Current Database State
- Legrand General (series 465): 838 products (all active)
- Special Offers (series 476): 187 products (all active)

## UI Count Pipeline (Partial)
- Both cards appear in the "Серии" block on `/catalog/rozetki-i-vyklyuchateli`.
- Simple filters (`is_active`, `public`) do not explain the reduction.
- The filtering likely happens through:
  - Root category restriction (`rozetki-i-vyklyuchateli`)
  - Frontend eligibility rules in `catalogExperience.ts` / `CategoryPage.tsx`
  - Possible brand or product-type filtering

## Legrand General: 838 → 337
**Not fully reconciled.** 501 products are excluded by UI logic that is not yet identified.

## Special Offers: 187 → 36/37
**Not fully reconciled.** 150+ products are excluded. The "missing 37th product" was not located.

## Group Overlaps
Not yet calculated (requires exact `G_UI` and `S_UI` sets).

## Correct Mapping Scope (Current Understanding)
The future canonical mapping scope should be based on **UI-visible products only**, not raw series membership.

## Invalid Assumptions from Previous B1/B2
- Treating all 838 + 187 products as migration scope was incorrect.
- No HIGH-confidence mappings exist yet.
- B2 batch numbers were based on flawed raw counts.

## Next Recommended Action
Complete UI filter reverse-engineering before starting per-product canonical mapping. Mapping should be done in small family-based batches (max 40-60 products per stage).

## Constraints
- database changed: no
- source changed: no
