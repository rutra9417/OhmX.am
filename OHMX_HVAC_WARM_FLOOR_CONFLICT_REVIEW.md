# OhmX.am ART-19 — Warm floor / thermostat / HVAC category conflict review

Status: read-only planning/audit output. No runtime code, DB data, migrations, deploy, production/VPS/nginx/systemd, billing or API fallback changes.
Canonical workspace used only: `/home/art/OhmX.am`.
Generated: 2026-06-07T13:19:54 local session time.

## Source inputs

- `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md`
- `/home/art/OhmX.am/OHMX_ENGINEERING_ACTION_PLAN.md`
- `/home/art/OhmX.am/OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md`
- `/home/art/OhmX.am/OHMX_CANONICAL_TAXONOMY_PLAN.md`
- SQLite read-only: `/home/art/OhmX.am/data/electro.db` opened with `mode=ro`.

## Executive summary

ART-19 reviewed exactly **1468** warm floor / thermostat / HVAC candidates parsed from the existing audit section. This report is conservative: it classifies products as planning candidates, not final truth.

Key findings:

- Warm floor, thermostat, fan-coil, hydronic heating and HVAC automation overlap heavily. Keyword matches are useful for queueing review, not for final category moves.
- Universal thermostats should have one primary control category and multiple application views/tags only after compatibility facts are validated.
- `HVAC и теплоснабжение` is too broad as a final engineering root name because it mixes heat supply, cooling/ventilation and automation.
- `HVAC и охлаждение` should be visible either as an active root or as a strong first-level canonical subroot; fan-coils/cooling need their own buyer path.
- `Водяное отопление и котельная` should not stay only as inactive legacy; it should be active root or first-level canonical subroot.
- Mandatory manual review under conservative rules: **602 / 1468** candidates.

## Engineering classification matrix model

The CSV output uses this matrix:

| field | meaning |
| --- | --- |
| primary_system | proposed owning system for taxonomy/control logic |
| secondary_systems | cross-listing/application views, not duplicate ownership |
| product_role | main_equipment / controller / thermostat / sensor / actuator / protection_device / installation_accessory / required_accessory / optional_accessory / replacement_part / alternative / incompatible / unknown |
| equipment_type | practical equipment family: thermostat, fan_coil, boiler_equipment, heat_exchanger, pump, valve, electric_floor_heating_element, etc. |
| energy_source | electric, hydronic, refrigerant_or_water_loop, unknown |
| control_type | wifi, wired_or_standalone, unknown |
| mounting_type | standard_inwall_box, inwall, surface, unknown |
| compatible_load_type | load/application class inferred only when supported by data |
| suitable_* | yes/possible/unknown; unknown means not proven |
| sensor_type | floor_sensor, air_sensor, sensor_mentioned_type_unknown, unknown |
| maximum_load / voltage | extracted facts only; unknown if not present |
| confidence | high / medium / low |
| missing_facts | facts that block final truth |
| manual_review_required | yes/no |
| manual_review_priority | P1 / P2 / P3 / none |

Full candidate table:

- `/home/art/OhmX.am/OHMX_HVAC_WARM_FLOOR_REVIEW_CANDIDATES.csv`

## System boundary proposal

### 1. Электрическое отопление

Should include:
- electric warm floor cables/mats;
- electric convectors/radiators/heaters;
- dedicated electric-floor thermostats/regulators when explicitly for resistive floor heating;
- floor sensors, conduit and installation accessories when validated for electric warm floor;
- protection/switching devices only when ratings and application are explicit.

Should not include:
- hydronic manifolds, valves, pumps, boiler equipment;
- fan-coil thermostats/controllers;
- generic HVAC automation without electric load compatibility;
- cooling/refrigeration thermostats.

Primary category: `Электрическое отопление` for electric heat-producing equipment and dedicated electric warm-floor controls.

Tags: `electric_floor_heating`, `electric_convectors`, `floor_sensor`, `resistive_load`, `wet_zone` only when facts exist.

Manual review: thermostats with `16A/3A`, unknown sensor type, unknown voltage/load, protection/accessory with no ratings.

### 2. Водяное отопление и котельная

