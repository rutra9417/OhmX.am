# OHMX OFFICIAL PRODUCT DATA GAP AUDIT

## 1. Проверенные файлы
- `client/src/pages/ProductPage.tsx`
- `server/src/routes/products.ts`
- `server/src/schema.sql`
- `client/src/types/ProductRelationships.ts`
- `server/src/services/productRelationshipService.ts`
- `data/electro.db`

## 2. Путь к SQLite
`/home/art/OhmX.am/data/electro.db`

Режим открытия: `sqlite3.connect('file:/home/art/OhmX.am/data/electro.db?mode=ro', uri=True)`.

## 3. Подтверждение read-only режима
- Код не изменялся.
- `schema.sql` не изменялся.
- SQLite открыт только в `mode=ro`; записи/миграции не выполнялись.
- Production/VPS/nginx/systemd/Linear не затронуты.
- Новые процессы не запускались; существующие порты только проверены.
- Создан только один Markdown-отчёт: этот файл.

## 4. Фактические таблицы и колонки
- `products`: `sku`, `brand_id`, `series_id`, `category_id`, `primary_category_id`, `short_description_ru`, `description_ru`, `supplier_reference`, `legacy_categories`, `cooling_power_kw`, `heating_power_kw`, `recommended_area_m2`, `equipment_type`, `system_type`, `warm_floor_product_type`, `warm_floor_linear_power_wm`, `warm_floor_cable_length_m`, `warm_floor_mat_area_m2`, `warm_floor_voltage_v`, `warm_floor_room_types`, `warm_floor_floor_coverings`, `warm_floor_substrate_types`, `warm_floor_wet_zone_allowed`, `compatible_system_types`, `required_accessory`, `optional_accessory`, `brand_quality_tier`, `installation_complexity`.
- `product_features`: используется ProductPage через `product.features`; фактические колонки проверяются backend route (`SELECT * FROM product_features WHERE product_id = ? ORDER BY sort_order`).
- `product_documents`: `id`, `product_id`, `document_name`, `document_type`, `file_url`, `file_extension`, `file_size`, `language`, `version`, `is_public`, `sort_order`, `created_at`, `is_active`, `deleted_at`, `updated_at`.
- `brands`: `id`, `name`, `slug`, `country`, `website_url`, `is_active`, etc.
- `series`: `id`, `brand_id`, `category_id`, `name`, `slug`, etc.
- `product_relationships`: содержит `confidence`, `rule_source`, `manual_review_required`, `review_status`, `conditions_json`.
- `relationship_review_queue`: содержит `confidence`, `rule_source`, `missing_facts_json`, `conditions_json`, `priority`, `review_status`.
- `relationship_rules`: содержит rule selectors, `default_confidence`, `auto_apply_allowed`, `manual_review_required`.

## 5. Карта прохождения данных от БД до UI
1. `client/src/pages/ProductPage.tsx` загружает товар через `/api/products/:slug`.
2. `server/src/routes/products.ts` выполняет SELECT из `products`, JOIN к `brands`/`series`, затем подгружает:
   - `product_features` → `product.features`;
   - `product_documents` → `product.documents` только `is_public=1` и `is_active=1`;
   - `product_images`;
   - typed relationships.
3. Ответ API: `{ product: sanitizePublicProduct(product), relatedProducts, relatedProductGroups, compatibilityWarnings }`.
4. UI-блок `Проверьте перед покупкой` строится функцией `buildEngineeringChecks(product)`.
5. Для большинства параметров UI не читает отдельные колонки `products.*`, а ищет совпадение по `product.features[].feature_name` через regex.
6. Fallback: `buildEngineeringChecks` возвращает `check.value || 'Требуется уточнение'`. Для `Документация` fallback другой: если документов нет, показывается `Проверьте техническую документацию`, а не `Требуется уточнение`.

## 6. Таблица заполненности девяти параметров

