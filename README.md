# OhmX.am (local prototype)

Локальный PWA-прототип интернет-магазина OhmX.am для продажи электрооборудования, отопления, охлаждения, гидравлики, автоматики, UPS и запчастей.

> Current active local workspace: `/home/art/OhmX.am`. Use this path for local development, imports, backups, builds, and verification.

## Что это

- **Локальный прототип**, без связи с рабочей 1C и production-сайтом.
- **Mobile-first PWA** в тёмной инженерной теме.
- Frontend: **React + TypeScript + Vite + Tailwind CSS**
- Backend: **Node.js + Express + TypeScript**
- DB: **SQLite**
- Uploads: локально в `storage/images` и `storage/docs`
- Каталог строится по схеме: **Категория → Подкатегория → Фильтры → Бренд → Товар**
- Бренд используется как фильтр, а не как верхний уровень каталога

## Структура

- Активная база SQLite по умолчанию: `/home/art/OhmX.am/data/electro.db`
- Путь к БД можно переопределить через `.env` → `DB_PATH`, иначе backend и admin API используют один и тот же файл `./data/electro.db`
- Документы: `storage/docs`
- Изображения: `storage/images`
- CSV template: `/home/art/OhmX.am/data/imports/templates/ohmx-products-template.csv`
- Demo CSV: `/home/art/OhmX.am/data/imports/examples/ohmx-products-demo-3.csv`
- Import logs / uploaded import files: `/home/art/OhmX.am/data/imports/logs/`

## Установка зависимостей

```bash
cd /home/art/OhmX.am
npm install
```

## Запуск

```bash
cd /home/art/OhmX.am
npm run dev
```

`npm run dev` не сбрасывает и не пересоздаёт каталог автоматически. Сервер делает auto-seed только если SQLite-файл отсутствует или повреждён/слишком мал.

Runtime path note: backend path resolution currently assumes the server process runs with `cwd=/home/art/OhmX.am/server`, which is what the workspace scripts (`npm run dev -w server`, `npm run start -w server`, root `npm run start`) do. Do not start `node server/dist/server.js` from the repository root until runtime path logic is refactored.

Если нужен раздельный запуск:

```bash
cd /home/art/OhmX.am/server
npm install
npm run dev
```

Во втором терминале:

```bash
cd /home/art/OhmX.am/client
npm install
npm run dev
```

## Адреса

- Frontend: http://localhost:5173
- Backend: http://localhost:8081/api/health
- Admin: http://localhost:5173/admin

## Dev ports

- Frontend default: `5173`
- Backend default: `8081`
- If `5173` is busy, use `5176` temporarily

Диагностика:

```bash
ss -ltnp | grep -E ':5173|:5176|:8081' || true
```

Ничего не убивать автоматически — сначала посмотреть, какой процесс уже держит порт.

## Демо-логин

- Логин: `admin`
- Password: берётся из `.env`
- Для локального прототипа используется `ADMIN_PASSWORD` из `.env`
- Для production замените это на нормальную авторизацию

## Seed

```bash
cd /home/art/OhmX.am
npm run seed
```

`npm run seed` теперь безопасный: он выполнится только на пустой базе. Если в SQLite уже есть данные, команда остановится и предложит использовать явный destructive-reset.

Seed создаёт:
- категории/подкатегории
- бренды
- склады
- минимум 20 демо-товаров
- характеристики
- placeholder-изображения
- placeholder-документы PDF
- базовые серии брендов при CSV-импорте или ручном создании

### Явный destructive reset

```bash
cd /home/art/OhmX.am
npm run db:reset
```

`npm run db:reset` намеренно destructive: полностью пересобирает demo-данные в SQLite и должен использоваться только осознанно.

## Build

```bash
cd /home/art/OhmX.am
npm run build
```

## Локальная админка

Поддерживается:
- создание категорий
- создание брендов
- создание серий
- создание и редактирование товаров
- задание характеристик товара
- задание остатков по складам
- загрузка фото и документов
- локальный CSV import

Важно:
- `/admin/*` использует отдельный admin layout без public bottom nav, без floating cart и без клиентской mobile navigation
- public `BottomNav` и `FloatingCartButton` показываются только на mobile/tablet small viewport (`<1024px`)
- на desktop (`>=1024px`) public pages идут без mobile bottom padding и без floating cart overlay
- точные остатки (`quantity`, `reserved_quantity`, `available_quantity`, stock by warehouse) видны только в `/admin/*`
- публичный сайт показывает только коммерческий статус: `Доступно к заказу` / `Уточнить наличие`
- CSV import не должен автоматически превращать новые root-категории в public root cards
- QA test records лучше держать скрытыми (`is_active=0`), а не смешивать с реальным каталогом

## CSV import

Где лежат рабочие файлы:

- UI template download → `data/imports/templates/ohmx-products-template.csv`
- Demo example → `data/imports/examples/ohmx-products-demo-3.csv`
- Реальный CSV удобно класть в `data/imports/` или рядом в отдельную рабочую папку, но перед apply всегда делайте backup БД
- Загруженные через admin UI import-файлы и артефакты попадают в `data/imports/logs/`

