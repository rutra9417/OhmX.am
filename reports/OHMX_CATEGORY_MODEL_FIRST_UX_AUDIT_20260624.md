# OHMX Category Model-First UX Audit — 2026-06-24

## Executive summary

Audited 125 active/public categories with products in `/home/art/OhmX.am/data/electro.db`.

Results:
- STRONG series-first candidates: 5
- POSSIBLE series-first candidates: 5
- KEEP CURRENT category-first: 88
- DATA CLEANUP needed before UX change: 27

Bottom line: `Розетки и выключатели` is the clearest strong pattern. The closest neighbors are other large electrical/HVAC branches with many real series, but several of them still have enough noise or mixed taxonomy that they need cleanup or manual review before a series-first landing can be made safe.

## Reference logic summary

Current frontend implementation is centered in:
- `client/src/pages/CategoryPage.tsx`
- `client/src/components/SeriesCard.tsx`
- `client/src/data/seriesImages.ts`
- `client/src/styles/index.css`

Observed logic for `rozetki-i-vyklyuchateli`:
- root landing swaps category-tree cards for series/model cards;
- root series set comes from product `series_id` / technical metadata, then is merged with curated showcase definitions;
- root-only noise is filtered out with explicit rules for `Главная`, `Разное`, `Специальные предложения`, frames, mechanisms, panels, supports, accessories, and finish/color suffixes;
- images prefer local curated series art from `seriesImages.ts`, then representative product `cover_image`, then fallback initials in `SeriesCard`;
- counts are series-product counts shown as `N товаров`;
- click-through uses `/catalog/rozetki-i-vyklyuchateli?series=<slug>&seriesId=<ids>` so the next screen is series-filtered products, with related category links for the chosen series.

## Audited categories table

