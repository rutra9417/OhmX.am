# A6 — Data Model Implementation Options

## Goal
Add a customer-friendly menu navigation layer without breaking existing category tree, SEO slugs, or product URLs.

---

## Option 1: JSON Config File (рекомендуется для старта)

**Механизм:** Статический JSON-файл в репозитории (`public/menu/household-menu.json` или `src/config/menu.ts`), который фронтенд читает при сборке. Файл описывает группы и карточки со ссылками на реальные category slug'и.

```json
{
  "groups": [
    {
      "name": "Щиты, автоматы и защита",
      "slug": "shchity-avtomaty-zashchita",
      "icon": "🛡️",
      "cards": [
        {
          "name": "Автоматические выключатели",
          "link": "/catalog/avtomaticheskie-vyklyuchateli"
        }
      ]
    }
  ]
}
```

| Критерий | Оценка |
|----------|--------|
| Риск | **Минимальный** — не трогает БД, не меняет URL |
| Сложность | **Низкая** — правка фронтенда, menu компонент читает JSON |
| SEO | **Без влияния** — category slug'и не меняются |
| Rollback | `git revert` одного файла |
| Гибкость | Можно A/B тестировать, менять иконки, порядок, названия |

---

## Option 2: Таблица `menu_groups` (правильное долгосрочное решение)

**Механизм:** Новая таблица в БД:

```sql
CREATE TABLE menu_groups (
    id INTEGER PRIMARY KEY,
    name_ru TEXT NOT NULL,
    name_hy TEXT,
    slug TEXT UNIQUE NOT NULL,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE menu_group_categories (
    menu_group_id INTEGER REFERENCES menu_groups(id),
    category_id INTEGER REFERENCES categories(id),
    card_name_ru TEXT,
    card_slug TEXT,
    sort_order INTEGER DEFAULT 0,
    PRIMARY KEY (menu_group_id, category_id)
);
```

| Критерий | Оценка |
|----------|--------|
| Риск | **Низкий** — новые таблицы, не трогает существующие |
| Сложность | **Средняя** — миграция БД + API endpoint + админка (опционально) + фронтенд |
| SEO | **Без влияния** — category slug'и не меняются |
| Rollback | Удалить таблицы, откатить миграцию |
| Гибкость | Максимальная — можно править через админку без деплоя |

---

## Option 3: Таблица `category_menu_aliases`

**Механизм:** Добавить алиасы/переименования для существующих категорий в контексте меню:

```sql
CREATE TABLE category_menu_aliases (
    category_id INTEGER REFERENCES categories(id),
    menu_name_ru TEXT NOT NULL,  -- отображаемое в меню имя
    menu_group TEXT,             -- к какой группе меню относится
    menu_icon TEXT,
    menu_sort INTEGER DEFAULT 0,
    PRIMARY KEY (category_id)
);
```

| Критерий | Оценка |
|----------|--------|
| Риск | **Низкий** — отдельная таблица |
| Сложность | **Низкая-средняя** — проще чем menu_groups |
| SEO | **Без влияния** — оригинальные slug'и на месте |
| Rollback | Удалить таблицу |
| Ограничения | Каждая категория в одной группе (one-to-one), нет карточек с несколькими категориями |

---

## Option 4: Изменение `categories.parent_id` и `categories.name_ru` (НЕ РЕКОМЕНДУЕТСЯ)

**Механизм:** Физически перестроить дерево категорий.

| Критерий | Оценка |
|----------|--------|
| Риск | **КРИТИЧЕСКИЙ** — ломает breadcrumbs, URL, SEO, API |
| Сложность | **Высокая** — сложная миграция, редиректы, переиндексация |
| SEO | **Катастрофический** — все URL меняются, нужны 301 редиректы |
| Rollback | Очень сложный — нужно восстанавливать бэкап БД |

---

## Рекомендация

**Фаза 1 (быстрый старт):** Option 1 — JSON config file. Можно запустить за 1-2 дня, нулевой риск для БД и SEO, легко откатить.

**Фаза 2 (долгосрочно):** Option 2 — `menu_groups` таблица. Когда меню устоится, перенести в БД для управления через админку.

**Не рекомендуется:** Option 4 — перестройка дерева категорий. Слишком рискованно для SEO.
