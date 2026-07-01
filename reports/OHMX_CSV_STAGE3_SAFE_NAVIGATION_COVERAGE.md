# OHMX CSV Stage 3 — Safe Navigation Coverage Audit

Generated: 2026-06-13T02:40:45.864278+00:00

## Scope
- Read-only Stage 1 CSV/report audit.
- No DB changes.
- No source/frontend/backend patches.
- No production deploy.

## Files checked
- reports/ohmx_csv_stage1/OHMX_CSV_STAGE1_AUDIT_REPORT.md: FOUND
- reports/ohmx_csv_stage1/OHMX_CSV_STAGE1_CATEGORY_PROBLEMS.csv: FOUND
- reports/ohmx_csv_stage1/OHMX_CSV_STAGE1_PRODUCT_REVIEW_CANDIDATES.csv: FOUND
- reports/ohmx_csv_stage1/OHMX_CSV_STAGE1_SUMMARY.json: FOUND
- client/src/config/householdMenu.ts: FOUND

## Stage 1 summary snapshot
```json
{
  "products_rows": 5247,
  "category_rows": 126,
  "root_categories": 8,
  "leaves": 104,
  "root_counts": [
    {
      "id": "910007",
      "name": "Электрика и щитовое оборудование",
      "product_count_total": 1450,
      "children_count": "8"
    },
    {
      "id": "910005",
      "name": "Розетки и выключатели",
      "product_count_total": 1675,
      "children_count": "6"
    },
    {
      "id": "910003",
      "name": "Кабель, кабель-каналы и монтаж",
      "product_count_total": 381,
      "children_count": "9"
    },
    {
      "id": "910004",
      "name": "Освещение",
      "product_count_total": 102,
      "children_count": "9"
    },
    {
      "id": "910008",
      "name": "Электрическое отопление",
      "product_count_total": 242,
      "children_count": "5"
    },
    {
      "id": "910001",
      "name": "HVAC и теплоснабжение",
      "product_count_total": 1095,
      "children_count": "10"
    },
    {
      "id": "910006",
      "name": "Трубопроводная арматура и гидравлика",
      "product_count_total": 202,
      "children_count": "6"
    },
    {
      "id": "910002",
      "name": "Автоматика и управление",
      "product_count_total": 100,
      "children_count": "8"
    }
  ],
  "export_vs_db_note": "Export/category tree contains 5247 products; previous local DB checkpoints had 5306, so 59 products may be outside this export scope or filtered.",
  "missing_fields": {
    "sku": 0,
    "vendor_code": 5247,
    "barcode": 5247,
    "slug": 0,
    "name": 0,
    "category_id": 0,
    "brand_name": 0,
    "series_id": 0,
    "price": 0,
    "stock_quantity": 2677,
    "main_image_url": 14,
    "image_urls": 14,
    "document_count": 0,
    "attributes_json": 0,
    "meta_title": 5247,
    "meta_description": 5247
  },
  "series_missing": 0,
  "legacy_attribute_only": 1831,
  "attribute_empty": 0,
  "attribute_bad_json": 0,
  "top_attribute_keys": [
    [
      "Тип",
      3409
    ],
    [
      "Производитель",
      3315
    ],
    [
      "Страна",
      2071
    ],
    [
      "source",
      1831
    ],
    [
      "Серия",
      1075
    ],
    [
      "Цвет",
      1008
    ],
    [
      "Номинальный ток",
      892
    ],
    [
      "Материал",
      710
    ],
    [
      "Количество полюсов",
      647
    ],
    [
      "Напряжение",
      588
    ],
    [
      "Степень защиты",
      540
    ],
    [
      "Отключающая способность",
      439
    ],
    [
      "Класс срабатывания",
      407
    ],
    [
      "Ру",
      336
    ],
    [
      "Ду",
      289
    ],
    [
      "Число модулей",
      264
    ],
    [
      "Глубина, мм",
      233
    ],
    [
      "kvs",
      230
    ],
    [
      "Количество постов",
      216
    ],
    [
      "Высота, мм",
      213
    ],
    [
      "Среда",
      212
    ],
    [
      "Длина, мм",
      189
    ],
    [
      "Тип присоединения",
      180
    ],
    [
      "Частота",
      171
    ],
    [
      "Тмакс",
      167
    ],
    [
      "Вспомогательные устройства",
      157
    ],
    [
      "Материал накладки",
      156
    ],
    [
      "Количество ходов",
      154
    ],
    [
      "Присоединение",
      154
    ],
    [
      "Максимальная рабочая температура",
      143
    ]
  ],
  "category_count_mismatches": 1,
  "category_problem_rows": 53,
  "product_review_candidate_rows": 2660,
  "product_review_issue_counts": [
    [
      "LOW_ATTRIBUTE_QUALITY_LEGACY_IMPORT",
      1831
    ],
    [
      "MOUNTING_BOX_OR_SUPPORT_OUTSIDE_EXPECTED_GROUP",
      300
    ],
    [
      "LIGHTING_KEYWORD_OUTSIDE_LIGHTING",
      207
    ],
    [
      "PANEL_AUTOMATION_OUTSIDE_AUTOMATION_GROUP",
      129
    ],
    [
      "THERMOSTAT_NAVIGATION_UNIFICATION",
      124
    ],
    [
      "PROTECTION_DEVICE_OUTSIDE_PROTECTION",
      38
    ],
    [
      "CABLE_CHANNEL_OUTSIDE_CABLE_BRANCH",
      17
    ],
    [
      "MISSING_MAIN_IMAGE",
      14
    ]
  ],
  "low_leaves_count": 17,
  "duplicate_mounting_box_id
```