| id | slug | name | products | brands | series | children | class |
|---:|---|---|---:|---:|---:|---:|---|
| 910005 | rozetki-i-vyklyuchateli | Розетки и выключатели | 1675 | 2 | 42 | 6 | STRONG SERIES-FIRST CANDIDATE |
| 910007 | elektrika-i-schitovoe-oborudovanie | Электрика и щитовое оборудование | 1450 | 6 | 21 | 8 | STRONG SERIES-FIRST CANDIDATE |
| 910001 | hvac-i-teplosnabzhenie | HVAC и теплоснабжение | 1095 | 21 | 32 | 10 | STRONG SERIES-FIRST CANDIDATE |
| 910051 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita | Автоматы и защита | 813 | 2 | 11 | 8 | STRONG SERIES-FIRST CANDIDATE |
| 910041 | rozetki-i-vyklyuchateli-mehanizmy | Механизмы | 796 | 2 | 31 | 13 | STRONG SERIES-FIRST CANDIDATE |
| 910040 | rozetki-i-vyklyuchateli-litsevye-paneli-i-klavishi | Лицевые панели и клавиши | 267 | 1 | 8 | 0 | POSSIBLE SERIES-FIRST CANDIDATE |
| 910008 | elektricheskoe-otoplenie | Электрическое отопление | 242 | 9 | 8 | 5 | POSSIBLE SERIES-FIRST CANDIDATE |
| 910006 | truboprovodnaya-armatura-i-gidravlika | Трубопроводная арматура и гидравлика | 202 | 6 | 8 | 6 | POSSIBLE SERIES-FIRST CANDIDATE |
| 910009 | hvac-i-teplosnabzhenie-avtomatika-hvac | Автоматика HVAC | 173 | 6 | 16 | 4 | POSSIBLE SERIES-FIRST CANDIDATE |
| 910004 | osveschenie | Освещение | 102 | 5 | 14 | 9 | POSSIBLE SERIES-FIRST CANDIDATE |
| 910043 | rozetki-i-vyklyuchateli-ramki | Рамки | 464 | 1 | 17 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910003 | kabel-kabel-kanaly-i-montazh | Кабель, кабель-каналы и монтаж | 381 | 6 | 8 | 9 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910056 | elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy | Щиты, шкафы и боксы | 259 | 1 | 6 | 4 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910012 | hvac-i-teplosnabzhenie-konditsionirovanie-i-ventilyatsiya | Кондиционирование и вентиляция | 243 | 9 | 7 | 2 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910069 | hvac-i-teplosnabzhenie-konditsionirovanie-i-ventilyatsiya-fankoyly-i-aksessuary | Фанкойлы и аксессуары | 236 | 6 | 4 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910059 | elektricheskoe-otoplenie-kabelnyy-obogrev | Кабельный обогрев | 173 | 4 | 5 | 4 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910106 | elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy-aksessuary-dlya-schitov-i-shkafov | Аксессуары для щитов и шкафов | 172 | 1 | 5 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910015 | hvac-i-teplosnabzhenie-radiatory-i-konvektory | Радиаторы и конвекторы | 157 | 9 | 11 | 5 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910024 | kabel-kabel-kanaly-i-montazh-aksessuary-dlya-kabel-kanalov | Аксессуары для кабель-каналов | 103 | 2 | 4 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910002 | avtomatika-i-upravlenie | Автоматика и управление | 100 | 5 | 8 | 8 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910053 | elektrika-i-schitovoe-oborudovanie-kontaktory-i-puskateli | Контакторы и пускатели | 96 | 2 | 7 | 1 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910042 | rozetki-i-vyklyuchateli-montazhnye-korobki-supporty-i-aksessuary | Монтажные коробки, суппорты и аксессуары | 89 | 2 | 18 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910013 | hvac-i-teplosnabzhenie-kotelnoe-oborudovanie | Котельное оборудование | 69 | 5 | 5 | 5 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910027 | kabel-kabel-kanaly-i-montazh-kabelnye-aksessuary-markirovka-i-krepezh | Кабельные аксессуары, маркировка и крепеж | 65 | 1 | 2 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910075 | hvac-i-teplosnabzhenie-radiatory-i-konvektory-aksessuary-dlya-radiatorov | Аксессуары для радиаторов | 33 | 2 | 2 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910089 | rozetki-i-vyklyuchateli-mehanizmy-prochie-mehanizmy | Прочие механизмы | 29 | 1 | 8 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910070 | hvac-i-teplosnabzhenie-kotelnoe-oborudovanie-aksessuary-dlya-kotlov | Аксессуары для котлов | 21 | 4 | 5 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910122 | rozetki-i-vyklyuchateli-mehanizmy-servisnye-i-gostinichnye-mehanizmy | Сервисные и гостиничные механизмы | 18 | 1 | 5 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910126 | montazhnye-korobki | Монтажные коробки | 12 | 1 | 4 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910100 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-aksessuary-dlya-modulnogo-oborudovaniya | Аксессуары для модульного оборудования | 10 | 1 | 5 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910111 | elektricheskoe-otoplenie-kabelnyy-obogrev-aksessuary-kabelnogo-obogreva | Аксессуары кабельного обогрева | 9 | 4 | 3 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910010 | hvac-i-teplosnabzhenie-vodyanoy-teplyy-pol | Водяной теплый пол | 6 | 1 | 2 | 2 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910119 | kabel-kabel-kanaly-i-montazh-truby-dlya-elektroprovodki-i-aksessuary | Трубы для электропроводки и аксессуары | 5 | 1 | 1 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910066 | hvac-i-teplosnabzhenie-vodyanoy-teplyy-pol-kollektory-i-aksessuary | Коллекторы и аксессуары | 3 | 1 | 1 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910115 | avtomatika-i-upravlenie-aksessuary-dlya-rele | Аксессуары для реле | 3 | 1 | 1 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910125 | elektrika-i-schitovoe-oborudovanie-kontaktory-i-puskateli-aksessuary-dlya-kontaktorov | Аксессуары для контакторов | 3 | 1 | 1 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910116 | avtomatika-i-upravlenie-aksessuary-dlya-chastotnyh-preobrazovateley | Аксессуары для частотных преобразователей | 2 | 1 | 1 | 0 | DATA CLEANUP NEEDED BEFORE UX CHANGE |
| 910102 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-modulnye-avtomaticheskie-vyklyuchateli | Модульные автоматические выключатели | 332 | 2 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910086 | rozetki-i-vyklyuchateli-mehanizmy-vyklyuchateli-i-knopki | Выключатели и кнопки | 294 | 1 | 24 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910103 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-silovye-avtomaticheskie-vyklyuchateli | Силовые автоматические выключатели | 249 | 2 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910016 | hvac-i-teplosnabzhenie-reguliruyuschaya-armatura | Регулирующая арматура | 245 | 1 | 7 | 3 | KEEP CURRENT CATEGORY-FIRST UX |
| 910093 | rozetki-i-vyklyuchateli-mehanizmy-slabotochnye-i-multimediynye-rozetki | Слаботочные и мультимедийные розетки | 152 | 2 | 19 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910092 | rozetki-i-vyklyuchateli-mehanizmy-silovye-rozetki | Силовые розетки | 142 | 2 | 17 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910054 | elektrika-i-schitovoe-oborudovanie-promyshlennye-rozetki-vilki-i-razemy | Промышленные розетки, вилки и разъемы | 139 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910081 | hvac-i-teplosnabzhenie-reguliruyuschaya-armatura-balansirovochnye-klapany | Балансировочные клапаны | 124 | 1 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910101 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-vyklyuchateli-nagruzki-i-razediniteli | Выключатели нагрузки и разъединители | 94 | 2 | 6 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910082 | hvac-i-teplosnabzhenie-reguliruyuschaya-armatura-reguliruyuschie-klapany | Регулирующие клапаны | 88 | 1 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910018 | hvac-i-teplosnabzhenie-teploobmenniki | Теплообменники | 86 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910104 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-uzo-i-difavtomaty | УЗО и дифавтоматы | 85 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910026 | kabel-kabel-kanaly-i-montazh-kabel-kanaly-i-mini-kanaly | Кабель-каналы и мини-каналы | 84 | 2 | 7 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910112 | elektricheskoe-otoplenie-kabelnyy-obogrev-nagrevatelnye-kabeli | Нагревательные кабели | 82 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910079 | hvac-i-teplosnabzhenie-radiatory-i-konvektory-radiatory-otopleniya | Радиаторы отопления | 76 | 7 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910113 | elektricheskoe-otoplenie-kabelnyy-obogrev-nagrevatelnye-maty | Нагревательные маты | 76 | 3 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910065 | hvac-i-teplosnabzhenie-avtomatika-hvac-elektroprivody-klapanov | Электроприводы клапанов | 75 | 1 | 7 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910064 | hvac-i-teplosnabzhenie-avtomatika-hvac-termostaty-i-pulty-upravleniya | Термостаты и пульты управления | 71 | 5 | 12 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910011 | hvac-i-teplosnabzhenie-komplektuyuschie-hvac-i-teplosnabzheniya | Комплектующие HVAC и теплоснабжения | 69 | 4 | 6 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910025 | kabel-kabel-kanaly-i-montazh-kabeli-i-provoda | Кабели и провода | 69 | 5 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910057 | elektrika-i-schitovoe-oborudovanie-elektromontazhnoe-oborudovanie | Электромонтажное оборудование | 69 | 4 | 7 | 1 | KEEP CURRENT CATEGORY-FIRST UX |
| 910110 | elektrika-i-schitovoe-oborudovanie-elektromontazhnoe-oborudovanie-prochie-elektromontazhnye-izdeliya | Прочие электромонтажные изделия | 69 | 4 | 7 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910044 | truboprovodnaya-armatura-i-gidravlika-zapornaya-armatura | Запорная арматура | 68 | 5 | 5 | 4 | KEEP CURRENT CATEGORY-FIRST UX |
| 910049 | truboprovodnaya-armatura-i-gidravlika-fitingi-i-komplektuyuschie | Фитинги и комплектующие | 64 | 3 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910120 | rozetki-i-vyklyuchateli-udliniteli-i-mnogorozetochnye-bloki | Удлинители и многорозеточные блоки | 59 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910109 | elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy-raspredelitelnye-shkafy | Распределительные шкафы | 59 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910097 | truboprovodnaya-armatura-i-gidravlika-zapornaya-armatura-komplektuyuschie-zapornoy-armatury | Комплектующие запорной арматуры | 54 | 4 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910091 | rozetki-i-vyklyuchateli-mehanizmy-rozetki-s-usb | Розетки с USB | 47 | 1 | 12 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910014 | hvac-i-teplosnabzhenie-nasosy | Насосы | 43 | 5 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910076 | hvac-i-teplosnabzhenie-radiatory-i-konvektory-vnutripolnye-konvektory | Внутрипольные конвекторы | 40 | 3 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910050 | elektrika-i-schitovoe-oborudovanie-ups-i-stabilizatsiya-pitaniya | UPS и стабилизация питания | 40 | 2 | 3 | 1 | KEEP CURRENT CATEGORY-FIRST UX |
| 910099 | elektrika-i-schitovoe-oborudovanie-ups-i-stabilizatsiya-pitaniya-istochniki-bespereboynogo-pitaniya | Источники бесперебойного питания | 40 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910073 | hvac-i-teplosnabzhenie-kotelnoe-oborudovanie-gazovye-kotly | Газовые котлы | 38 | 3 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910060 | elektricheskoe-otoplenie-termoregulyatory | Терморегуляторы | 38 | 5 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910083 | rozetki-i-vyklyuchateli-mehanizmy-vlagozaschischennye-i-nakladnye-vyklyuchateli | Влагозащищенные и накладные выключатели | 37 | 1 | 5 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910084 | rozetki-i-vyklyuchateli-mehanizmy-vlagozaschischennye-i-nakladnye-rozetki | Влагозащищенные и накладные розетки | 37 | 2 | 6 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910029 | kabel-kabel-kanaly-i-montazh-napolnye-kabel-kanaly-i-lyuchki | Напольные кабель-каналы и лючки | 35 | 2 | 5 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910080 | hvac-i-teplosnabzhenie-reguliruyuschaya-armatura-avtomaticheskie-regulyatory-davleniya | Автоматические регуляторы давления | 33 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910034 | osveschenie-lampy-i-istochniki-sveta | Лампы и источники света | 33 | 4 | 8 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910045 | truboprovodnaya-armatura-i-gidravlika-kollektory-i-komplektuyuschie | Коллекторы и комплектующие | 28 | 5 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910022 | avtomatika-i-upravlenie-promezhutochnye-rele-i-taymery | Промежуточные реле и таймеры | 26 | 3 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910107 | elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy-modulnye-schity-i-boksy | Модульные щиты и боксы | 26 | 1 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910046 | truboprovodnaya-armatura-i-gidravlika-obratnye-klapany | Обратные клапаны | 23 | 3 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910032 | osveschenie-bra | Бра | 22 | 2 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910052 | elektrika-i-schitovoe-oborudovanie-klemmy-shiny-i-raspredelitelnye-bloki | Клеммы, шины и распределительные блоки | 21 | 3 | 5 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910031 | osveschenie-avariynoe-i-evakuatsionnoe-osveschenie | Аварийное и эвакуационное освещение | 20 | 1 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910088 | rozetki-i-vyklyuchateli-mehanizmy-dimmery-i-svetoregulyatory | Диммеры и светорегуляторы | 19 | 1 | 9 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910063 | hvac-i-teplosnabzhenie-avtomatika-hvac-datchiki-rele-i-izmeritelnye-pribory | Датчики, реле и измерительные приборы | 18 | 3 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910023 | avtomatika-i-upravlenie-rele-kontrolya-i-zaschity | Реле контроля и защиты | 18 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910123 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-avtomaty-zaschity-elektrodvigateley | Автоматы защиты электродвигателей | 18 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910124 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-predohraniteli-i-plavkie-vstavki | Предохранители и плавкие вставки | 18 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910117 | avtomatika-i-upravlenie-chastotnye-preobrazovateli | Частотные преобразователи | 17 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910021 | avtomatika-i-upravlenie-kontrolno-izmeritelnye-pribory | Контрольно-измерительные приборы | 16 | 3 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910019 | avtomatika-i-upravlenie-knopki-indikatory-i-posty-upravleniya | Кнопки, индикаторы и посты управления | 15 | 1 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910036 | osveschenie-ofisnoe-i-promyshlennoe-osveschenie | Офисное и промышленное освещение | 15 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910055 | elektrika-i-schitovoe-oborudovanie-transformatory-i-bloki-pitaniya | Трансформаторы и блоки питания | 13 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910048 | truboprovodnaya-armatura-i-gidravlika-filtry-setchatye | Фильтры сетчатые | 12 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910062 | elektricheskoe-otoplenie-elektricheskie-kotly | Электрические котлы | 12 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910061 | elektricheskoe-otoplenie-elektricheskie-konvektory | Электрические конвекторы | 11 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910121 | hvac-i-teplosnabzhenie-avtomatika-hvac-kontrollery-teplovyh-punktov | Контроллеры тепловых пунктов | 9 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910071 | hvac-i-teplosnabzhenie-kotelnoe-oborudovanie-boylery-i-baki | Бойлеры и баки | 9 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910118 | kabel-kabel-kanaly-i-montazh-kabelnye-vvody-i-uplotniteli | Кабельные вводы и уплотнители | 9 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910028 | kabel-kabel-kanaly-i-montazh-kabelnye-nakonechniki-i-gilzy | Кабельные наконечники и гильзы | 9 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910095 | truboprovodnaya-armatura-i-gidravlika-zapornaya-armatura-ventili | Вентили | 9 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910058 | elektricheskoe-otoplenie-avtomatika-elektricheskogo-otopleniya | Автоматика электрического отопления | 8 | 2 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910068 | hvac-i-teplosnabzhenie-konditsionirovanie-i-ventilyatsiya-ventilyatory-i-komplektuyuschie | Вентиляторы и комплектующие | 7 | 3 | 4 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910085 | rozetki-i-vyklyuchateli-mehanizmy-vyvody-kabelya | Выводы кабеля | 7 | 1 | 6 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910047 | truboprovodnaya-armatura-i-gidravlika-predohranitelnaya-armatura | Предохранительная арматура | 7 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910105 | elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-ustroystva-zaschity-ot-perenapryazheniy | Устройства защиты от перенапряжений | 7 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910039 | osveschenie-tochechnye-svetilniki | Точечные светильники | 6 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910090 | rozetki-i-vyklyuchateli-mehanizmy-regulyatory-ventilyatora | Регуляторы вентилятора | 6 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910094 | rozetki-i-vyklyuchateli-mehanizmy-termostaty | Термостаты | 6 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910114 | elektricheskoe-otoplenie-kabelnyy-obogrev-samoreguliruemye-kabeli | Саморегулируемые кабели | 6 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910077 | hvac-i-teplosnabzhenie-radiatory-i-konvektory-vodyanye-konvektory | Водяные конвекторы | 4 | 2 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910078 | hvac-i-teplosnabzhenie-radiatory-i-konvektory-napolnye-konvektory | Напольные конвекторы | 4 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910017 | hvac-i-teplosnabzhenie-teplovye-nasosy | Тепловые насосы | 4 | 2 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910067 | hvac-i-teplosnabzhenie-vodyanoy-teplyy-pol-truby-i-fitingi | Трубы и фитинги | 3 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910020 | avtomatika-i-upravlenie-kontrollery-avr | Контроллеры АВР | 3 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910035 | osveschenie-lyustry | Люстры | 3 | 1 | 3 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910098 | truboprovodnaya-armatura-i-gidravlika-zapornaya-armatura-sharovye-krany | Шаровые краны | 3 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910030 | kabel-kabel-kanaly-i-montazh-setevye-kabelnye-komponenty | Сетевые кабельные компоненты | 2 | 2 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910087 | rozetki-i-vyklyuchateli-mehanizmy-datchiki-dvizheniya-i-prisutstviya | Датчики движения и присутствия | 2 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910096 | truboprovodnaya-armatura-i-gidravlika-zapornaya-armatura-diskovye-povorotnye-zatvory | Дисковые поворотные затворы | 2 | 1 | 2 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910108 | elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy-multimediynye-schity | Мультимедийные щиты | 2 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910072 | hvac-i-teplosnabzhenie-kotelnoe-oborudovanie-vodonagrevateli | Водонагреватели | 1 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910033 | osveschenie-vlagozaschischennye-svetilniki | Влагозащищенные светильники | 1 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910037 | osveschenie-potolochnye-svetilniki | Потолочные светильники | 1 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |
| 910038 | osveschenie-torshery | Торшеры | 1 | 1 | 1 | 0 | KEEP CURRENT CATEGORY-FIRST UX |