| Параметр | Фактическое поле/структура UI | Тип данных | Прямое значение или fallback | Заполнено | Пусто | % |
|---|---|---|---|---:|---:|---:|
| Напряжение | `products.warm_floor_voltage_v OR product_features feature_name /напряж|voltage/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| Максимальная нагрузка | `product_features feature_name /нагруз|ток|current|load/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| Мощность | `product_features feature_name /мощ|power|watt/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| Тип монтажа | `product_features feature_name /монтаж|install|mount/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| Тип датчика | `product_features feature_name /датчик|sensor/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| Система применения | `API product.category_name OR product_features /система|примен|application/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 5306 | 0 | 100.0% |
| Совместимость | `product_features feature_name /совмест|compat/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| IP rating | `product_features feature_name /IP|защиты/` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 0 | 5306 | 0.0% |
| Техническая документация | `product.documents from product_documents where is_public=1 and is_active=1` | `products` REAL/TEXT или `product_features` TEXT; docs: table rows | direct if found; otherwise UI fallback | 1 | 5305 | 0.0% |


Что приводит к `Требуется уточнение`:
- Для напряжения: `warm_floor_voltage_v` пустой/0/нет значения и нет matching `product_features` по `/напряж|voltage/`.
- Для нагрузки/мощности/монтажа/датчика/совместимости/IP: нет matching `product_features.feature_name` или `feature_value` пустой/placeholder.
- Для системы применения: нет `product.category_name` и нет matching feature по `/система|примен|application/`. В текущей БД категория есть почти у всех товаров, поэтому этот пункт визуально чаще заполнен названием категории, а не official spec.
- Для документации: `product.documents.length === 0` даёт текст `Проверьте техническую документацию`; это не считается заполненным official documentation.

## 7. Статистика brand/article/model/series/EAN

| Идентификатор | Фактическое поле | Заполнено | Отсутствует | Возможные дубликаты значений | Подозрительные заглушки |
|---|---|---:|---:|---:|---:|
| brand | `b.name` | 5306 | 0 | 43 | 0 |
| article/SKU | `p.sku` | 5306 | 0 | 0 | 0 |
| manufacturer model | `not present` | 0 | 5306 | n/a | n/a |
| series | `s.name` | 5306 | 0 | 86 | 0 |
| EAN/GTIN | `not present` | 0 | 5306 | n/a | n/a |


Примечание по дубликатам: для brand и series дубликаты ожидаемы, потому что много товаров относятся к одному бренду/серии. Для SKU дубликаты критичны; сейчас возможных duplicate SKU = 0.

## 8. Найденные provenance/review структуры
- `brands`: id, name, country, logo_url, description_ru, website_url, slug, is_active, created_at, updated_at, sort_order, is_popular
- `categories`: id, parent_id, name_ru, name_hy, name_en, slug, description_ru, icon, image_url, sort_order, is_active, created_at, updated_at, short_description_ru, is_public_card, menu_type, old_aliases, is_public
- `product_documents`: id, product_id, document_name, document_type, file_url, file_extension, file_size, language, version, is_public, sort_order, created_at, is_active, deleted_at, updated_at
- `product_images`: id, product_id, image_url, alt_text, is_cover, sort_order
- `product_relationships`: id, source_product_id, target_product_id, relation_type, reason_engineering, confidence, rule_source, manual_review_required, review_status, conditions_json, created_by, reviewed_by, reviewed_at, created_at, updated_at
- `products`: id, sku, name_ru, name_hy, name_en, slug, brand_id, series_id, category_id, short_description_ru, description_ru, price_amd, currency, unit, is_active, is_featured, seo_title_ru, seo_description_ru, created_at, updated_at, old_id, primary_category_id, price_tax_included, show_price, availability_status, stock_quantity, supplier_reference, legacy_categories, cooling_power_kw, heating_power_kw, recommended_area_m2, equipment_type, suitable_for_cooling, suitable_for_heating, is_calculator_accessory, accessory_group, accessory_default_enabled, energy_source, system_type, calculator_priority, warm_floor_product_type, warm_floor_linear_power_wm, warm_floor_cable_length_m, warm_floor_mat_area_m2, warm_floor_voltage_v, warm_floor_room_types, warm_floor_floor_coverings, warm_floor_substrate_types, warm_floor_wet_zone_allowed, ai_selectable, ai_selection_notes, compatible_system_types, required_accessory, optional_accessory, brand_quality_tier, installation_complexity
- `relationship_review_queue`: id, source_product_id, target_product_id, proposed_relation_type, reason_engineering, confidence, rule_source, rule_id, missing_facts_json, conditions_json, priority, review_status, reviewer_notes, reviewed_by, reviewed_at, created_at, updated_at
- `relationship_rules`: id, name, rule_type, source_selector_json, target_selector_json, proposed_relation_type, conditions_json, default_confidence, auto_apply_allowed, manual_review_required, priority, is_active, created_at, updated_at
- `series`: id, brand_id, category_id, name, slug, description_ru, image_url, is_active, created_at, updated_at, deleted_at
- `user_context_documents`: user_id, document_id, document_json, created_at, updated_at


Вывод:
- Есть review/confidence/provenance-like структуры для typed relationships: `product_relationships`, `relationship_rules`, `relationship_review_queue`.
- Для official product specs по девяти полям отдельной provenance/confidence/verification history структуры не найдено.
- URL источников частично представлены как `brands.website_url` и `product_documents.file_url`; отдельной таблицы source URLs для характеристик товаров не найдено.
- История изменений характеристик товаров не найдена как отдельная audit/history таблица.

## 9. Технические blockers
- `/home/art/OhmX.am` не является git repository по `git -C /home/art/OhmX.am status`; поэтому нормальный `git status/diff` недоступен. Это blocker для diff-based подтверждения, но не для read-only аудита.
- UI блок сейчас зависит от fuzzy regex по `product_features.feature_name`; это слабая основа для official data enrichment.
- В БД почти нет заполненных значений по проверяемым engineering specs; следующий этап не должен автозаполнять без official source/provenance.

## 10. Рекомендация для следующего короткого этапа
`OHMX-OFFICIAL-DATA-AUDIT-2 — API CONTRACT TRACE + SPEC SCHEMA PLAN`:
- read-only trace 3–5 товаров через локальный API;
- зафиксировать точный ProductPage response contract;
- предложить минимальную schema для official specs + source URL + confidence + verification status + manual review без миграции.

## Appendix: preflight/postflight
```text
fatal: not a git repository (or any of the parent directories): .git

