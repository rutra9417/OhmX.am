# OHMX Technical Filters Post-Deploy Public QA (Stage 9) Report

## Executive Summary
This report confirms that the production environment at `https://ohmx.am` has been successfully updated with the technical filters release. The public-facing API serves the corrected engineering parameters (4.5kA, 6kA, Curves B/C/D) and follows the cleaned color/material taxonomy. The frontend is operational and respects the new limit and sorting rules.

## Verification Results

### 1. Protection Equipment Branch
- **Breaking Capacity**: Confirmed values `4.5 kA` (36 items) and `6 kA` (179 items) are available and filterable.
- **Rated Current**: Incorrect `6000 A` and `4500 A` values are successfully excluded.
- **Tripping Curves**: Plausible distribution of `B`, `C`, and `D` curves confirmed.
- **Filtering Logic**: Combined query `rated_current_a=16&poles=1P&breaking_capacity_ka=6` returns the expected 8 products.

### 2. Sockets & Switches Branch
- **Total Products**: Verified at 1675.
- **Metadata**: 66 color options and 19 material options provided via the new technical filter endpoint.
- **Clean Taxonomy**: Verified that visual finishes like "белый" are present while technical leaks are absent.
- **Subcategories**: 'Монтажные коробки' correctly served in the children array.

### 3. Site-wide Regressions
- **Lighting Category**: Operational with 102 products.
- **Cable Category**: Operational with 381 products.
- **Public Reachability**: Site returns HTTP 200 OK via public interface.

## Technical Details
- **Final Production SHA**: Matches bit-for-bit extraction applied in Stage 8.
- **Service Status**: Active and Healthy.
- **Backend Port**: 8081 verified.

## Conclusion
The technical filters release is complete and verified on the public production environment. The system is stable, and the catalog data quality has been significantly improved.