## Strong candidates

- Розетки и выключатели (rozetki-i-vyklyuchateli): series-first; Root should suppress noisy buckets; user chooses series before product filters.
- Электрика и щитовое оборудование (elektrika-i-schitovoe-oborudovanie): series-first; Root should suppress noisy buckets; user chooses series before product filters.
- HVAC и теплоснабжение (hvac-i-teplosnabzhenie): series-first; Root should suppress noisy buckets; user chooses series before product filters.
- Автоматы и защита (elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita): series-first; Root should suppress noisy buckets; user chooses series before product filters.
- Механизмы (rozetki-i-vyklyuchateli-mehanizmy): series-first; Root should suppress noisy buckets; user chooses series before product filters.

## Possible candidates

- Лицевые панели и клавиши (rozetki-i-vyklyuchateli-litsevye-paneli-i-klavishi): brand-first then series; Needs manual review of duplicate/noisy series and whether brand or series should lead.
- Электрическое отопление (elektricheskoe-otoplenie): brand-first then series; Needs manual review of duplicate/noisy series and whether brand or series should lead.
- Трубопроводная арматура и гидравлика (truboprovodnaya-armatura-i-gidravlika): brand-first then series; Needs manual review of duplicate/noisy series and whether brand or series should lead.
- Автоматика HVAC (hvac-i-teplosnabzhenie-avtomatika-hvac): brand-first then series; Needs manual review of duplicate/noisy series and whether brand or series should lead.
- Освещение (osveschenie): brand-first then series; Needs manual review of duplicate/noisy series and whether brand or series should lead.

