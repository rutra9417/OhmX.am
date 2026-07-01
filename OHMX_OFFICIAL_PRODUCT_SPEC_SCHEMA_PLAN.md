# OHMX OFFICIAL PRODUCT SPEC SCHEMA PLAN

## 1. Результат preflight

- Предыдущий отчёт существует: да (OHMX_OFFICIAL_PRODUCT_DATA_GAP_AUDIT.md)
- /api/health: PASS — {"ok":true,"service":"ohmx-am-server"}
- Порты:
  - 8081: занят существующим процессом (pid 2750759)
  - 5173: занят существующим процессом (pid 2718068)
- Новые процессы не запускались, существующие не останавливались.
- SHA-256 файлов до работы зафиксированы.
- SHA-256 файлов после работы идентичны (изменений кода и БД не произошло).

## 2. Выбранные товары (read-only)

| # | SKU | Slug | Категория |
|---|-----|------|-----------|
| 1 | 601884 | shitok-4-modulya-plexo-ip-65 | Модульные щиты и боксы |
| 2 | 601886 | shitok-6-modulyey-plexo-ip-65 | Модульные щиты и боксы |
| 3 | 403719 | avtomaticheskiy-viklyuchatel-tx3-6000-1p-d10a-bic | Модульные автоматические выключатели |
| 4 | 408035 | avtomaticheskiy-viklyuchatel-tx3-6000-2p-d40a-bic | Модульные автоматические выключатели |

## 3. Фактическая структура API ответа

Endpoint: GET /api/products/:slug

Фактический ответ всегда содержит:
- product — основной объект
- relatedProducts
- relatedProductGroups
- compatibilityWarnings

Ключи product (все 4 товара):
- id, sku, name_ru, slug, brand_id, series_id, category_id, brand_name, series_name
- short_description_ru, description_ru
- price_amd, availability_status, can_add_to_cart
- warm_floor_* поля (все null/0 для этих товаров)
- features — массив (у всех 4 товаров ровно 1 элемент с feature_name = "source")
- documents — пустой массив
- images, breadcrumbs, category_paths

Вывод: Реальные инженерные характеристики (voltage, power, mounting type, IP и т.д.) в текущем API отсутствуют.

## 4. Сопоставление API → backend → SQLite → ProductPage

UI-параметр | Источник в buildEngineeringChecks | Реальное значение в API | Реальное значение в SQLite | Комментарий
---|---|---|---|---
Напряжение | product.warm_floor_voltage_v или feature regex | отсутствует | warm_floor_voltage_v = null | fallback не срабатывает
Максимальная нагрузка | feature regex /нагруз|ток|current|load/ | отсутствует | нет matching feature | —
Мощность | feature regex /мощ|power|watt/ | отсутствует | нет matching feature | —
Тип монтажа | feature regex /монтаж|install|mount/ | отсутствует | нет matching feature | —
Тип датчика | feature regex /датчик|sensor/ | отсутствует | нет matching feature | —
Система применения | product.category_name | отсутствует в product (есть только category_id) | category name доступен через JOIN | fallback на категорию
Совместимость | feature regex /совмест|compat/ | отсутствует | нет matching feature | —
IP rating | feature regex /\bip\b|защиты/ | отсутствует | нет matching feature | —
Документация | product.documents.length | 0 | product_documents пусто для этих SKU | —

## 5. Риски текущего regex fallback

- product.features почти пустой (только "source").
- Regex-поиск по feature_name не находит инженерные характеристики.
- Все 9 параметров для выбранных товаров возвращают "Требуется уточнение".
- Текущая реализация buildEngineeringChecks не имеет надёжного источника официальных данных.

## 6. Предлагаемый data contract (минимальный)

### Рекомендуемые таблицы (без смешивания с product_relationships)

