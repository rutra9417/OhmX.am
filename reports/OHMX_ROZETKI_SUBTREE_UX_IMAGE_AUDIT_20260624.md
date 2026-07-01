# OHMX rozetki subtree UX/image audit — 2026-06-24

Scope: read-only audit for `Розетки и выключатели` subtree after screenshot issue. No code/DB/backend/assets changes in this audit step.

## Summary
- audited routes/categories: 20
- likely UX mismatches: 16
- categories without category image_url: 2

## Table
| path | slug | products | children | series | image? | current UI likely | expected | mismatch | noisy series examples |
|---|---|---:|---:|---:|---|---|---|---|---|
| Розетки и выключатели | `rozetki-i-vyklyuchateli` | 1675 | 6 | 42 | NO | series-first root | series-first landing |  | Электроустановочные изделия (48); Специальные предложения (19); Celiane белый (15); Celiane слоновая кость (12); Cariva слоновая кость (7) |
| Розетки и выключатели / Лицевые панели и клавиши | `rozetki-i-vyklyuchateli-litsevye-paneli-i-klavishi` | 267 | 0 | 8 | yes | series cards via generic fallback | product list | YES | Celiane белый (15); Celiane слоновая кость (12); Celiane титан (6); Celiane графит (1) |
| Розетки и выключатели / Механизмы | `rozetki-i-vyklyuchateli-mehanizmy` | 796 | 13 | 31 | yes | series-first forced by current patch | series-first landing |  | Электроустановочные изделия (40); Специальные предложения (7); Cariva слоновая кость (6); Legrand: Общие механизмы и аксессуары (6); Quteo/Forix серый (4) |
| Розетки и выключатели / Механизмы / Влагозащищенные и накладные выключатели | `rozetki-i-vyklyuchateli-mehanizmy-vlagozaschischennye-i-nakladnye-vyklyuchateli` | 37 | 0 | 5 | yes | series cards via generic fallback | product list | YES | Quteo/Forix серый (4); Электроустановочные изделия (3) |
| Розетки и выключатели / Механизмы / Влагозащищенные и накладные розетки | `rozetki-i-vyklyuchateli-mehanizmy-vlagozaschischennye-i-nakladnye-rozetki` | 37 | 0 | 6 | yes | series cards via generic fallback | product list | YES | Специальные предложения (1) |
| Розетки и выключатели / Механизмы / Выводы кабеля | `rozetki-i-vyklyuchateli-mehanizmy-vyvody-kabelya` | 7 | 0 | 6 | yes | series cards via generic fallback | product list | YES |  |
| Розетки и выключатели / Механизмы / Выключатели и кнопки | `rozetki-i-vyklyuchateli-mehanizmy-vyklyuchateli-i-knopki` | 294 | 0 | 24 | yes | series cards via generic fallback | product list | YES | Электроустановочные изделия (23); Cariva слоновая кость (6); Legrand: Общие механизмы и аксессуары (4); Cariva белый (3); Quteo/Forix слоновая кость (3) |
| Розетки и выключатели / Механизмы / Датчики движения и присутствия | `rozetki-i-vyklyuchateli-mehanizmy-datchiki-dvizheniya-i-prisutstviya` | 2 | 0 | 1 | yes | product list | product list |  |  |
| Розетки и выключатели / Механизмы / Диммеры и светорегуляторы | `rozetki-i-vyklyuchateli-mehanizmy-dimmery-i-svetoregulyatory` | 19 | 0 | 9 | yes | series cards via generic fallback | product list | YES | Legrand: Общие механизмы и аксессуары (1); Специальные предложения (1) |
| Розетки и выключатели / Механизмы / Прочие механизмы | `rozetki-i-vyklyuchateli-mehanizmy-prochie-mehanizmy` | 29 | 0 | 8 | yes | series cards via generic fallback | product list | YES | Электроустановочные изделия (7) |
| Розетки и выключатели / Механизмы / Регуляторы вентилятора | `rozetki-i-vyklyuchateli-mehanizmy-regulyatory-ventilyatora` | 6 | 0 | 1 | yes | product list | product list |  |  |
| Розетки и выключатели / Механизмы / Розетки с USB | `rozetki-i-vyklyuchateli-mehanizmy-rozetki-s-usb` | 47 | 0 | 12 | yes | series cards via generic fallback | product list | YES | Электроустановочные изделия (1); Suno алюминий (1); Suno белый (1); Suno слоновая кость (1) |
| Розетки и выключатели / Механизмы / Сервисные и гостиничные механизмы | `rozetki-i-vyklyuchateli-mehanizmy-servisnye-i-gostinichnye-mehanizmy` | 18 | 0 | 5 | yes | series cards via generic fallback | product list | YES | Электроустановочные изделия (1) |
| Розетки и выключатели / Механизмы / Силовые розетки | `rozetki-i-vyklyuchateli-mehanizmy-silovye-rozetki` | 142 | 0 | 17 | yes | series cards via generic fallback | product list | YES | Специальные предложения (4); Электроустановочные изделия (1); Главная (1); Legrand: Общие механизмы и аксессуары (1) |
| Розетки и выключатели / Механизмы / Слаботочные и мультимедийные розетки | `rozetki-i-vyklyuchateli-mehanizmy-slabotochnye-i-multimediynye-rozetki` | 152 | 0 | 19 | yes | series cards via generic fallback | product list | YES | Niloe Step алюминий (3); Электроустановочные изделия (3); Специальные предложения (1); Quteo/Forix белый (1) |
| Розетки и выключатели / Механизмы / Термостаты | `rozetki-i-vyklyuchateli-mehanizmy-termostaty` | 6 | 0 | 2 | yes | series cards via generic fallback | product list | YES | Электроустановочные изделия (1) |
| Розетки и выключатели / Монтажные коробки | `montazhnye-korobki` | 12 | 0 | 4 | NO | series cards via generic fallback | product list | YES | Специальные предложения (6); Legrand: Общие механизмы и аксессуары (1); Электроустановочные изделия (1) |
| Розетки и выключатели / Монтажные коробки, суппорты и аксессуары | `rozetki-i-vyklyuchateli-montazhnye-korobki-supporty-i-aksessuary` | 89 | 0 | 18 | yes | series cards via generic fallback | product list | YES | Специальные предложения (12); Электроустановочные изделия (5); Разное (1); Suno слоновая кость (1); Legrand: Общие механизмы и аксессуары (1) |
| Розетки и выключатели / Рамки | `rozetki-i-vyklyuchateli-ramki` | 464 | 0 | 17 | yes | series cards via generic fallback | product list | YES | Электроустановочные изделия (3); Cariva слоновая кость (1); Action (1) |
| Розетки и выключатели / Удлинители и многорозеточные блоки | `rozetki-i-vyklyuchateli-udliniteli-i-mnogorozetochnye-bloki` | 59 | 0 | 2 | yes | series cards via generic fallback | product list | YES | Главная (1) |

## Recommendation
- Restrict series-first cards to approved landing routes only: `rozetki-i-vyklyuchateli` and `rozetki-i-vyklyuchateli-mehanizmy`.
- For all deeper functional leaves under `Механизмы` (`Силовые розетки`, `Выключатели и кнопки`, etc.), show product list first, not series cards.
- Keep series as filters on those leaves, not primary landing cards.
- For every category/subcategory card in this subtree, require a real image_url or curated static image map; avoid initials-only cards for customer-facing navigation.
- Fix series image mapping so mechanism landing series cards get `getSeriesCoverImage()` even when the API filter metadata is used.