## Keep current categories

- Count: 88
- These categories are mostly better served by the current category-first tree or pure technical filtering.

## Data cleanup categories

- Рамки (rozetki-i-vyklyuchateli-ramki): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Кабель, кабель-каналы и монтаж (kabel-kabel-kanaly-i-montazh): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Щиты, шкафы и боксы (elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Кондиционирование и вентиляция (hvac-i-teplosnabzhenie-konditsionirovanie-i-ventilyatsiya): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Фанкойлы и аксессуары (hvac-i-teplosnabzhenie-konditsionirovanie-i-ventilyatsiya-fankoyly-i-aksessuary): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Кабельный обогрев (elektricheskoe-otoplenie-kabelnyy-obogrev): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Аксессуары для щитов и шкафов (elektrika-i-schitovoe-oborudovanie-schity-shkafy-i-boksy-aksessuary-dlya-schitov-i-shkafov): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Радиаторы и конвекторы (hvac-i-teplosnabzhenie-radiatory-i-konvektory): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Аксессуары для кабель-каналов (kabel-kabel-kanaly-i-montazh-aksessuary-dlya-kabel-kanalov): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Автоматика и управление (avtomatika-i-upravlenie): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Контакторы и пускатели (elektrika-i-schitovoe-oborudovanie-kontaktory-i-puskateli): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.
- Монтажные коробки, суппорты и аксессуары (rozetki-i-vyklyuchateli-montazhnye-korobki-supporty-i-aksessuary): manual review required; Mixed buckets / noisy roots need taxonomy cleanup before reliable series-first navigation.

## Per-category recommendations

### Strong series-first

- Розетки и выключатели: landing=series-first, root_cards=DB series + curated allowlist, images=Local curated series images first; fall back to representative product cover; future folder client/pwa/assets/series/<slug>/, risk=high
- Электрика и щитовое оборудование: landing=series-first, root_cards=DB series + curated allowlist, images=Local curated series images first; fall back to representative product cover; future folder client/pwa/assets/series/<slug>/, risk=high
- HVAC и теплоснабжение: landing=series-first, root_cards=DB series + curated allowlist, images=Local curated series images first; fall back to representative product cover; future folder client/pwa/assets/series/<slug>/, risk=high
- Автоматы и защита: landing=series-first, root_cards=DB series + curated allowlist, images=Local curated series images first; fall back to representative product cover; future folder client/pwa/assets/series/<slug>/, risk=high
- Механизмы: landing=series-first, root_cards=DB series + curated allowlist, images=Local curated series images first; fall back to representative product cover; future folder client/pwa/assets/series/<slug>/, risk=high

### Possible series-first

- Лицевые панели и клавиши: landing=brand-first then series, root_cards=brand + series hybrid, images=Need per-series curated images for main lines; use product covers only as interim fallback., risk=medium
- Электрическое отопление: landing=brand-first then series, root_cards=brand + series hybrid, images=Need per-series curated images for main lines; use product covers only as interim fallback., risk=medium
- Трубопроводная арматура и гидравлика: landing=brand-first then series, root_cards=brand + series hybrid, images=Need per-series curated images for main lines; use product covers only as interim fallback., risk=medium
- Автоматика HVAC: landing=brand-first then series, root_cards=brand + series hybrid, images=Need per-series curated images for main lines; use product covers only as interim fallback., risk=medium
- Освещение: landing=brand-first then series, root_cards=brand + series hybrid, images=Need per-series curated images for main lines; use product covers only as interim fallback., risk=medium

### Data cleanup first

- Рамки: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Кабель, кабель-каналы и монтаж: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Щиты, шкафы и боксы: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Кондиционирование и вентиляция: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Фанкойлы и аксессуары: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Кабельный обогрев: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для щитов и шкафов: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Радиаторы и конвекторы: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для кабель-каналов: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Автоматика и управление: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Контакторы и пускатели: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Монтажные коробки, суппорты и аксессуары: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Котельное оборудование: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Кабельные аксессуары, маркировка и крепеж: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для радиаторов: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Прочие механизмы: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для котлов: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Сервисные и гостиничные механизмы: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Монтажные коробки: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для модульного оборудования: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары кабельного обогрева: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Водяной теплый пол: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Трубы для электропроводки и аксессуары: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Коллекторы и аксессуары: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для реле: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для контакторов: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high
- Аксессуары для частотных преобразователей: landing=manual review required, root_cards=curated series allowlist after cleanup, images=Requires cleanup and likely curated local series art for top lines., risk=high

## Risks

- Over-applying series-first to branches where users actually choose by product type or technical specs.
- Duplicated/noisy series names can leak into root cards without a dedupe + allowlist layer.
- Categories with mixed functional buckets (`рамки`, `механизмы`, `аксессуары`, `комплектующие`) need cleanup before the UX can safely mirror switches.
- Some series counts are meaningful but the image layer is still incomplete; without curated images the first screen degrades quickly on mobile.

## Recommended implementation stages

- Stage 5B: implement one strongest candidate only, starting with `rozetki-i-vyklyuchateli` as the control pattern.
- Stage 5C: visual QA on mobile and desktop for the chosen candidate, checking root noise suppression and series click-through.
- Stage 5D: extend curated series-image mapping for the next 2-3 strong candidates.
- Stage 5E: run final diff review and implementation plan before any broader taxonomy/frontend rollout.

## No-code-change confirmation

This task is audit-only. No DB writes, no frontend/backend code edits, no asset copy/delete, no migrations, no deploy, no build, and no test runs were performed.
