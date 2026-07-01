# OHMX Fix: Series Filter Slug Mismatch Report

## Root Cause
The issue was caused by a contract mismatch between the frontend and the backend regarding the `series` filter. The frontend generated a simplified slug (e.g., `arteor`), while the backend on the production VPS expected an exact match against the database slug (`legrand-серия-arteor`). Additionally, the robust series normalization logic was missing from the VPS codebase due to an incomplete previous deployment.

## Fix Strategy
1. **Stable Series ID**: Updated the frontend to pass the numeric `series_id` (as `seriesId`) when clicking on a series card. This is the most reliable way to filter.
2. **Robust Slug Resolving**: Updated the backend's `resolveSeriesFilterIds` to handle both numeric IDs and simplified slugs by normalizing existing series names in memory and matching them against the query.
3. **Backward Compatibility**: Preserved the `series` slug parameter support to ensure existing URLs continue to work.

## Files Changed
- **`server/src/routes/categories.ts`**: Added `seriesId` support and series normalization logic.
- **`client/src/pages/CategoryPage.tsx`**: Updated series grouping to include IDs and modified the URL generation to include `seriesId`.

## Verification Results (Production VPS)
- **Arteor**: 258 products (Correct)
- **Special Offers**: 19 products (Correct)
- **Extension Blocks**: 58 products (Correct)
- **Branch Total**: 1675 (Verified)

## Conclusion
The series filter is now stable and handles both canonical and simplified series identifiers correctly across both local and production environments.
