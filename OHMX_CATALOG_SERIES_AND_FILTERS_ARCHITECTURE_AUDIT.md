# OHMX Catalog Series and Filters Architecture Audit

## 1. Executive Result
This audit mapping provides a foundation for transitioning from a basic grouping-based catalog to a high-precision engineering catalog with functional technical filters. The current database already contains significant technical data in `product_features`, but it lacks normalization and structured accessibility.

## 2. Key Findings
- **Series Overload**: Many "series" are actually functional subgroups (e.g., "Рамки Celiane") or color variants.
- **Hidden Technical Data**: Parameters like Rated Current (A) and Poles (P) are frequently present in product names and the `product_features` table but are not used for filtering.
- **Inconsistent Naming**: Technical series like `TX³` and `DX³` appear in multiple variations (e.g., with/without superscript).
- **Mixed Buckets**: Several series span multiple root categories (e.g., "Plexo" appears in both Enclosures and Wiring Accessories).

## 3. Database Statistics
- **Total Series**: 247
- **Technical Features recorded**: 22,000+ entries in `product_features`
- **Categorization Consistency**: High for primary roots, but fragmented at leaf levels.

## 4. Proposed Solution
Moving toward a **Canonical Series Model** where products are assigned to a single technical model line, and technical variations (Amps, Poles, Color) are handled via normalized attributes.

## 5. Next Steps
The next logical step is to implement the **Stage 2: Database Schema Upgrade** to allow structured storage of the extracted parameters.

## 6. Constraints
- **Read-only audit**: No data was changed in the database.
- **Source code**: No changes to frontend or backend code.