Should include:
- boilers, burners, boiler accessories;
- hydronic warm floor manifolds/mixing units/actuators;
- radiators, convectors, hydronic valves;
- pumps, expansion/service boiler-room components;
- room thermostats/controllers only when their primary marketed application is hydronic heating.

Should not include:
- electric heating cable/mats;
- generic refrigeration/cooling controls;
- fan-coil-only controllers unless shown as HVAC application view.

Primary category: active root or first-level canonical subroot, not inactive legacy only.

Tags: `hydronic_floor_heating`, `boiler_room`, `radiator_heating`, `manifold`, `pump`, `mixing_unit`, `valve_actuator`.

Manual review: universal thermostats, unknown valve/actuator voltage/control signal, boiler accessories without compatible boiler series.

### 3. HVAC и охлаждение

Should include:
- fan coils and fan-coil accessories;
- cooling/air-conditioning equipment;
- chillers/refrigeration controls;
- cooling-capable heat pumps;
- ventilation if owner wants HVAC as umbrella, otherwise ventilation is its own subroot.

Should not include:
- electric warm-floor heating products;
- boiler-only spare parts;
- generic DIN automation unrelated to HVAC;
- hydronic radiator valves unless also fan-coil/cooling valves with technical proof.

Primary category: active root if cooling/ventilation/fan-coils are a visible commercial direction; otherwise first-level subroot under renamed HVAC/climate umbrella.

Tags: `cooling`, `fan_coil`, `air_conditioning`, `ventilation`, `heat_pump`, `refrigeration`, `2_pipe_fan_coil`, `4_pipe_fan_coil`.

Manual review: fan-coil thermostats/controllers, products with both heating and cooling power, thermostats that mention cooling but are under electric heating.

### 4. Вентиляция

Should include fans, ventilation units/accessories and air-side controls.

Should not include all fan-coil products by default, cooling/refrigeration controls without ventilation function, or hydronic heating equipment.

Primary category: `HVAC и охлаждение / Вентиляция` or equivalent under climate umbrella.

Tags: `ventilation`, `fan`, `airflow`, `duct`, `air_control`.

Manual review: fan-coil vs fan/ventilation keyword overlap; тепловентилятор products that are actually heaters.

### 5. Автоматика и управление

Should include universal thermostats/controllers, sensors, relays, actuators and measurement/control devices.

Should not include heat-producing equipment, passive pipe fittings, or system-specific accessories with no standalone control role.

Primary category: `Автоматика и управление / Термостаты и регуляторы` for universal controls. Dedicated controls can stay under the system category only when compatibility is narrow and proven.

Tags: `electric_floor_heating`, `hydronic_floor_heating`, `fan_coil`, `boiler_control`, `cooling`, `sensor_floor`, `sensor_air`, `wifi`, `relay_output_16a`, `aux_output_3a`.

Manual review: all universal thermostats, missing sensor type, unknown output meaning/load, unknown control signal or compatible actuator/valve series.

## Root taxonomy decision proposal

1. **`HVAC и охлаждение`** — recommended to make visible as active root if cooling/fan-coils are a commercial direction. If menu must stay short, make it a first-level canonical subroot, not hidden legacy.
2. **`Водяное отопление и котельная`** — recommended as separate active root if possible; otherwise first-level canonical subroot. It should not remain only inactive.
3. **`HVAC и теплоснабжение` rename** — recommended. Better options: `Климатическое оборудование`, `HVAC, отопление и охлаждение`, or split into `HVAC и охлаждение` plus hydronic/boiler root.
4. **Universal thermostats** — primary category should be `Автоматика и управление / Термостаты и регуляторы`.
5. **Multi-system thermostats** — one canonical product page; application chips/views for electric floor, hydronic floor, fan-coil, boiler, HVAC only after review; warnings for missing sensor/load/control data.
6. **Canonical vs application views** — canonical ownership by product function; solution views like `Тёплый пол`, `Котельная`, `Фанкойл` aggregate validated components with relationship types.

## Aggregated results over 1468 candidates

### Proposed primary system

| primary_system | count |
| --- | ---: |
| hydronic_heating_boiler | 638 |
| electric_heating | 237 |
| hvac_cooling | 211 |
| automation_control | 186 |
| ventilation | 134 |
| unknown | 62 |

