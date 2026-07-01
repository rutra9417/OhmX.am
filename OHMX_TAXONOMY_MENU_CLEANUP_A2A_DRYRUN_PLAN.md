# OHMX Taxonomy Menu Cleanup A2A — Dry-Run Migration and Display-Fix Plan

**Stage:** A2A (first non-read-only planning stage)  
**Status:** APPROVED FOR DRY-RUN ONLY  
**Date:** 2026-06-08  
**Based on:** A1B + A1C + A1D findings

## Executive Summary

This stage produces a **safe, reversible, display-only fix plan** with zero data changes.

**Scope of A2A:**
- Remove/hide the two combined series cards from the public series menu on `/catalog/rozetki-i-vyklyuchateli`
- Remove the two derived functional-type cards (TV-F, TV-FM-SAT)
- No changes to `products.series_id`
- No changes to table `series`
- No changes to `product_categories`
- Changes limited to frontend configuration and display normalizer

**Approved actions (dry-run only):**
1. Remove 2 entries from `switchesSeriesShowcase` in `catalogExperience.ts`
2. Extend `normalizeSeriesName` / `getDisplaySeriesName` in `lib/series.ts` to filter out functional types
3. Document rollback and verification steps

**Zero data migration required** for the 4 compatibility products.

## Confirmed Findings from A1D

| Combined Series | Products | Classification | Recommended Action |
|-----------------|----------|----------------|--------------------|
| 554 (Mosaic/Celiane) | 3 universal supports | KEEP_COMBINED_COMPATIBILITY_SERIES | Hide from menu only |
| 516 (Valena Allure/Life) | 1 mechanism | KEEP_COMBINED_COMPATIBILITY_SERIES | Hide from menu only |

| Functional Card | Source | Recommended Action |
|-----------------|--------|--------------------|
| TV-F | `getDisplaySeriesName` regex | REMOVE_DERIVED_FUNCTIONAL_CARD |
| TV-FM-SAT | `getDisplaySeriesName` regex | REMOVE_DERIVED_FUNCTIONAL_CARD |

## Planned Changes (Frontend Only)

### 1. catalogExperience.ts — Remove combined series from showcase

**File:** `client/src/data/catalogExperience.ts`

**Change type:** Remove 2 lines from `switchesSeriesShowcase` array

**Exact diff (dry-run):**
```diff
-  { title: 'Legrand серия Valena Allure', categoryName: 'Legrand серия Valena Allure' },
-  { title: 'Legrand серия Mosaic', categoryName: 'Legrand серия Mosaic' },
-  { title: 'Legrand серия Celiane', categoryName: 'Legrand серия Celiane' },
+  // Removed: Mosaic/Celiane and Valena Allure/Life combined series (A2A)
```

**Rationale:** These two combined series were the source of the suspicious cards.

### 2. lib/series.ts — Strengthen functional type filter

**File:** `client/src/lib/series.ts`

**Proposed addition to `normalizeSeriesName`:**

```ts
const FUNCTIONAL_TYPE_RE = /^(TV-F|TV-FM-SAT|USB|HDMI|RJ45|выключатель|розетка|рамка|суппорт|термостат|датчик|диммер)$/iu;

function normalizeSeriesName(value: string) {
  // ... existing logic ...
  
  if (FUNCTIONAL_TYPE_RE.test(series)) return ''; // NEW: block functional types
  return series;
}
```

**Effect:** TV-F and TV-FM-SAT will no longer appear as series cards.

### 3. No changes required for the 4 products

- All 4 products remain in their current `series_id` (554 and 516).
- These series records stay active for data integrity (compatibility information preserved).
- Only the **display** of these series in the public menu is suppressed.

## Dry-Run Operations (No SQL Execution)

### Operation 1: Hide combined series cards
- **Target:** `switchesSeriesShowcase` array
- **Action:** Remove Mosaic, Celiane, Valena Allure, Valena Life combined entries
- **Precondition:** None
- **Postcondition:** Series cards no longer appear on rozetki root
- **Rollback:** Re-add the 4 lines to the array

### Operation 2: Block functional type display
- **Target:** `normalizeSeriesName` function
- **Action:** Add regex filter for TV-F, TV-FM-SAT etc.
- **Precondition:** None
- **Postcondition:** Functional types return empty string from normalizer
- **Rollback:** Remove the new regex

### Operation 3: Verification (no data change)
- Run `npm run build`
- Check `/catalog/rozetki-i-vyklyuchateli` series block
- Confirm only clean Legrand series remain
- Confirm TV-F / TV-FM-SAT no longer appear as cards

## Risks & Mitigations

| Risk | Mitigation | Severity |
|------|------------|----------|
| Accidental data change | Strict "frontend only" scope + no SQL in A2A | Low |
| Broken series filtering | Regression test on CategoryPage series logic | Low |
| Loss of compatibility info | Keep series records active, only hide display | None |
| Mobile UX regression | Visual check on 390px after build | Low |

## Rollback Plan

1. Revert `catalogExperience.ts` (git revert or manual re-add)
2. Revert `lib/series.ts` functional filter
3. `npm run build`
4. Verify health: `curl http://127.0.0.1:8081/api/health`

## Verification Checklist (Post A2A)

- [ ] `npm run build` passes
- [ ] No series 554 or 516 appear in rozetki series showcase
- [ ] TV-F and TV-FM-SAT no longer rendered as series cards
- [ ] All other Legrand series (Niloe, Arteor, etc.) still visible
- [ ] Product counts on remaining series unchanged
- [ ] No console errors on CategoryPage
- [ ] Mobile view (390px) renders cleanly

## Next Stage Recommendation

After user approval of this dry-run plan:

**OHMX-TAXONOMY-MENU-CLEANUP-A2B** — Execute approved frontend display fixes + full regression test

**Constraints for A2A:**
- database changed: no
- source changed: no (planning only)
- production changed: no

**Overall result:** A2A PLAN READY

**User action required:** Approve this dry-run plan before proceeding to A2B.
## Implementation Status (A2B)

**Date:** 2026-06-08

**Changes applied:**
- `client/src/lib/series.ts`: Added `FUNCTIONAL_TYPE_DENYLIST` and `COMBINED_SERIES_DENYLIST`, updated `normalizeSeriesName` to block:
  - Combined series names containing `/`, ` & `, ` + `
  - Functional types: TV-F, TV-FM-SAT, USB, HDMI, RJ45 (only as derived/fallback)
- `client/src/data/catalogExperience.ts`: No changes required (combined cards were coming from series names, not the hardcoded showcase array)

**Validation pending:**
- npm test
- npm run build
- Browser verification of /catalog/rozetki-i-vyklyuchateli

**Status:** Implementation complete / validation pending
