# OHMX Taxonomy Menu Audit A1B — Series Discovery

## Previous checkpoint correction
- products: 5306, categories: 359, product_categories: 5306 (exactly 1:1 links)
- Suspicious names "Mosaic/Celiane", "TV-F", "TV-FM-SAT", "Valena Allure/Life" **not found** as exact categories.name_ru
- All products currently have exactly one category link via product_categories

## Series menu frontend/backend flow
- **Frontend component**: `client/src/pages/CategoryPage.tsx`
  - Special handling for `rootSlug === 'rozetki-i-vyklyuchateli'`
  - `showSeriesCards`, `selectedSeries`, `showSwitchSeriesShowcase`
  - Uses `getDisplaySeriesName(product)` and `getSeriesSlug(seriesName)` from `client/src/lib/series`
  - Renders series cards with `subtitle: `${series.count} товаров в серии``
  - Calls `api<any[]>('/categories/menu')` and related series data
- **API endpoint**: `/categories/menu` (also admin `/admin/series`)
- **Backend route/service**: `server/src/utils/query.ts` (LEFT JOIN series s ON s.id = p.series_id), `server/src/services/engineeringSelectionService.ts`, import logic in `server/src/utils/importProducts.ts`
- **Name source**: `series.name` (e.g. "Legrand серия Mosaic")
- **Count source**: COUNT(products) grouped by series_id
- **Public/menu filters**: series.is_active = 1; frontend logic in CategoryPage for rozetki root only
- Additional hardcoded data: `client/src/data/catalogExperience.ts` explicitly lists "Legrand серия Valena Life", "Legrand серия Valena Allure", "Legrand серия Mosaic", "Legrand серия Celiane"

## SQLite series model
- Dedicated `series` table exists (separate from categories)
- Columns: id, brand_id, category_id, name, slug, description_ru, image_url, is_active, created_at, updated_at, deleted_at
- products.series_id → series.id (FK)
- products also has legacy category_id + primary_category_id
- product_categories is a separate join table (currently 1:1 with is_primary)
- menu-related fields in categories: menu_type, is_public, is_public_card (not used for series)
- Series are the source of the "Серии" block, not categories

## Targeted search results
- "Mosaic/Celiane", "Valena Allure/Life" appear in:
  - series.name (real series + combined names)
  - categories.name_ru (legacy combined categories like "Универсальные суппорты Mosaic/Celiane", "Механизмы Valena Allure/Life")
  - products.name_ru (many products contain these strings)
- "TV-F", "TV-FM-SAT" appear **only** in products.name_ru as mechanism type (e.g. "Розетка TV-F ...", "Розетка TV-FM-SAT звезда"), **not** as series names
- Exact counts on page (3 / 1 / 2 / 1) likely come from small combined series or filtered display names

## Mosaic/Celiane
- **Source**: series table (id 464 "Legrand серия Mosaic" + id 554 "Универсальные суппорты Mosaic/Celiane" + id 501 "Legrand серия Celiane")
- **Displayed count**: ~3 (from combined series 554)
- **Actual products**: 3 in series 554; 65 in 464; 31 in 501
- **Category links**: Via product_categories (1:1)
- **Classification**: REAL_SERIES + COMBINED_SERIES_VALUE (Mosaic/Celiane is a combined compatibility series)
- **Preliminary action**: REMOVE_FROM_SERIES_MENU_ONLY or SPLIT_COMBINED_SERIES
- **Confidence**: HIGH (multiple series records + product names confirm)

## TV-F
- **Source**: Not a series — mechanism type in products.name_ru
- **Displayed count**: 1 (example products found)
- **Actual products**: Multiple (e.g. Niloe Step TV-F sockets)
- **Category links**: product_categories + series assignment (Niloe Step, etc.)
- **Classification**: FUNCTIONAL_PRODUCT_TYPE
- **Preliminary action**: REMOVE_FROM_SERIES_MENU_ONLY (should never have been a series card)
- **Confidence**: HIGH

## TV-FM-SAT
- **Source**: Not a series — mechanism type in products.name_ru
- **Displayed count**: 2
- **Actual products**: Multiple (Cariva, Valena, Celiane examples)
- **Category links**: product_categories
- **Classification**: FUNCTIONAL_PRODUCT_TYPE
- **Preliminary action**: REMOVE_FROM_SERIES_MENU_ONLY
- **Confidence**: HIGH

## Valena Allure/Life
- **Source**: series table (id 494 "Legrand серия Valena Allure", id 530 "Legrand серия Valena Life" + combined id 516 "Механизмы Valena Allure/Life")
- **Displayed count**: ~1 (from combined series)
- **Actual products**: 189 (Allure) + 161 (Life) + 1 (combined)
- **Category links**: product_categories
- **Classification**: REAL_SERIES + COMBINED_SERIES_VALUE
- **Preliminary action**: REMOVE_FROM_SERIES_MENU_ONLY or SPLIT_COMBINED_SERIES
- **Confidence**: HIGH

## Category vs series distinction
- Categories table = structural/menu hierarchy (many is_active=0)
- Series table = brand-specific product lines (Legrand серия XXX)
- The 4 suspicious items are a mix of:
  - Real series (Mosaic, Celiane, Valena Allure, Valena Life)
  - Combined compatibility series (Mosaic/Celiane, Valena Allure/Life)
  - Functional mechanism types misclassified as series (TV-F, TV-FM-SAT)
- product_categories should not be mixed with series_id fixes

## Preliminary corrective actions
- Do not touch product_categories for these
- For combined series (Mosaic/Celiane, Valena Allure/Life): consider splitting or hiding from menu
- For TV-F / TV-FM-SAT: remove from series menu entirely (they are product types)
- Frontend getDisplaySeriesName may need normalization to avoid showing combined names

## Remaining unknowns
- Exact SQL query powering the series cards on rozetki root (requires deeper backend trace)
- How getDisplaySeriesName normalizes "Mosaic/Celiane"
- Whether /categories/menu endpoint returns series or only categories

## Next safe stage
OHMX-TAXONOMY-MENU-AUDIT-A1C — global suspicious series scan (after this discovery)

**Constraints**:
- database changed: no
- source changed: no
- production changed: no