### Product role

| product_role | count |
| --- | ---: |
| main_equipment | 665 |
| thermostat | 241 |
| unknown | 133 |
| actuator | 125 |
| controller | 99 |
| sensor | 84 |
| protection_device | 62 |
| installation_accessory | 59 |

### Confidence distribution

| confidence | count |
| --- | ---: |
| high | 596 |
| medium | 455 |
| low | 417 |

### Manual review priority

| priority | count |
| --- | ---: |
| none | 866 |
| P1 | 378 |
| P2 | 123 |
| P3 | 101 |

### Missing data distribution

| missing_fact | count |
| --- | ---: |
| maximum_load | 336 |
| voltage | 282 |
| sensor_type | 172 |
| primary_application_decision | 129 |
| keyword_false_positive_check | 31 |
| compatible_load_type | 17 |

### Frequent ambiguity reasons

- Electric warm-floor and hydronic warm-floor claims appear in the same thermostat descriptions.
- `16A/3A` load labels exist but output meaning/control target is not documented in DB.
- `термо*` appears in thermostats, thermovalves, thermometers, thermal heads and heat exchangers.
- Fan-coil products have both heating and cooling context.
- `HVAC и теплоснабжение` mixes climate, heat-supply and control language.
- Product text often has enough marketing context to trigger a candidate but not enough wiring/compatibility facts.

### Dangerous false positives / conflict examples

| sku | name | category | primary_system | role | confidence | reason |
| --- | --- | --- | --- | --- | --- | --- |
| E175113 | Airelec - Intuis Tactic 1000W | Электрическое отопление / Электрические конвекторы | automation_control | thermostat | low | multi-system signal; missing load; missing sensor type; keyword/category conflict |
| E175115 | Airelec - Intuis Tactic Pro 1500W | Электрическое отопление / Электрические конвекторы | automation_control | thermostat | low | multi-system signal; missing load; missing sensor type; keyword/category conflict |
| E175111 | Airelec - Tactic 500W | Электрическое отопление / Электрические конвекторы | automation_control | thermostat | low | multi-system signal; missing load; missing sensor type; keyword/category conflict |
| 014G0289 | DEVIlink CC WiFi - центральная панель управления + NSU | Электрическое отопление / Автоматика электрического отопления | automation_control | sensor | medium | multi-system signal; keyword/category conflict |
| 76657 | Блок вызова - 6 модулей 12В - Mosaic Eliocad - белый | Розетки и выключатели / Механизмы / Сервисные и гостиничные механизмы | unknown | unknown | low | marketing/feature keyword false positive risk |
| 76660 | Блок вызова - 6 модулей 24В - Mosaic Eliocad - белый | Розетки и выключатели / Механизмы / Сервисные и гостиничные механизмы | unknown | unknown | low | marketing/feature keyword false positive risk |
| 752032 | Выключатель с выдержкой времени - Valena Allure/Life | Розетки и выключатели / Механизмы / Выключатели и кнопки | ventilation | main_equipment | high | marketing/feature keyword false positive risk |
| 140F1086 | Датчик для систем снеготаяния - DEVIreg 850 | Электрическое отопление / Терморегуляторы | electric_heating | thermostat | medium | marketing/feature keyword false positive risk |
| 140F1088 | Датчик для систем снеготаяния - DEVIreg 850 | Электрическое отопление / Терморегуляторы | electric_heating | thermostat | medium | marketing/feature keyword false positive risk |
| 140F1096 | Датчик наружной установки - IP44, -10°C...+50°C | Электрическое отопление / Электрические конвекторы | automation_control | sensor | medium | multi-system signal; keyword/category conflict |
| 67459 | Дисплей термостата BUS/SCS - 2 модуля - Arteor | Розетки и выключатели / Механизмы / Термостаты | hvac_cooling | thermostat | low | missing load; missing voltage; marketing/feature keyword false positive risk |
| 20139525 | Конденсационный газовый котел - Riello Residence 25 KIS | HVAC и теплоснабжение / Котельное оборудование / Газовые котлы | hydronic_heating_boiler | sensor | medium | marketing/feature keyword false positive risk |
| 20148496 | Конденсационный газовый котел - Riello Residence 30 KIS | HVAC и теплоснабжение / Котельное оборудование / Газовые котлы | hydronic_heating_boiler | sensor | medium | marketing/feature keyword false positive risk |
| 20139528 | Конденсационный газовый котел - Riello Residence 35 IS | HVAC и теплоснабжение / Котельное оборудование / Газовые котлы | hydronic_heating_boiler | controller | medium | missing load; missing voltage; marketing/feature keyword false positive risk |
| 20139527 | Конденсационный газовый котел - Riello Residence 35 KIS | HVAC и теплоснабжение / Котельное оборудование / Газовые котлы | hydronic_heating_boiler | sensor | medium | marketing/feature keyword false positive risk |

