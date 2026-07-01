# OHMX CSV Stage 1 Audit — 2026-06-13 export
## 1. Scope
- Product export rows: **5247**.
- Category tree rows: **126**; roots: **8**; leaves: **104**.
- Important: this export/category tree totals **5247 products**, while recent local DB checkpoints reported **5306**. Treat this CSV as the current public/category export, not necessarily the whole DB.

## 2. Root category totals
- 910007 — Электрика и щитовое оборудование: **1450** products, 8 children.
- 910005 — Розетки и выключатели: **1675** products, 6 children.
- 910003 — Кабель, кабель-каналы и монтаж: **381** products, 9 children.
- 910004 — Освещение: **102** products, 9 children.
- 910008 — Электрическое отопление: **242** products, 5 children.
- 910001 — HVAC и теплоснабжение: **1095** products, 10 children.
- 910006 — Трубопроводная арматура и гидравлика: **202** products, 6 children.
- 910002 — Автоматика и управление: **100** products, 8 children.

## 3. High-priority findings
1. **Menu/navigation should not follow raw category tree only.** Current tree is technically valid, but not yet ideal for household browsing. Use a JSON navigation overlay first, not DB parent changes.
2. **Automation is correctly treated as panel-related.** Keep it directly after boards/protection in the customer menu.
3. **Lighting is low priority and should stay collapsed.** 9 lighting categories cover only 102 products; keep one simple «Освещение» card/folder.
4. **Thermostats are scattered.** Thermostat/thermoregulator products/categories appear under sockets, electric heating, and HVAC. Use a unified navigation group; DB moves need separate review.
5. **Mounting boxes are duplicated.** Category IDs 910042 and 910126 overlap; merge visually in menu first, DB merge later only with product-level review.

## 4. Category problems generated
- Total category problem rows: **53**. Severity: {'medium': 39, 'high': 5, 'low': 9}.
- Empty/very low leaf categories: **17** leaves with <=3 products.
- Category direct counts in tree match product export primary categories: **1 mismatches**.

### Low/empty leaves <=3 products
- 910074 — HVAC и теплоснабжение > Котельное оборудование > Запчасти для котлов: 0
- 910033 — Освещение > Влагозащищенные светильники: 1
- 910037 — Освещение > Потолочные светильники: 1
- 910038 — Освещение > Торшеры: 1
- 910072 — HVAC и теплоснабжение > Котельное оборудование > Водонагреватели: 1
- 910030 — Кабель, кабель-каналы и монтаж > Сетевые кабельные компоненты: 2
- 910087 — Розетки и выключатели > Механизмы > Датчики движения и присутствия: 2
- 910096 — Трубопроводная арматура и гидравлика > Запорная арматура > Дисковые поворотные затворы: 2
- 910108 — Электрика и щитовое оборудование > Щиты, шкафы и боксы > Мультимедийные щиты: 2
- 910116 — Автоматика и управление > Аксессуары для частотных преобразователей: 2
- 910020 — Автоматика и управление > Контроллеры АВР: 3
- 910035 — Освещение > Люстры: 3
- 910066 — HVAC и теплоснабжение > Водяной теплый пол > Коллекторы и аксессуары: 3
- 910067 — HVAC и теплоснабжение > Водяной теплый пол > Трубы и фитинги: 3
- 910098 — Трубопроводная арматура и гидравлика > Запорная арматура > Шаровые краны: 3
- 910115 — Автоматика и управление > Аксессуары для реле: 3
- 910125 — Электрика и щитовое оборудование > Контакторы и пускатели > Аксессуары для контакторов: 3

## 5. Product/data quality signals
- Missing `series_id`: **0** / 5247.
- `attributes_json` only `source=legacy-import`: **1831** products.
- Empty attributes_json: **0** products; bad JSON: **0**.
- Missing `sku`: 0
- Missing `vendor_code`: 5247
- Missing `barcode`: 5247
- Missing `slug`: 0
- Missing `name`: 0
- Missing `category_id`: 0
- Missing `brand_name`: 0
- Missing `series_id`: 0
- Missing `price`: 0
- Missing `stock_quantity`: 2677
- Missing `main_image_url`: 14
- Missing `image_urls`: 14
- Missing `document_count`: 0
- Missing `attributes_json`: 0
- Missing `meta_title`: 5247
- Missing `meta_description`: 5247

## 6. Product review candidate rules
- LOW_ATTRIBUTE_QUALITY_LEGACY_IMPORT: **1831** candidate rows
- MOUNTING_BOX_OR_SUPPORT_OUTSIDE_EXPECTED_GROUP: **300** candidate rows
- LIGHTING_KEYWORD_OUTSIDE_LIGHTING: **207** candidate rows
- PANEL_AUTOMATION_OUTSIDE_AUTOMATION_GROUP: **129** candidate rows
- THERMOSTAT_NAVIGATION_UNIFICATION: **124** candidate rows
- PROTECTION_DEVICE_OUTSIDE_PROTECTION: **38** candidate rows
- CABLE_CHANNEL_OUTSIDE_CABLE_BRANCH: **17** candidate rows
- MISSING_MAIN_IMAGE: **14** candidate rows

## 7. Recommended next work order
1. Finish A7C HomePage menu visual repair first; do not deploy broken UI.
2. Use this CSV audit to create A7D/A8 checks for menu coverage and category link correctness.
3. Run a small safe DB/content stage later for duplicated mounting boxes and thermostat navigation mapping; do not bulk-move products yet.
4. Start attribute-quality cleanup with `legacy-import` products only after menu UI is stable.

## 8. Artifacts
- OHMX_CSV_STAGE1_CATEGORY_PROBLEMS.csv
- OHMX_CSV_STAGE1_PRODUCT_REVIEW_CANDIDATES.csv
- OHMX_CSV_STAGE1_SUMMARY.json