---DIFF---
warning: Not a git repository. Use --no-index to compare two paths outside a working tree
usage: git diff --no-index [<options>] <path> <path>

Diff output format options
    -p, --patch           generate patch
    -s, --no-patch        suppress diff output
    -u                    generate patch
    -U, --unified[=<n>]   generate diffs with <n> lines context
    -W, --[no-]function-context
                          generate diffs with <n> lines context
    --raw                 generate the diff in raw format
    --patch-with-raw      synonym for '-p --raw'
    --patch-with-stat     synonym for '-p --stat'
    --numstat             machine friendly --stat
    --shortstat           output only the last line of --stat
    -X, --dirstat[=<param1,param2>...]
                          output the distribution of relative amount of changes for each sub-directory
    --cumulative          synonym for --dirstat=cumulative
    --dirstat-by-file[=<param1,param2>...]
                          synonym for --dirstat=files,param1,param2...
    --check               warn if changes introduce conflict markers or whitespace errors
    --summary             condensed summary such as creations, renames and mode changes
    --name-only           show only names of changed files
    --name-status         show only names and status of changed files
    --stat[=<width>[,<name-width>[,<count>]]]
                          generate diffstat
    --stat-width <width>  generate diffstat with a given width
    --stat-name-width <width>
                          generate diffstat with a given name width
    --stat-graph-width <width>
                          generate diffstat with a given graph width
    --stat-count <count>  generate diffstat with limited lines
    --[no-]compact-summary
                          generate compact summary in diffstat
    --binary              output a binary diff that can be applied
    --[no-]full-index     show full pre- and post-image object names on the "index" lines
    --[no-]color[=<when>] show colored diff
    --ws-error-highlight <kind>
                          highlight whitespace errors in the 'context', 'old' or 'new' lines in the diff
    -z                    do not munge pathnames and use NULs as output field terminators in --raw or --numstat
    --[no-]abbrev[=<n>]   use <n> digits to display object names
    --src-prefix <prefix> show the given source prefix instead of "a/"
    --dst-prefix <prefix> show the given destination prefix instead of "b/"
    --line-prefix <prefix>
                          prepend an additional prefix to every line of output
    --no-prefix           do not show any source or destination prefix
    --default-prefix      use default prefixes a/ and b/
    --inter-hunk-context <n>
                          show context between diff hunks up to the specified number of lines
    --output-indicator-new <char>
                          specify the character to indicate a new line instead of '+'
    --output-indicator-old <char>
                          specify the character to indicate an old line instead of '-'
    --output-indicator-context <char>
                          specify the character to indicate a context instead of ' '

Diff rename options
    -B, --break-rewrites[=<n>[/<m>]]
                          break complete rewrite changes into pairs of delete and create
    -M, --find-renames[=<n>]
                          detect renames
    -D, --irreversible-delete
                          omit the preimage for deletes
    -C, --find-copies[=<n>]
                          detect copies
    --[no-]find-copies-harder
                          use unmodified files as source to find copies
    --no-renames          disable rename detection
    --[no-]rename-empty   use empty blobs as rename source
    --[no-]follow         continue listing the history of a file beyond renames
    -l <n>                prevent rename/copy detection if the number of rename/copy targets exceeds given limit

Diff algorithm options
    --minimal             produce the smallest possible diff
    -w, --ignore-all-space
                          ignore whitespace when comparing lines
    -b, --ignore-space-change
                          ignore changes in amount of whitespace
    --ignore-space-at-eol ignore changes in whitespace at EOL
    --ignore-cr-at-eol    ignore carrier-return at the end of line
    --ignore-blank-lines  ignore changes whose lines are all blank
    -I, --[no-]ignore-matching-lines <regex>
                          ignore changes whose all lines match <regex>
    --[no-]indent-heuristic
                          heuristic to shift diff hunk boundaries for easy reading
    --patience            generate diff using the "patience diff" algorithm
    --histogram           generate diff using the "histogram diff" algorithm
    --diff-algorithm <algorithm>
                          choose a diff algorithm
    --anchored <text>     generate diff using the "anchored diff" algorithm
    --word-diff[=<mode>]  show word diff, using <mode> to delimit changed words
    --word-diff-regex <regex>
                          use <regex> to decide what a word is
    --color-words[=<regex>]
                          equivalent to --word-diff=color --word-diff-regex=<regex>
    --[no-]color-moved[=<mode>]
                          moved lines of code are colored differently
    --[no-]color-moved-ws <mode>
                          how white spaces are ignored in --color-moved

Other diff options
    --[no-]relative[=<prefix>]
                          when run from subdir, exclude changes outside and show relative paths
    -a, --[no-]text       treat all files as text
    -R                    swap two inputs, reverse the diff
    --[no-]exit-code      exit with 1 if there were differences, 0 otherwise
    --[no-]quiet          disable all output of the program
    --[no-]e
```