## Manual review priorities

### Priority 1 — safety / engineering critical

| sku | name | category | primary_system | role | confidence | reason |
| --- | --- | --- | --- | --- | --- | --- |
| E175113 | Airelec - Intuis Tactic 1000W | Электрическое отопление / Электрические конвекторы | automation_control | thermostat | low | multi-system signal; missing load; missing sensor type; keyword/category conflict |
| E175115 | Airelec - Intuis Tactic Pro 1500W | Электрическое отопление / Электрические конвекторы | automation_control | thermostat | low | multi-system signal; missing load; missing sensor type; keyword/category conflict |
| E175111 | Airelec - Tactic 500W | Электрическое отопление / Электрические конвекторы | automation_control | thermostat | low | multi-system signal; missing load; missing sensor type; keyword/category conflict |
| 7521011 | ETI 220 DT - мощность охлаждения 0.83, мощность отопления 1.09 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521111 | ETI 220 ST - мощность охлаждения 0.83, мощность отопления 1.09 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521021 | ETI 240 DT - мощность охлаждения 1.76, мощность отопления 2.35 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521121 | ETI 240 ST - мощность охлаждения 1.76, мощность отопления 2.35 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521124 | ETI 240 SZ - мощность охлаждения 1.77, мощность отопления 2.18 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521031 | ETI 260 DT - мощность охлаждения 2.65, мощность отопления 3.,19 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521131 | ETI 260 ST - мощность охлаждения 2.65, мощность отопления 3.19 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521134 | ETI 260 SZ - мощность охлаждения 2.89, мощность отопления 3.11 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |
| 7521144 | ETI 280 SZ - мощность охлаждения 3.20, мощность отопления 3.88 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | thermostat | low | multi-system signal; missing load; missing voltage; missing sensor type |

### Priority 2 — category / business critical

| sku | name | category | primary_system | role | confidence | reason |
| --- | --- | --- | --- | --- | --- | --- |
| 014G0289 | DEVIlink CC WiFi - центральная панель управления + NSU | Электрическое отопление / Автоматика электрического отопления | automation_control | sensor | medium | multi-system signal; keyword/category conflict |
| 7520512 | ETM 220 DA - мощность охлаждения 0.83, мощность отопления 1.09 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520612 | ETM 220 SA - мощность охлаждения 0.83, мощность отопления 1.09 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520522 | ETM 240 DA - мощность охлаждения 1.76, мощность отопления 2.35 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520622 | ETM 240 SА - мощность охлаждения 1.76, мощность отопления 2.,35 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520532 | ETM 260 DA - мощность охлаждения 2.65, мощность отопления 3.19 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520632 | ETM 260 SA - мощность охлаждения 2.65, мощность отопления 3.19 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520542 | ETM 280 DA - мощность охлаждения 3.34, мощность отопления 4.10 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7520642 | ETM 280 SA - мощность охлаждения 3.34, мощность отопления 4.10 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | automation_control | sensor | medium | multi-system signal |
| 7511310 | IVO 15 AF - мощность охлаждения 1,53, мощность отопления 2,09 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | hvac_cooling | main_equipment | high | multi-system signal |
| 7511210 | IVO 15 AP - мощность охлаждения 1,53, мощность отопления 2,09 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | hvac_cooling | main_equipment | high | multi-system signal |
| 7511320 | IVO 20 AF - мощность охлаждения 2,10, мощность отопления 3,10 - Emmeti | HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары | hvac_cooling | main_equipment | high | multi-system signal |

