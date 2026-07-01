# OhmX.am — Handoff for ChatGPT

## 1. Краткое описание проекта
OhmX.am — локальный first PWA/интернет-магазин инженерного и электротехнического оборудования.

Проект создаётся для:
- B2B/B2C продаж инженерного оборудования
- быстрого подбора товаров по категориям, брендам, сериям и техническим параметрам
- мобильного сценария использования на объекте и в поле

Основная цель сайта:
- помочь пользователю быстро найти нужный товар, серию или систему
- поддержать каталог, фильтры, карточки товаров и инженерные калькуляторы
- дать локальный, быстрый, понятный UI с инженерной логикой каталога

Стиль и качество:
- mobile-first
- app-like интерфейс
- чистый, плотный, современный, инженерный
- маленькие, обратимые изменения
- публичная часть не должна показывать лишнюю служебную информацию, особенно точные складские остатки

## 2. Текущее состояние
Уже есть:
- React + TypeScript + Vite frontend
- Node/Express/TypeScript backend
- SQLite база каталога
- каталог, карточки, страницы брендов, товаров, инструментов
- калькуляторы и инженерные подборы
- визуальная система с повторяемыми компонентами
- localStorage persistence для части flow
- API calls к backend

Рабочие страницы/секции:
- HomePage
- Catalog pages / CategoryPage
- Brand pages
- Product pages
- Tools page
- Power calculator
- Warm floor calculator
- Cart / Profile / Auth / Contacts

Что стабильно:
- локальный dev server
- backend health
- client build
- часть category/menu UX
- часть calculator flows

Черновое состояние:
- taxonomy/series-first logic продолжает эволюционировать
- есть свежие audit/report artifacts
- некоторые flows ещё требуют browser QA

## 3. Стек и структура
Технологии:
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Zustand
- Node.js
- Express
- SQLite

Ключевые файлы:
- client/src/pages/ — страницы
- client/src/components/ — UI-компоненты
- client/src/data/ — локальные mappings/data
- client/src/styles/index.css — стили
- client/src/store/ — глобальное состояние
- client/src/features/ — feature-модули
- server/src/ — backend
- data/electro.db — SQLite
- reports/ — отчёты
- .ai/ — state, handoff, changelog

Локальный запуск:
- из /home/art/OhmX.am
- `npm run dev`

Команды:
- `npm run build`
- `npm run start`
- `npm run serve:prod`
- `npm run seed`
- `npm run db:reset`
- `npm run test`
- `npm run lint`

## 4. Дизайн и визуальная система
Визуальный стиль:
- тёмная инженерная тема
- rounded cards / panels
- приглушённые borders и muted text
- mobile-first
- плотные, понятные карточки

Повторяемые компоненты:
- CategoryCard
- SeriesCard
- PublicCategoryCard
- CalculatorSummaryCard
- CalculatorDocumentCard
- ProductRecommendationCard
- Breadcrumbs

Что важно сохранить:
- мобильную плотность и читаемость
- единый стиль карточек и панелей
- инженерный, не «маркетинговый» тон
- local series images / representative images where available

## 5. Контент
Готово:
- заголовки каталогов, калькуляторов, инструментов
- public menu labels
- breadcrumbs
- product/brand/series names из DB
- intent/contact copy
- audit/report docs

Временное:
- часть texts в калькуляторах и подборах
- часть category/series descriptions
- некоторые report docs — рабочие артефакты, не user-facing content

Язык и тон:
- предпочтителен русский
- технический, ясный, без лишней маркетинговости
- терминология должна соответствовать инженерной/каталоговой логике

## 6. Что запланировано дальше
Ближайшее:
- продолжить таксономический аудит категорий
- уточнить, где нужен series-first UX
- улучшить category/series image mapping
- проверить calculator flows с add-to-cart/back navigation

Среднесрочное:
- расширить catalog/filter logic там, где оправдано
- улучшить public menu / mobile catalog navigation
- навести порядок в series normalization
- уменьшить шум от noisy categories и internal labels