Как работать через UI:

1. Откройте `/admin/import`
2. Нажмите `Скачать CSV template`
3. Подготовьте CSV по шаблону
4. Загрузите файл и сначала нажмите `Preview / Dry run`
5. Убедитесь, что preview показывает ожидаемые create/update/errors
6. Только после этого нажимайте `Импортировать`

Правило dry-run:

- Пока не нажата кнопка `Импортировать`, база **не меняется**
- `Preview / Dry run` не пишет import logs и не создаёт/не обновляет товары

Поддерживаемые поля MVP:
- `sku` **(обязательное)**
- `name_ru` **(обязательное)**
- `brand` **(обязательное)**
- `series`
- `category_level_1` **(обязательное)**
- `category_level_2`
- `category_level_3`
- `price_amd`
- `currency`
- `stock_total`
- `stock_komitas`
- `stock_araratyan`
- `stock_gnuni`
- `stock_nairi_zaryan`
- `stock_araratyan_90_30`
- `unit`
- `short_description_ru`
- `description_ru`
- `image_1`
- `document_1_name`
- `document_1_type`
- `document_1_url`
- `active`

### Нормализация source CSV перед import

Если поставщик или старый export приходит не в формате `ohmx-products-template.csv`, сначала прогоняйте его через normalizer:

```bash
cd /home/art/OhmX.am
npm run import:normalize -- \
  --input data/imports/examples/electro-source-sample.csv \
  --output data/imports/examples/electro-source-sample.normalized.csv
```

Если нужно временно подменить rules без редактирования default JSON:

```bash
npm run import:normalize -- \
  --input path/to/source.csv \
  --output path/to/normalized.csv \
  --mapping path/to/custom-category-rules.json
```

Что делает normalizer:
- принимает source CSV со свободными/русскими header aliases (`Артикул`, `Наименование`, `Бренд`, `Категория`, `Цена`, `Единица измерения`, `Остаток` и т.д.)
- конвертирует его в шаблон `ohmx-products-template.csv`
- пытается промаппить source category в `category_level_1..3` по `data/imports/templates/category-mapping.rules.json` (рабочая JSON-версия правил из `OHMX_CATEGORY_MAPPING.md`)
- если складские колонки не разнесены по точкам, кладёт общий `Остаток` в `stock_komitas` как безопасный fallback для preview
- рядом пишет JSON report с количеством unmapped categories, missing SKU/name/brand, unknown source headers и mapping status

Артефакты примера:
- source sample: `data/imports/examples/electro-source-sample.csv`
- normalized output: `data/imports/examples/electro-source-sample.normalized.csv`
- normalization report: `data/imports/examples/electro-source-sample.normalized.report.json`
- editable mapping rules: `data/imports/templates/category-mapping.rules.json`

Перед первой настройкой mapping удобно сначала вытащить список source categories и их частоту:

```bash
cd /home/art/OhmX.am
npm run import:categories -- \
  --input data/imports/examples/electro-source-sample.csv \
  --output data/imports/examples/electro-source-sample.categories.json
```

Безопасный workflow:
1. source CSV → `npm run import:categories`
2. по `*.categories.json` обновить `data/imports/templates/category-mapping.rules.json`
3. source CSV → `npm run import:normalize`
4. посмотреть `.report.json` и unmapped categories
5. только потом грузить normalized CSV в `/admin/import` → `Preview / Dry run`
6. после чистого preview делать backup и `Импортировать`

Что делает import:
- создаёт или обновляет товар по `sku`
- при совпадении `sku` обновляет существующий товар, а не создаёт дубль
- может создавать отсутствующие бренды, категории и серии, если включены соответствующие флаги
- обновляет цену, описание, активность и остатки по складам
- может прикрепить первый image URL и первый документ URL
- import logs смотрятся в `/admin/import`

Backup перед import:

```bash
cd /home/art/OhmX.am
mkdir -p backups
cp -v data/electro.db "backups/electro_before_import_$(date +%Y-%m-%d_%H-%M).db"
```

## Health check

```bash
curl http://localhost:8081/api/health
```

## Future 1C sync

Принцип будущей синхронизации:

`1С → регулярная выгрузка JSON/CSV/XLSX/API → backend магазина → SQLite/PostgreSQL → frontend`

Важно:
- сайт не пишет обратно в 1С
- 1С является **source of truth** для артикула, остатков, цен и складов
- товар связывается по `sku`
- если `sku` уже существует, обновлять цену/остаток/название
- если `sku` новый, создавать товар в статусе `draft` или `inactive`

## Безопасность

- backend слушает только локально
- CORS ограничен localhost frontend
- admin password хранится в `.env`
- uploads ограничены по типам и размеру
- загруженные файлы не исполняются
- публичные API `/api/products`, `/api/products/:slug`, `/api/brands/:slug`, `/api/categories/:slug`, `/api/search` не должны отдавать точные складские остатки; наружу отдаётся только availability status
- ручной regression checklist по этой теме лежит в `PUBLIC_STOCK_VISIBILITY_QA.md`