### Priority 3 — content cleanup

| sku | name | category | primary_system | role | confidence | reason |
| --- | --- | --- | --- | --- | --- | --- |
| 78756 | Аудиорозетка с разъемом XLR - 2 модуля - Mosaic - белый | Розетки и выключатели / Механизмы / Силовые розетки | unknown | main_equipment | low |  |
| 76657 | Блок вызова - 6 модулей 12В - Mosaic Eliocad - белый | Розетки и выключатели / Механизмы / Сервисные и гостиничные механизмы | unknown | unknown | low | marketing/feature keyword false positive risk |
| 76660 | Блок вызова - 6 модулей 24В - Mosaic Eliocad - белый | Розетки и выключатели / Механизмы / Сервисные и гостиничные механизмы | unknown | unknown | low | marketing/feature keyword false positive risk |
| 20132269 | Бойлер-аккумулятор для солнечных панелей - Riello Solare RBS 1000 2S | HVAC и теплоснабжение / Котельное оборудование / Бойлеры и баки | electric_heating | main_equipment | high | multi-system signal |
| 20116675 | Бойлер-аккумулятор для солнечных панелей - Riello Solare RBS 200 2S | HVAC и теплоснабжение / Котельное оборудование / Бойлеры и баки | electric_heating | main_equipment | high | multi-system signal |
| 20116335 | Бойлер-аккумулятор для солнечных панелей - Riello Solare RBS 300 2S | HVAC и теплоснабжение / Котельное оборудование / Бойлеры и баки | electric_heating | main_equipment | high | multi-system signal |
| 20117339 | Бойлер-аккумулятор для солнечных панелей - Riello Solare RBS 430 2S | HVAC и теплоснабжение / Котельное оборудование / Бойлеры и баки | electric_heating | main_equipment | high | multi-system signal |
| 20116587 | Бойлер-аккумулятор для солнечных панелей - Riello Solare RBS 550 2S | HVAC и теплоснабжение / Котельное оборудование / Бойлеры и баки | electric_heating | main_equipment | high | multi-system signal |
| 20132268 | Бойлер-аккумулятор для солнечных панелей - Riello Solare RBS 800 2S | HVAC и теплоснабжение / Котельное оборудование / Бойлеры и баки | electric_heating | main_equipment | high | multi-system signal |
| 20143031 | Водонагреватель - BERETTA IDRABAGNO LX 11 | HVAC и теплоснабжение / Котельное оборудование / Водонагреватели | electric_heating | main_equipment | high | multi-system signal |
| 20005568 | Гидроблок насоса для Ciao - Beretta | HVAC и теплоснабжение / Насосы | unknown | main_equipment | low |  |
| 140F1086 | Датчик для систем снеготаяния - DEVIreg 850 | Электрическое отопление / Терморегуляторы | electric_heating | thermostat | medium | marketing/feature keyword false positive risk |

## BT11 case study — `BT11-HT-W`

DB SKU matched case-insensitively as: `BT11-HT-w`.

Product name in DB:
- `Терморегулятор для теплого пола BT11 16A/3A - белый`

Current DB category:
- `HVAC и теплоснабжение / Автоматика HVAC / Термостаты и пульты управления`

Facts found in DB text:
- Type: `термостат для теплых полов`.
- Description says: `Терморегулятор BT11 для водяного и электрического теплого пола`.
- Application: commercial, industrial, residential, hotels.
- Mounting: suitable for standard installation boxes.
- Temperature set range: `5 - +45C`.
- Power supply: `95-240 V`.
- Frequency: `50/60 Hz`.
- Load: `16A/3A; 16A; 3A`.
- Protection class: `IP20`.
- Explicit sensor type in DB: `unknown`.

Proposed primary category:
- `Автоматика и управление / Термостаты и регуляторы`.
- Temporary current-compatible path if taxonomy is not yet split: `HVAC и теплоснабжение / Автоматика HVAC / Термостаты и пульты управления`.

Secondary application views:
- `Электрическое отопление / Тёплый пол` — possible from DB description, not final until sensor/output facts are confirmed.
- `Водяное отопление и котельная / Водяной тёплый пол` — possible from DB description, not final until actuator/control output facts are confirmed.
- Do not show as fan-coil/HVAC cooling accessory unless separate documentation proves it; this SKU is not the fan-coil thermostat line.

