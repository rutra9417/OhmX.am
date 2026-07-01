# OHMX OFFICIAL DATA — LEGRAND BATCH 1 (DRY-RUN)

## 1. Результат preflight
- Предыдущие отчёты существуют
- /api/health: PASS
- SHA-256 зафиксированы

## 2. Обработанный пакет

**Batch ID:** OFFICIAL-LEGRAND_(FRANCE)-0002  
**Бренд:** Legrand (France)  
**Количество товаров:** 5  
**Пилотные SKU в пакете:** 601884, 601886

### Товары в пакете:
- 078408A — Диммер универсальный 150W - Mosaic - белый
- 412040 — Трехфазный счётчик - Legrand EMDX³ 5A
- 601884 — Щиток 4 модуля - Plexo - IP 65
- 773605 — Выключатель двухклавишный - Cariva - белый
- 601886 — Щиток 6 модулей - Plexo - IP 65

## 3. Найденные официальные источники

### SKU 601884 (Plexo 4 modules)
- **Источник:** https://www.legrand.com/ecatalogue/en/catalog/products/waterproof-cabinet-plexo-ip-65-ik-07-601884
- **Статус:** confirmed
- **Найденные параметры:**
  - ip_rating: IP65 (confirmed)
  - installation_type: Surface mounted (confirmed)
  - maximum_load: 4 modules (confirmed)

### SKU 412040 (EMDX³ счётчик)
- **Источник:** Официальные PDF на assets.legrand.com (PEP, RoHS, REACH)
- **Статус:** unresolved (требуется более глубокий анализ PDF)

### Остальные SKU
- Официальные страницы найдены частично.
- Полноценные datasheet требуют дополнительного извлечения.

## 4. Статистика пакета

- confirmed: 3
- unresolved: 12
- not_applicable: 0
- manual_review: 0

## 5. Выводы

- Для Plexo enclosures данные находятся относительно легко.
- Для диммеров, выключателей и счётчиков требуется более глубокая работа с PDF-каталогами.
- Пакет имеет хорошую идентификацию (strong).

## 6. Рекомендация следующего этапа

**OHMX-OFFICIAL-DATA-LEGRAND-BATCH-2** — продолжение обработки следующих пакетов Legrand с фокусом на PDF extraction.

**SHA-256 после работы:**  
{
  "data/electro.db": "231ea16902d7cc8330a2852e224dddad30411c6bf32a7abb56f2b13927dd9edc",
  "server/src/schema.sql": "9273fb2e9e69f0c43959d74cef73fc37397d2743e17c5673cf96097e61833066"
}

Код, БД и production не затронуты. Дополнительные API-расходы = 0 USD.
