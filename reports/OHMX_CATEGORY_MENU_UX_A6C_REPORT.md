# OHMX-CATEGORY-MENU-UX-AUDIT-A6C — MENU ORDER REVISION

**Date:** 2026-06-11T21:20+04:00  
**Workspace:** /home/art/OhmX.am  
**DB SHA:** 2dd645... (unchanged)  
**Previous:** A6B (A6B_REVISED_MENU_READY)

---

## Human Correction

> «Автоматика и управление» must be near «Щиты, автоматы и защита» — modular/DIN-rail automation belongs with panel equipment.

---

## Preflight

integrity=ok, products=5306, categories=126, series=247 — unchanged.

---

## Order Change

| # | A6B (old) | A6C (new) |
|---|-----------|-----------|
| 1 | 🔌 Розетки и выключатели | 🔌 Розетки и выключатели |
| 2 | 🛡️ Щиты, автоматы и защита | 🛡️ Щиты, автоматы и защита |
| 3 | 🔧 Кабель и монтаж | ⚙️ **Автоматика и управление** ← 9→3 |
| 4 | 🔥 Отопление | 🔧 Кабель и монтаж |
| 5 | 🌡️ Термостаты и автоматика | 🔥 Отопление |
| 6 | ❄️ Климат и вентиляция | 🌡️ Термостаты и автоматика |
| 7 | 🚿 Вода, насосы и арматура | 🚿 Вода, насосы и арматура |
| 8 | 💡 Освещение | ❄️ Климат и вентиляция |
| 9 | ⚙️ Автоматика и управление | 💡 Освещение [COLLAPSED] |
| 10 | 🏭 Промышленная электрика | 🏭 Промышленная электрика |

---

## Automation Reposition (6 cards, 95 products)

| Card | Cat IDs | Products |
|------|---------|----------|
| Реле контроля и защиты | 910023 | 18 |
| Промежуточные реле и таймеры | 910022 | 26 |
| Кнопки, индикаторы и посты управления | 910019 | 15 |
| Контрольно-измерительные приборы | 910021 | 16 |
| Частотные преобразователи | 910117 | 17 |
| Контроллеры АВР | 910020 | 3 |

**Rationale:** These are modular/DIN-rail devices used in electrical panel assembly. Position 3 (right after protection/boards) lets electricians find panel equipment in one flow: protection → automation → cable → ...

---

## Preserved

- Lighting: 1 collapsed card (102 products) ✓
- All 10 groups, 70 cards, ~5,119 products ✓
- All category IDs/slugs unchanged ✓
- No DB changes ✓
- JSON config approach ✓

---

## Artifacts

| File | Description |
|------|-------------|
| `OHMX_CATEGORY_MENU_UX_A6C_FINAL_MENU_ORDER.csv` | Final menu: 10 groups, 70 cards in order |
| `OHMX_CATEGORY_MENU_UX_A6C_AUTOMATION_REPOSITION_MAP.csv` | 6 automation cards: old→new position |
| `OHMX_CATEGORY_MENU_UX_A6C_REPORT.md` | This report |
| `OHMX_CATEGORY_MENU_UX_A6C_SUMMARY.json` | Summary |

---

## Decision: **A6C_FINAL_MENU_PLAN_READY**

## Next: A7 frontend JSON config implementation (after approval)