**product_official_specs**
- id (PK)
- product_id (FK → products.id)
- spec_key (например: voltage, max_load, power, mounting_type, sensor_type, application_system, compatibility, ip_rating)
- normalized_value (TEXT)
- unit (TEXT)
- status (ENUM: confirmed, unresolved, not_applicable, conflict, ambiguous_product_match, manual_review, existing_verified, existing_conflict)
- confidence (0-100)
- last_verified_at
- created_at, updated_at

**product_spec_sources**
- id (PK)
- spec_id (FK → product_official_specs.id)
- official_domain
- source_url
- source_type (datasheet, catalog, manual, website, certificate)
- source_title
- document_version
- document_language
- document_page
- checked_at
- exact_product_match (BOOLEAN)
- matched_identifier (SKU / EAN / model)

**product_spec_evidence**
- id (PK)
- source_id (FK)
- evidence_text (TEXT) — точная цитата
- evidence_location (страница / раздел)
- created_at

**product_spec_review_queue**
- id (PK)
- spec_id (FK)
- priority
- reason
- review_status
- assigned_to
- created_at, updated_at

**product_spec_change_history**
- id (PK)
- spec_id (FK)
- old_value, new_value
- changed_by
- changed_at
- source_id

Правила:
- status = confirmed можно обновлять только при наличии product_spec_sources с exact_product_match = true.
- Удаление confirmed-значений запрещено (только soft-delete + история).
- Idempotency: уникальный constraint (product_id, spec_key).

## 7. Предлагаемый публичный API contract

Расширение GET /api/products/:slug:

{
  "product": { ...existing fields... },
  "officialSpecifications": [
    {
      "label": "Напряжение",
      "normalizedValue": "230",
      "unit": "V",
      "status": "confirmed",
      "officialSourceAvailable": true,
      "publicDocumentUrl": "...",
      "documentType": "datasheet"
    }
  ],
  "officialDocuments": [ ... ],
  "specificationWarnings": []
}

Публичный API не должен возвращать:
- internal review notes
- raw confidence score
- rule identifiers
- parser traces
- internal conflict details

## 8. Правила provenance и verification

- Только exact_product_match = true даёт статус confirmed.
- Каждый confirmed spec должен иметь минимум одну запись в product_spec_sources.
- При конфликте источников → статус conflict + запись в review_queue.

## 9. Правила idempotency и конфликтов

- product_official_specs имеет unique constraint (product_id, spec_key).
- При повторном импорте одного и того же источника — обновляется только last_verified_at и confidence.
- Конфликты (разные источники дают разные значения) всегда уходят в review_queue.

## 10. Рекомендация следующего короткого этапа

OHMX-OFFICIAL-DATA-AUDIT-3 — PRODUCT FEATURES AUDIT + SOURCE MAPPING

- Прочитать все существующие product_features (сколько всего, какие feature_name реально используются).
- Определить, можно ли частично переиспользовать product_features как временное хранилище до введения новых таблиц.
- Подготовить dry-run отчёт без изменения данных.

SHA-256 после работы (подтверждено отсутствие изменений):
{'OHMX_OFFICIAL_PRODUCT_DATA_GAP_AUDIT.md': '3c5854727e83e36210055c6d359aa5d2544ce0f515fa6f78e90e8ece1f26d08e', 'client/src/pages/ProductPage.tsx': 'f817716e653dcb0c0e60f7f13f506c626e63857a21002edac115c887f37d7266', 'server/src/routes/products.ts': '48b6f941caafe45137e90f4f5c8c33adfd5848d0314d0b2c79cb3e9647fc17ff', 'server/src/schema.sql': '9273fb2e9e69f0c43959d74cef73fc37397d2743e17c5673cf96097e61833066', 'data/electro.db': '231ea16902d7cc8330a2852e224dddad30411c6bf32a7abb56f2b13927dd9edc'}

Blockers: отсутствуют.

Production / код / БД: не затронуты.
Дополнительные API-расходы: 0 USD.
