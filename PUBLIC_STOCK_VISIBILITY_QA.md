# Public Stock Visibility QA

## Цель

Публичная часть OhmX.am не должна раскрывать точные остатки, складские количества или названия складов. Снаружи допустимы только:

- `availability_status`
- `availability_label`

## Проверяемые public endpoints

- `GET /api/products`
- `GET /api/products/:slug`
- `GET /api/categories/:slug`
- `GET /api/brands/:slug`
- `GET /api/search?q=...`

## Что не должно появляться в public response

- `stock`
- `available_quantity`
- `reserved_quantity`
- `quantity`
- `warehouse`
- `Комитас`
- `Араратян`
- `Гнуни`
- `Наири Зарьян`
- `Араратян 90/30`

## Quick manual check

1. Поднять локальный проект.
2. Открыть каждый endpoint выше.
3. Проверить JSON поиском по запрещённым ключам/строкам.
4. Убедиться, что в payload остались только коммерческие поля доступности:
   - `availability_status`
   - `availability_label`
5. Открыть `/admin/products` или `/api/products/by-id/:id` под admin token и убедиться, что admin-часть по-прежнему видит реальные остатки.

## CLI smoke example

```bash
curl -s http://127.0.0.1:8081/api/products | grep -E "stock|available_quantity|reserved_quantity|warehouse|Комитас|Араратян|Гнуни|Наири|90/30"
curl -s http://127.0.0.1:8081/api/search?q=devi | grep -E "stock|available_quantity|reserved_quantity|warehouse|Комитас|Араратян|Гнуни|Наири|90/30"
```

Ожидаемый результат: пустой вывод.
