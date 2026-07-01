# OHMX Series Normalization Policy

## 1. Definition of a Series
A **Series** represents a specific product line or model range defined by a manufacturer (e.g., "Legrand Valena Allure", "ABB S200"). It is a stable, technical attribute used for grouping related products that share common design or technical characteristics.

## 2. General Principles
- **Series is NOT a Category**: A series should not describe the type of product (e.g., "Sockets" is a category, "Celiane" is a series).
- **Global Uniqueness**: A series name should be consistent across all categories where that specific line is used.
- **Canonical Naming**:
  - Remove redundant words like "серия", "Legrand", "линейка" from the display name if the brand is already linked.
  - Standardize superscript and variants: `TX³`, `TX3`, and `TX 3` must be normalized to a single canonical name (e.g., `TX³`).
  - Standardize casing: `Arteor` vs `arteor`.

## 3. Handling Variations
- **Colors**: Color variations (e.g., "Celiane белый") should be handled by a "Color" filter, not by creating separate series for each color.
- **Functions**: Functional subgroups (e.g., "Рамки Celiane", "Механизмы Celiane") should be merged into the parent series.

## 4. Special Cases
- **Marketing Series**: "Специальные предложения", "Акции", "Хиты продаж" are NOT technical series. They should be handled by marketing badges/labels, while the products maintain their technical series assignment.
- **Generic/Miscellaneous**: Products without a clear series assignment should be placed in a "General Accessories" or "Other" series per brand and flagged for manual review.

## 5. Maintenance
- All new series creation must be checked against existing canonical slugs.
- Periodic audits must be performed to merge duplicates and correct wrong buckets.