Приоритеты:
- не ломать текущий рабочий каталог
- не трогать production без явного разрешения
- сначала audit/preview, потом точечная реализация

## 7. Что осталось сделать
Верстка:
- довести отдельные category/series screens
- проверить mobile spacing

Дизайн:
- стандартизировать images для series cards
- проверить fallback-изображения и noisy labels

Контент:
- вычистить служебные/временные тексты
- нормализовать описания категорий

Адаптивность:
- проверить mobile UX на каталоге и калькуляторах

SEO:
- проверить canonical titles/descriptions

Производительность:
- следить за bundle size
- аккуратно использовать изображения

Доступность:
- проверить keyboard nav, labels, contrast

Формы/интеграции:
- калькуляторы и e-mail flows
- cart persistence

Баги:
- state reset after navigation in some flows
- category branching where series-first leaks into leaf categories

Рефакторинг:
- отделить generalized catalog logic от special-case series-first logic
- reduce duplication between calculators and recommendation UIs

## 8. Известные проблемы и риски
- calculator flows can lose runtime state unless persisted
- category logic can over-apply series-first UX to leaf categories
- some categories still need manual review
- multiple working docs and audit artifacts in repo root
- localStorage draft persistence may need uniform handling

## 9. Инструкции для следующего ассистента
Как продолжать:
- сначала читать .ai state files and AGENTS.md
- потом inspect relevant source files
- work read-only first, then patch only narrow targets
- keep browser verification for user-visible changes
- avoid touching production/system files unless explicitly authorized

Какие файлы изучить сначала:
- AGENTS.md
- .ai/PROJECT_STATE.yaml
- .ai/HANDOFF.md
- .ai/AGENT_PROTOCOL.md
- client/src/pages/HomePage.tsx
- client/src/pages/CategoryPage.tsx
- client/src/components/SeriesCard.tsx
- client/src/components/CategoryCard.tsx
- client/src/data/publicMenu.ts
- client/src/data/seriesImages.ts
- client/src/styles/index.css
- client/src/pages/PowerCalculatorPage.tsx
- client/src/features/warmFloor/store/useWarmFloorStore.ts

Какие решения уже приняты:
- series-first UX should be scoped, not global
- leaf categories should remain product-first
- local images are preferred for series cards
- root public menu should stay canonical and clean

Какие предположения нельзя делать:
- do not assume tailnet URL is available automatically
- do not assume all categories should use series-first
- do not assume build/test/deploy are allowed
- do not assume user wants DB or backend changes

Какие вопросы уточнять у владельца проекта:
- which categories should be series-first
- whether a new image asset mapping is approved
- whether Tailnet/public verification is required for the next step
- whether any database or production change is allowed

## 10. Желательный формат дальнейших заданий
Лучший формат:
- exact goal
- scope boundaries
- allowed files
- forbidden files
- read-only vs patch
- whether browser QA is required
- whether build/test is allowed
- expected output paths

Критерии готовности:
- desired UI/UX behavior is verified
- code changes are minimal and confined
- build passes if allowed
- no unintended files touched

Что прикладывать:
- exact route/slug
- screenshots if visual
- DB rows or query results if needed
- expected vs actual behavior
- output files or report format

Как проверять результат:
- browser snapshot / visual check
- curl/health check
- git diff / git status
- build if allowed

## Executive summary
Сделано:
- проект локально изучен по state files
- известно, что это React/TS/Vite/Express/SQLite engineering catalog store
- зафиксированы правила: mobile-first, local-first, small reversible changes

Сейчас в работе:
- catalogue/taxonomy refinement
- calculator state continuity
- series-first scoping and image mapping

Осталось:
- clean up category/series UX
- continue visual/data audits
- resolve remaining flow continuity issues

Главные приоритеты:
- keep catalog stable
- preserve mobile UX
- avoid production/DB changes unless approved

Что нужно от владельца проекта:
- approval for DB/production work
- clarification on which categories are truly series-first
- confirmation of any new image/map strategy
- whether Tailnet/public verification is required
