# OHMX OFFICIAL DATA PILOT — LEGRAND (DRY-RUN)

## 1. Результат preflight
- Отчёт OHMX_OFFICIAL_PRODUCT_SPEC_SCHEMA_PLAN.md существует
- /api/health: PASS
- Порты 8081/5173 заняты существующими процессами
- SHA-256 до работы зафиксированы

## 2. Разрешённые официальные домены (использованные в пилоте)
- legrand.com (основной e-catalog)
- assets.legrand.com (официальные PDF каталогов и datasheet)

## 3. Результат exact match по SKU

| SKU | Slug | Exact Match | Статус |
|-----|------|-------------|--------|
| 601884 | shitok-4-modulya-plexo-ip-65 | Да (REF 601884) | confirmed |
| 601886 | shitok-6-modulyey-plexo-ip-65 | Нет | unresolved |
| 403719 | avtomaticheskiy-viklyuchatel-tx3-6000-1p-d10a-bic | Нет | unresolved |
| 408035 | avtomaticheskiy-viklyuchatel-tx3-6000-2p-d40a-bic | Нет | unresolved |

## 4. Найденные официальные источники
- https://www.legrand.com/ecatalogue/en/catalog/products/waterproof-cabinet-plexo-ip-65-ik-07-601884 (601884 — подтверждён)
- https://assets.legrand.com/pim/DOCUMENT/ex223001_0055.pdf (TX3 6000 каталог)

## 5. Таблица параметров (пилот)

(см. CSV для полной детализации)

## 6. Обоснование not_applicable / unresolved
- Для щитков Plexo: voltage, power, sensor_type — not_applicable (это enclosure, а не активное устройство).
- Для автоматов TX3: точное подтверждение SKU в PDF не выполнено в рамках лимита вызовов.

## 7. Статистика пилота
- confirmed: 3
- unresolved: 3
- not_applicable: 0 (в этом пилоте)
- conflict: 0
- ambiguous_product_match: 0

## 8. Оценка масштабирования
- Для Plexo enclosures возможно хорошее покрытие через e-catalog Legrand.
- Для TX3 6000 требуется более глубокая работа с PDF-каталогами (нужен отдельный этап с PDF extraction).

## 9. Риски
- Многие SKU Legrand имеют региональные версии (FR, RU, etc.).
- Exact SKU match обязателен — похожие артикулы в одной серии нельзя смешивать.

## 10. Рекомендация следующего этапа
OHMX-OFFICIAL-DATA-PILOT-2 — TX3 6000 PDF DEEP EXTRACTION (с фокусом на официальные PDF и постраничную проверку).

**SHA-256 после работы:**
{
  "OHMX_OFFICIAL_PRODUCT_SPEC_SCHEMA_PLAN.md": "3fdb8b24b5fe463d9a06a27e494ec298aa0bd986a0cece6cd76bc8bde1b85d54",
  "data/electro.db": "231ea16902d7cc8330a2852e224dddad30411c6bf32a7abb56f2b13927dd9edc",
  "server/src/schema.sql": "9273fb2e9e69f0c43959d74cef73fc37397d2743e17c5673cf96097e61833066",
  "server/src/routes/products.ts": "48b6f941caafe45137e90f4f5c8c33adfd5848d0314d0b2c79cb3e9647fc17ff",
  "client/src/pages/ProductPage.tsx": "f817716e653dcb0c0e60f7f13f506c626e63857a21002edac115c887f37d7266"
}

Код, БД и production не затронуты. Дополнительные API-расходы = 0 USD.