## Parsed CSV columns
- CATEGORY_PROBLEMS columns: severity, category_id, category_name, path, product_count_total, children_count, problem, recommendation, target_menu_group
- PRODUCT_REVIEW_CANDIDATES columns: issue_type, confidence, product_id, sku, name, brand_name, current_category_id, current_category_name, current_path, series_name, target_menu_group, target_category_id, target_category_name, recommendation

## Household menu invariants checked
- householdMenu inspected: yes
- automation third: yes
- lighting collapsed one item: yes

## Coverage table

| Risk area | Problem type | Stage1 category problem rows | Stage1 product candidate rows | Current menu group | Covered | Safe action | DB action needed |
|---|---|---:|---:|---|---|---|---|
| automation_near_protection_boards | Автоматика/управление может быть потеряна рядом со щитовой защитой | 15 | 441 | Автоматика для щита и управление (order 3), рядом после Щиты, автоматы и защита | yes | Оставить как frontend navigation group #3; при необходимости добавить поясняющий текст/чипы, без изменения DB. | no |
| lighting_collapsed | Освещение не должно развернуться в много карточек/дубли | 13 | 285 | Освещение (order 9), single collapsed item -> osveschenie | yes | Сохранять один свернутый пункт; не создавать 9 lighting cards; DB не объединять. | no |
| thermostats_unified_navigation | Термостаты/терморегуляторы должны быть явно видимы единым пунктом | 6 | 174 | Термостаты и автоматика отопления (order 6), links: avtomatika-i-upravlenie + elektricheskoe-otoplenie | yes | Оставить отдельный household group #6 как navigation overlay; не менять товарные категории. | no |
| mounting_boxes_duplicate | Дубли/пересечения монтажных коробок/подрозетников | 2 | 430 | Кабель и монтаж (order 4) | yes | Отразить как review item; не делать DB merge на navigation stage; позже готовить отдельный dry-run mapping. | no |
| cable_channels_under_cable_mountage | Кабель-каналы/лотки/монтаж должны быть покрыты кабельным пунктом | 5 | 944 | Кабель и монтаж (order 4), slug kabel-kabel-kanaly-i-montazh | yes | Сохранять в frontend group #4; не менять slugs/category parent_id. | no |
| protection_devices_under_shields | Автоматы/УЗО/защита должны быть покрыты щитовым пунктом | 19 | 854 | Щиты, автоматы и защита (order 2), slug elektrika-i-schitovoe-oborudovanie | yes | Сохранять group #2; автоматику управления держать рядом group #3; DB не менять. | no |

## Safe actions proposed
1. Keep household-first navigation as frontend overlay only; do not alter category parent_id/slugs from this audit.
2. Keep automation immediately after shields/protection so users find control devices near board/protection context.
3. Keep lighting as one collapsed/simple item; do not expand lighting into many cards in header/mobile.
4. Treat mounting-box duplicates as a later data-cleanup candidate only after separate dry-run mapping; no DB merge now.
5. Keep cable channels under Cable/Montage and protection devices under Shields/Protection.

## Decision: CSV_STAGE3_NAVIGATION_COVERAGE_PASS
