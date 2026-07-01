# OHMX-CATEGORY-MENU-UX-AUDIT-A6B — LIGHTING COLLAPSE REVISION

**Date:** 2026-06-11T21:13+04:00  
**Workspace:** /home/art/OhmX.am  
**DB SHA:** 2dd645239ab40aa3bc323242855ea284bb1014d0d8cd1d3287eafb25fac2c711 (unchanged)  
**Previous checkpoint:** A6 (A6_MENU_PLAN_READY)

---

## Human Correction Applied

> «Свет и освещение» is too large. We are NOT developing lighting as a full detailed menu branch. Collapse all lighting into one folder/card: «Освещение».

**Action:** 9 lighting sub-cards → 1 single «Освещение» card.

---

## Preflight

| Check | Value |
|-------|-------|
| DB SHA | 2dd645... (unchanged) |
| Health | OK |
| Integrity | ok |
| Products | 5,306 |
| Categories | 126 |
| Series | 247 |
| Product categories | 5,318 |

---

## Lighting Collapse

| Metric | A6 (old) | A6B (new) |
|--------|----------|-----------|
| Lighting cards | 9 | **1** |
| Lighting categories mapped | 9 | 9 (all preserved) |
| Lighting products covered | 102 | 102 (same) |

### Collapsed categories

| ID | Old Card Name | Products |
|----|---------------|----------|
| 910034 | Лампы и источники света | 33 |
| 910035 | Люстры | 3 |
| 910032 | Бра | 22 |
| 910037 | Потолочные светильники | 1 |
| 910039 | Точечные светильники | 6 |
| 910038 | Торшеры | 1 |
| 910033 | Влагозащищённые светильники | 1 |
| 910031 | Аварийное и эвакуационное освещение | 20 |
| 910036 | Офисное и промышленное освещение | 15 |

Все 9 категорий → одна карточка «Освещение» [910004] (102 продукта).

---

## Revised Menu (priority order)

| # | Группа | Карточек | Приоритет |
|---|--------|----------|-----------|
| 1 | 🔌 Розетки и выключатели | 11 | Уже ОК |
| 2 | 🛡️ Щиты, автоматы и защита | 11 | Высокий |
| 3 | 🔧 Кабель и монтаж | 9 | Высокий |
| 4 | 🔥 Отопление | 11 | Высокий |
| 5 | 🌡️ Термостаты и автоматика HVAC | 4 | Высокий |
| 6 | ❄️ Климат и вентиляция | 3 | Средний |
| 7 | 🚿 Вода, насосы и арматура | 9 | Средний/высокий |
| 8 | 💡 Освещение | **1** | **Низкий (collapsed)** |
| 9 | ⚙️ Автоматика и управление | 6 | Для специалистов |
| 10 | 🏭 Промышленная электрика | 5 | Для специалистов |

**Итого: 10 групп, 70 карточек, ~5,119 продуктов**

---

## Key Changes from A6

- ❌ Удалены 9 детальных карточек освещения
- ✅ Добавлена 1 свёрнутая карточка «Освещение»
- ✅ Порядок групп пересортирован по бизнес-приоритету
- ✅ Все category ID/slug сохранены (SEO safe)
- ✅ Термостаты по-прежнему объединены
- ✅ Промышленная электрика отдельно от бытовой
- ✅ Реализация: JSON config (нулевой риск для БД)

---

## Artifacts

| File | Description |
|------|-------------|
| `OHMX_CATEGORY_MENU_UX_A6B_REVISED_MENU.csv` | Revised menu: 10 групп, 70 карточек |
| `OHMX_CATEGORY_MENU_UX_A6B_LIGHTING_COLLAPSE_MAP.csv` | Mapping: 9 old → 1 new lighting card |
| `OHMX_CATEGORY_MENU_UX_A6B_REPORT.md` | This report |
| `OHMX_CATEGORY_MENU_UX_A6B_SUMMARY.json` | Machine-readable summary |

All in `/home/art/OhmX.am/reports/`.

---

## Changes

| Scope | Changed? |
|-------|----------|
| DB | No |
| Source code | No (reports only) |
| Production | No |
| Deploy performed | No |

---

## Decision: **A6B_REVISED_MENU_READY**

## Next Recommended Stage

A7 — frontend JSON config implementation (после approval).
