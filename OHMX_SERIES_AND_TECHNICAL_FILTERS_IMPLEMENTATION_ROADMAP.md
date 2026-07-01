# OHMX Series and Technical Filters Implementation Roadmap

## Stage 1: Architecture & Registry (Current)
- [x] Audit existing series across all branches.
- [x] Define canonical naming policy.
- [x] Draft technical filter registry per category.
- [x] Audit parameter extraction possibility from text.

## Stage 2: Database Schema Upgrade (Planning)
- [ ] Implement a structured `product_attributes` table (or similar) to store normalized technical values separately from the legacy `product_features` key-value store.
- [ ] Implement a dedicated `series_normalization` mapping table to handle aliases and variant names.

## Stage 3: Unified Filter Contract
- [ ] Update backend API to support filtering by `brandId`, `seriesId`, and arbitrary technical parameters (e.g., `?rated_current_a=16&poles=3P`).
- [ ] Implement a "Filter Metadata" endpoint that returns available filter options (and their counts) based on the current category branch.

## Stage 4: Protection Devices Pilot
- [ ] Execute mass extraction of Amps, Poles, kA, and Curves for "Автоматы и защита".
- [ ] Verify extracted data against supplier datasheets.
- [ ] Enable technical filters in the UI for this branch.

## Stage 5: Enclosures & Enclosure Systems Pilot
- [ ] Extract module capacity and IP ratings for all shields and boxes.
- [ ] Standardize mounting types (surface vs flush).
- [ ] Enable technical filters in the UI.

## Stage 6: Wiring Accessories Polish
- [ ] Consolidate color variants into a single "Color" attribute.
- [ ] Link functional subgroups (frames, mechanisms) to their parent series.
- [ ] Enable advanced filtering (e.g., filter by IP rating or module count).

## Stage 7: Automation & Maintenance
- [ ] Integrate extraction logic into the product import pipeline.
- [ ] Create a dashboard for catalog managers to review low-confidence extractions.