Electric floor compatibility:
- Possible / manual review required. DB says electric warm floor and gives `16A/3A`, but does not define which output controls resistive heating or required/included floor sensor.

Hydronic floor compatibility:
- Possible / manual review required. DB says hydronic warm floor, but output type, compatible actuator/valve voltage and control scheme are unknown.

Meaning of `16A` and `3A` outputs:
- Unknown from available DB data. Conservative hypothesis for review only: `16A` may be high-current load output and `3A` may be auxiliary/control output. Do not publish this as fact without documentation.

Required sensor facts:
- Included sensor yes/no.
- Sensor type/resistance.
- Floor sensor vs air sensor vs both.
- Whether electric floor mode requires floor limiting sensor.

Sensor compatibility:
- Unknown. Manual review required.

Mounting requirements:
- DB says standard installation box.
- DB states conductor sizes: `2 x 1.5 mm2` or `1 x 2.5 mm2`.
- Box depth and wiring diagram are unknown.

Required accessories:
- Unknown until package contents and sensor inclusion are confirmed.
- If no floor sensor is included, compatible floor sensor may be required for electric floor installation.
- Sensor conduit/goftube is commonly needed for electric floor installations, but BT11-specific requirement must be confirmed before recommendation.

Recommended accessories:
- After review only: sensor conduit, suitable mounting box, appropriate protection device/RCD/MCB for electric floor load, compatible actuator/valve accessories for hydronic use.

Alternatives:
- Other 16A electric-floor thermostats or universal floor thermostats are alternatives, not accessories: DEVIreg, OJ, WF/MC thermostat lines, BT02/BT12 variants after feature comparison.

Incompatible products:
- wrong sensor type/resistance;
- loads above confirmed rating;
- fan-coil controllers when electric floor control is required;
- hydronic actuators/valves with incompatible voltage/control signal;
- wet-zone installation without required protection/installation method.

Missing technical data:
- sensor type/resistance and package contents;
- exact meaning of 16A and 3A outputs;
- wiring diagram/control scheme;
- compatible hydronic actuator/valve type;
- electric floor load derating and protection requirements;
- mounting box depth;
- approved floor coverings/installation limitations.

Manual review status:
- **P1 mandatory manual review.** Reason: mixed electric+hydronic claims, unknown sensor type, output meaning unknown despite load numbers being present.

## Risks

- This is planning classification, not product truth.
- Technical docs are absent for many rows, especially thermostats/controllers.
- Keyword rules can over-flag `термо`, `тепло`, `охлаждение`, `подсветка`, `вентилятор`.
- Cross-listing must not create duplicate products or untyped related products.
- Public related products must wait for validated relation type, reason, load/voltage/sensor/compatibility and confidence.

## Recommended canonical decisions

1. Add/use `Автоматика и управление / Термостаты и регуляторы` for universal controls.
2. Keep dedicated electric-floor thermostats under `Электрическое отопление / Терморегуляторы` only when electric-only or clearly resistive-load controls.
3. Make `Водяное отопление и котельная` visible as root or first-level canonical subroot.
4. Make `HVAC и охлаждение` visible as root or first-level canonical subroot.
5. Rename or split `HVAC и теплоснабжение`.
6. Treat `Тёплый пол` as solution/application view spanning electric and hydronic only with explicit primary ownership and relationship type.
7. Do not auto-create related products for thermostats until BT11-like cases pass manual review.

## Recommended next approval step

Approve the next task only as read-only planning/dry-run design: typed relationship rule families for electric warm floor kits, hydronic warm-floor control, fan-coil thermostat/control and universal thermostat manual-review workflow.

Do not approve DB/category/product moves yet. The next safe artifact is a dry-run review queue, not a migration.

## Safety confirmation

- Worked only inside `/home/art/OhmX.am`.
- SQLite opened read-only using `mode=ro`.
- `data/electro.db` was not changed by this script.
- Runtime code was not changed.
- No migrations were created or applied.
- No deploy, VPS, production, nginx or systemd changes.
- No paid API, credits or automatic paid fallback were used.
