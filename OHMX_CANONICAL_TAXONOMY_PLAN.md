# OhmX.am Canonical Engineering Taxonomy Plan
Status: ART-18 read-only planning. No runtime code, DB data, migrations, deploy, production/VPS/nginx/systemd, billing or API fallback changes.
Canonical workspace used only: `/home/art/OhmX.am`.
Generated: 2026-06-07T12:30:53 local session time.
## Source inputs
- `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md`
- `/home/art/OhmX.am/OHMX_ENGINEERING_ACTION_PLAN.md`
- `/home/art/OhmX.am/OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md`
- SQLite read-only: `/home/art/OhmX.am/data/electro.db` opened with `mode=ro`.
## Safety rules for this plan
- Keyword mismatch is not proof of category error; it is only a review signal.
- Do not mass-move products without confirmed canonical mapping, manual review, dry-run, backup and rollback plan.
- Do not delete inactive/old categories; they may be aliases, migration sources or historical references.
- Brands remain filters/entities, not root categories.
- Public UI must not expose exact stock quantities.
## Audit facts used
- Categories: 359
- Products: 5306
- Product-category link table present: True
- Root categories: 21 active=8 inactive=13
## 1. Canonical root category list
- Электрика и щитовое оборудование: Canonical active root for distribution, protection, DIN/panel logic.
- Розетки и выключатели: Canonical active root for mechanisms, frames, boxes, decorative series compatibility.
- Кабель, кабель-каналы и монтаж: Canonical active root for cable, routing, cable channels, mounting consumables.
- Освещение: Canonical active root for lamps/luminaires/drivers/lighting equipment.
- Электрическое отопление: Canonical active root for electric heating and electric warm floor.
- HVAC и теплоснабжение: Canonical active root for HVAC equipment and heat-supply devices until hydronic split is approved.
- Трубопроводная арматура и гидравлика: Canonical active root for valves, fittings, hydraulic/piping accessories.
- Автоматика и управление: Canonical active root for controls, sensors, controllers and automation.

Note: `Водяное отопление и котельная` is business-important but remains a manual-review candidate: either future canonical root or canonical sub-branch under `HVAC и теплоснабжение`. Do not activate/move without owner approval.
## 2. Active root categories to keep
|category_id|root|slug|status|direct_products|subtree_products|role|proposed_path|
|---|---|---|---|---|---|---|---|
|910007|Электрика и щитовое оборудование|elektrika-i-schitovoe-oborudovanie|active|0|1450|canonical|Электрика и щитовое оборудование|
|910005|Розетки и выключатели|rozetki-i-vyklyuchateli|active|0|1675|canonical|Розетки и выключатели|
|910003|Кабель, кабель-каналы и монтаж|kabel-kabel-kanaly-i-montazh|active|0|381|canonical|Кабель, кабель-каналы и монтаж|
|910004|Освещение|osveschenie|active|0|102|canonical|Освещение|
|910008|Электрическое отопление|elektricheskoe-otoplenie|active|0|242|canonical|Электрическое отопление|
|910001|HVAC и теплоснабжение|hvac-i-teplosnabzhenie|active|0|1154|canonical|HVAC и теплоснабжение|
|910006|Трубопроводная арматура и гидравлика|truboprovodnaya-armatura-i-gidravlika|active|0|202|canonical|Трубопроводная арматура и гидравлика|
|910002|Автоматика и управление|avtomatika-i-upravlenie|active|0|100|canonical|Автоматика и управление|
## 3. Inactive / old root categories and presumed role
|category_id|root|slug|status|direct_products|subtree_products|role|proposed_path|
|---|---|---|---|---|---|---|---|
|11607|Электрика|elektrika|inactive|0|0|legacy / alias / migration source|Электрика и щитовое оборудование|
|11608|Розетки и выключатели|old-11608-rozetki-i-vyklyuchateli|inactive|0|0|legacy / alias / migration source|Розетки и выключатели|
|11611|Щиты и шкафы|shchity-i-shkafy|inactive|0|0|legacy / migration source|Электрика и щитовое оборудование / Щиты и шкафы|
|11614|Кабельные системы|kabelnye-sistemy|inactive|0|0|legacy / alias / migration source|Кабель, кабель-каналы и монтаж|
|11650|Освещение|osveshchenie|inactive|0|0|legacy duplicate / migration source|Освещение|
|11616|Электрическое отопление|old-11616-elektricheskoe-otoplenie|inactive|0|0|legacy duplicate / migration source|Электрическое отопление|
|11618|Водяное отопление и котельная|vodyanoe-otoplenie-i-kotelnaya|inactive|0|0|requires manual review / possible canonical subroot or future root|HVAC и теплоснабжение / Водяное отопление и котельная|
|11615|HVAC и охлаждение|hvac-i-okhlazhdenie|inactive|0|0|legacy / alias candidate / requires manual review|HVAC и теплоснабжение|
|11662|Трубопроводная арматура и гидравлика|old-11662-truboprovodnaya-armatura-i-gidravlika|inactive|0|0|legacy duplicate / migration source|Трубопроводная арматура и гидравлика|
|11625|Силовое оборудование и UPS|silovoe-oborudovanie-i-ups|inactive|0|0|legacy / migration source|Электрика и щитовое оборудование / Силовое оборудование и UPS|
|11680|Автоматика и управление|old-11680-avtomatika-i-upravlenie|inactive|0|0|legacy duplicate / migration source|Автоматика и управление|
|11840|Запчасти и сервис|zapchasti-i-servis|inactive|0|0|safe archive or service/support non-public branch|Запчасти и сервис|
|11610|Акции|akcii|inactive|0|0|safe archive / label candidate|не canonical category; marketing label/collection only|
## 4. Canonical mapping / cleanup table
Scope of this table: all root categories plus immediate/detail rows for the requested engineering branches. Counts are shown as `direct / subtree` product counts. This is a planning map, not an apply plan.

|category_id|current_path|active_status|product_count|proposed_canonical_path|proposed_action|confidence|engineering_reason|manual_review_required|
|---|---|---|---|---|---|---|---|---|
|11615|HVAC и охлаждение|inactive|direct 0 / subtree 0|HVAC и теплоснабжение|keep inactive until manual review decides alias/subroot/root split|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11781|HVAC и охлаждение / Автоматические регуляторы давления|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Автоматические регуляторы давления|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11700|HVAC и охлаждение / Балансировочные клапаны|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Балансировочные клапаны|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11782|HVAC и охлаждение / Зональные клапаны|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Зональные клапаны|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11774|HVAC и охлаждение / Комбинированные балансировочные клапаны AB-QM|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Комбинированные балансировочные клапаны AB-QM|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11672|HVAC и охлаждение / Пластинчатые паяные теплообменники|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Пластинчатые паяные теплообменники|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11783|HVAC и охлаждение / Поворотные регулирующие клапаны|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Поворотные регулирующие клапаны|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11682|HVAC и охлаждение / Регулирующие проходные и 3-х ходовые клапаны|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Регулирующие проходные и 3-х ходовые клапаны|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11780|HVAC и охлаждение / Регулирующие седельные клапаны|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Регулирующие седельные клапаны|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11713|HVAC и охлаждение / Редукторные электроприводы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Редукторные электроприводы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11673|HVAC и охлаждение / Реле давления и температуры|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Реле давления и температуры|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11742|HVAC и охлаждение / Седельные регулирующие клапаны серии VZL|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Седельные регулирующие клапаны серии VZL|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11699|HVAC и охлаждение / Система кондиционирования воздуха|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Система кондиционирования воздуха|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11697|HVAC и охлаждение / Система отопления|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Система отопления|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11756|HVAC и охлаждение / Термоэлектрические приводы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Термоэлектрические приводы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11786|HVAC и охлаждение / Фанкойлы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Фанкойлы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11799|HVAC и охлаждение / Холодильное оборудование Danfoss|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Холодильное оборудование Danfoss|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11704|HVAC и охлаждение / Электронные контроллеры тепловых пунктов|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Электронные контроллеры тепловых пунктов|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910001|HVAC и теплоснабжение|active|direct 0 / subtree 1154|HVAC и теплоснабжение|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|910009|HVAC и теплоснабжение / Автоматика HVAC|active|direct 0 / subtree 183|HVAC и теплоснабжение / Автоматика HVAC|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910010|HVAC и теплоснабжение / Водяной теплый пол|active|direct 0 / subtree 6|HVAC и теплоснабжение / Водяной теплый пол|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910011|HVAC и теплоснабжение / Комплектующие HVAC и теплоснабжения|active|direct 80 / subtree 80|HVAC и теплоснабжение / Комплектующие HVAC и теплоснабжения|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910012|HVAC и теплоснабжение / Кондиционирование и вентиляция|active|direct 0 / subtree 247|HVAC и теплоснабжение / Кондиционирование и вентиляция|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910013|HVAC и теплоснабжение / Котельное оборудование|active|direct 0 / subtree 71|HVAC и теплоснабжение / Котельное оборудование|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910014|HVAC и теплоснабжение / Насосы|active|direct 46 / subtree 46|HVAC и теплоснабжение / Насосы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910015|HVAC и теплоснабжение / Радиаторы и конвекторы|active|direct 0 / subtree 171|HVAC и теплоснабжение / Радиаторы и конвекторы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910016|HVAC и теплоснабжение / Регулирующая арматура|active|direct 0 / subtree 248|HVAC и теплоснабжение / Регулирующая арматура|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910017|HVAC и теплоснабжение / Тепловые насосы|active|direct 4 / subtree 4|HVAC и теплоснабжение / Тепловые насосы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910018|HVAC и теплоснабжение / Теплообменники|active|direct 98 / subtree 98|HVAC и теплоснабжение / Теплообменники|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910002|Автоматика и управление|active|direct 0 / subtree 100|Автоматика и управление|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|11680|Автоматика и управление|inactive|direct 0 / subtree 0|Автоматика и управление|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910115|Автоматика и управление / Аксессуары для реле|active|direct 3 / subtree 3|Автоматика и управление / Аксессуары для реле|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910116|Автоматика и управление / Аксессуары для частотных преобразователей|active|direct 2 / subtree 2|Автоматика и управление / Аксессуары для частотных преобразователей|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11731|Автоматика и управление / Выключатели - разъединители до 125A|inactive|direct 0 / subtree 0|Автоматика и управление / Выключатели - разъединители до 125A|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11681|Автоматика и управление / Дополнительное модульное оборудование|inactive|direct 0 / subtree 0|Автоматика и управление / Дополнительное модульное оборудование|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11733|Автоматика и управление / Импульсные реле|inactive|direct 0 / subtree 0|Автоматика и управление / Импульсные реле|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910019|Автоматика и управление / Кнопки, индикаторы и посты управления|active|direct 15 / subtree 15|Автоматика и управление / Кнопки, индикаторы и посты управления|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910020|Автоматика и управление / Контроллеры АВР|active|direct 3 / subtree 3|Автоматика и управление / Контроллеры АВР|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910021|Автоматика и управление / Контрольно-измерительные приборы|active|direct 16 / subtree 16|Автоматика и управление / Контрольно-измерительные приборы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11715|Автоматика и управление / Контрольно-измерительные приборы|inactive|direct 0 / subtree 0|Автоматика и управление / Контрольно-измерительные приборы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11708|Автоматика и управление / Модульные контакторы CX³|inactive|direct 0 / subtree 0|Автоматика и управление / Модульные контакторы CX³|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11709|Автоматика и управление / Модульные контакторы CX³ до 63A|inactive|direct 0 / subtree 0|Автоматика и управление / Модульные контакторы CX³ до 63A|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910022|Автоматика и управление / Промежуточные реле и таймеры|active|direct 26 / subtree 26|Автоматика и управление / Промежуточные реле и таймеры|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910023|Автоматика и управление / Реле контроля и защиты|active|direct 18 / subtree 18|Автоматика и управление / Реле контроля и защиты|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11732|Автоматика и управление / Таймеры и реле времени|inactive|direct 0 / subtree 0|Автоматика и управление / Таймеры и реле времени|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910117|Автоматика и управление / Частотные преобразователи|active|direct 17 / subtree 17|Автоматика и управление / Частотные преобразователи|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11610|Акции|inactive|direct 0 / subtree 0|не canonical category; marketing label/collection only|keep inactive; convert/use as marketing label only if needed|high|Promotion is commercial state/label, not engineering taxonomy.|yes - confirm label/archive policy|
|11618|Водяное отопление и котельная|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная|keep inactive until manual review decides alias/subroot/root split|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11790|Водяное отопление и котельная / Аксессуары для радиаторов Korado|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Аксессуары для радиаторов Korado|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11660|Водяное отопление и котельная / Бойлеры-аккумуляторы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Бойлеры-аккумуляторы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11772|Водяное отопление и котельная / Бойлеры-аккумуляторы, баки для воды|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Бойлеры-аккумуляторы, баки для воды|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11752|Водяное отопление и котельная / Внутрипольные конвекторы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Внутрипольные конвекторы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11706|Водяное отопление и котельная / Водяное радиаторное отопление|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Водяное радиаторное отопление|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11634|Водяное отопление и котельная / Водяные конвекторы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Водяные конвекторы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11619|Водяное отопление и котельная / Водяные теплые полы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Водяные теплые полы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11747|Водяное отопление и котельная / Дополнительные принадлежности котельного оборудования|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Дополнительные принадлежности котельного оборудования|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11757|Водяное отопление и котельная / Коллекторы и аксессуары|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Коллекторы и аксессуары|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11778|Водяное отопление и котельная / Комнатные термостаты|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Комнатные термостаты|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11666|Водяное отопление и котельная / Комнатные термостаты и пульты управления|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Комнатные термостаты и пульты управления|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11827|Водяное отопление и котельная / Компактные смесители и смесительные узлы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Компактные смесители и смесительные узлы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11637|Водяное отопление и котельная / Конденсационные настенные газовые котлы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Конденсационные настенные газовые котлы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11667|Водяное отопление и котельная / Котельное оборудование|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Котельное оборудование|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11792|Водяное отопление и котельная / Напольные чугунные газовые котлы с атмосферной горелкой|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Напольные чугунные газовые котлы с атмосферной горелкой|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11793|Водяное отопление и котельная / Настенные газовые котлы Beretta|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Настенные газовые котлы Beretta|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11835|Водяное отопление и котельная / Настенные газовые котлы Riello|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Настенные газовые котлы Riello|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11836|Водяное отопление и котельная / Настенные газовые проточные водонагреватели|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Настенные газовые проточные водонагреватели|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11686|Водяное отопление и котельная / Отопительные приборы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Отопительные приборы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11703|Водяное отопление и котельная / Термоклапаны и термоголовки|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Термоклапаны и термоголовки|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11817|Водяное отопление и котельная / Термостатические элементы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Термостатические элементы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11739|Водяное отопление и котельная / Термоэлектрические приводы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Термоэлектрические приводы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11791|Водяное отопление и котельная / Трубчатые радиаторы|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Трубчатые радиаторы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11814|Водяное отопление и котельная / Трубы и фитинги Danfoss|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Трубы и фитинги Danfoss|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11832|Водяное отопление и котельная / Элементы электрической регулировки|inactive|direct 0 / subtree 0|HVAC и теплоснабжение / Водяное отопление и котельная / Элементы электрической регулировки|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11840|Запчасти и сервис|inactive|direct 0 / subtree 0|Запчасти и сервис|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910003|Кабель, кабель-каналы и монтаж|active|direct 0 / subtree 381|Кабель, кабель-каналы и монтаж|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|11614|Кабельные системы|inactive|direct 0 / subtree 0|Кабель, кабель-каналы и монтаж|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910004|Освещение|active|direct 0 / subtree 102|Освещение|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|11650|Освещение|inactive|direct 0 / subtree 0|Освещение|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910031|Освещение / Аварийное и эвакуационное освещение|active|direct 20 / subtree 20|Освещение / Аварийное и эвакуационное освещение|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910032|Освещение / Бра|active|direct 22 / subtree 22|Освещение / Бра|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11651|Освещение / Бра|inactive|direct 0 / subtree 0|Освещение / Бра|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910033|Освещение / Влагозащищенные светильники|active|direct 1 / subtree 1|Освещение / Влагозащищенные светильники|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11813|Освещение / Водостойкие светильники|inactive|direct 0 / subtree 0|Освещение / Водостойкие светильники|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11658|Освещение / Домашнее освещение|inactive|direct 0 / subtree 0|Освещение / Домашнее освещение|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910034|Освещение / Лампы и источники света|active|direct 33 / subtree 33|Освещение / Лампы и источники света|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910035|Освещение / Люстры|active|direct 3 / subtree 3|Освещение / Люстры|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11760|Освещение / Люстры|inactive|direct 0 / subtree 0|Освещение / Люстры|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11784|Освещение / Офисное и промышленное освещение|inactive|direct 0 / subtree 0|Освещение / Офисное и промышленное освещение|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910036|Освещение / Офисное и промышленное освещение|active|direct 15 / subtree 15|Освещение / Офисное и промышленное освещение|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11823|Освещение / Потолочные светильники|inactive|direct 0 / subtree 0|Освещение / Потолочные светильники|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910037|Освещение / Потолочные светильники|active|direct 1 / subtree 1|Освещение / Потолочные светильники|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11785|Освещение / Торшеры|inactive|direct 0 / subtree 0|Освещение / Торшеры|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910038|Освещение / Торшеры|active|direct 1 / subtree 1|Освещение / Торшеры|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910039|Освещение / Точечные светильники|active|direct 6 / subtree 6|Освещение / Точечные светильники|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910005|Розетки и выключатели|active|direct 0 / subtree 1675|Розетки и выключатели|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|11608|Розетки и выключатели|inactive|direct 0 / subtree 0|Розетки и выключатели|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11828|Розетки и выключатели / Arteor Soft Aluminum|inactive|direct 0 / subtree 0|Розетки и выключатели / Arteor Soft Aluminum|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11654|Розетки и выключатели / Legrand серия Arteor|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Arteor|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11613|Розетки и выключатели / Legrand серия Cariva|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Cariva|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11656|Розетки и выключатели / Legrand серия Celiane|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Celiane|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11794|Розетки и выключатели / Legrand серия Inspiria|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Inspiria|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11622|Розетки и выключатели / Legrand серия Mallia Senses|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Mallia Senses|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11688|Розетки и выключатели / Legrand серия Mosaic|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Mosaic|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11640|Розетки и выключатели / Legrand серия Niloe|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Niloe|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11638|Розетки и выключатели / Legrand серия Niloe Step|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Niloe Step|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11819|Розетки и выключатели / Legrand серия Plexo IP 55/ IP 66|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Plexo IP 55/ IP 66|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11684|Розетки и выключатели / Legrand серия Quteo/Forix|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Quteo/Forix|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11630|Розетки и выключатели / Legrand серия Suno|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Suno|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11652|Розетки и выключатели / Legrand серия Valena Allure|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Valena Allure|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11806|Розетки и выключатели / Legrand серия Valena Classic|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Valena Classic|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11691|Розетки и выключатели / Legrand серия Valena Life|inactive|direct 0 / subtree 0|Розетки и выключатели / Legrand серия Valena Life|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11837|Розетки и выключатели / Mallia Brushed Aluminium|inactive|direct 0 / subtree 0|Розетки и выключатели / Mallia Brushed Aluminium|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11769|Розетки и выключатели / Mosaic Eliocad|inactive|direct 0 / subtree 0|Розетки и выключатели / Mosaic Eliocad|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11829|Розетки и выключатели / Plexo IP 55|inactive|direct 0 / subtree 0|Розетки и выключатели / Plexo IP 55|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11665|Розетки и выключатели / Лицевые панели Valena Allure|inactive|direct 0 / subtree 0|Розетки и выключатели / Лицевые панели Valena Allure|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11777|Розетки и выключатели / Лицевые панели Valena Life|inactive|direct 0 / subtree 0|Розетки и выключатели / Лицевые панели Valena Life|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910040|Розетки и выключатели / Лицевые панели и клавиши|active|direct 267 / subtree 267|Розетки и выключатели / Лицевые панели и клавиши|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910041|Розетки и выключатели / Механизмы|active|direct 0 / subtree 796|Розетки и выключатели / Механизмы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11809|Розетки и выключатели / Механизмы Celiane|inactive|direct 0 / subtree 0|Розетки и выключатели / Механизмы Celiane|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11609|Розетки и выключатели / Механизмы Mosaic|inactive|direct 0 / subtree 0|Розетки и выключатели / Механизмы Mosaic|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11763|Розетки и выключатели / Механизмы Valena Allure/Life|inactive|direct 0 / subtree 0|Розетки и выключатели / Механизмы Valena Allure/Life|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910042|Розетки и выключатели / Монтажные коробки, суппорты и аксессуары|active|direct 89 / subtree 89|Розетки и выключатели / Монтажные коробки, суппорты и аксессуары|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910043|Розетки и выключатели / Рамки|active|direct 464 / subtree 464|Розетки и выключатели / Рамки|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11676|Розетки и выключатели / Рамки Arteor|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Arteor|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11679|Розетки и выключатели / Рамки Celiane|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Celiane|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11834|Розетки и выключатели / Рамки Inspiria|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Inspiria|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11775|Розетки и выключатели / Рамки Mosaic|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Mosaic|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11735|Розетки и выключатели / Рамки Niloe/Etika|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Niloe/Etika|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11839|Розетки и выключатели / Рамки Suno|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Suno|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11796|Розетки и выключатели / Рамки Valena Allure|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Valena Allure|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11789|Розетки и выключатели / Рамки Valena Life|inactive|direct 0 / subtree 0|Розетки и выключатели / Рамки Valena Life|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910120|Розетки и выключатели / Удлинители и многорозеточные блоки|active|direct 59 / subtree 59|Розетки и выключатели / Удлинители и многорозеточные блоки|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11811|Розетки и выключатели / Универсальные суппорты Mosaic/Celiane|inactive|direct 0 / subtree 0|Розетки и выключатели / Универсальные суппорты Mosaic/Celiane|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11625|Силовое оборудование и UPS|inactive|direct 0 / subtree 0|Электрика и щитовое оборудование / Силовое оборудование и UPS|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910006|Трубопроводная арматура и гидравлика|active|direct 0 / subtree 202|Трубопроводная арматура и гидравлика|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|11662|Трубопроводная арматура и гидравлика|inactive|direct 0 / subtree 0|Трубопроводная арматура и гидравлика|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11611|Щиты и шкафы|inactive|direct 0 / subtree 0|Электрика и щитовое оборудование / Щиты и шкафы|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11607|Электрика|inactive|direct 0 / subtree 0|Электрика и щитовое оборудование|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11626|Электрика / Монтажное оборудование и промышленные разъемы|inactive|direct 0 / subtree 0|Электрика и щитовое оборудование / Монтажное оборудование и промышленные разъемы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11716|Электрика / Трансформаторы управления и питания электрооборудования|inactive|direct 0 / subtree 0|Электрика и щитовое оборудование / Трансформаторы управления и питания электрооборудования|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11629|Электрика / Электротехнические изделия GEYA (Китай)|inactive|direct 0 / subtree 0|Электрика и щитовое оборудование / Электротехнические изделия GEYA (Китай)|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910007|Электрика и щитовое оборудование|active|direct 0 / subtree 1450|Электрика и щитовое оборудование|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|910050|Электрика и щитовое оборудование / UPS и стабилизация питания|active|direct 0 / subtree 40|Электрика и щитовое оборудование / UPS и стабилизация питания|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910051|Электрика и щитовое оборудование / Автоматы и защита|active|direct 0 / subtree 813|Электрика и щитовое оборудование / Автоматы и защита|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910052|Электрика и щитовое оборудование / Клеммы, шины и распределительные блоки|active|direct 21 / subtree 21|Электрика и щитовое оборудование / Клеммы, шины и распределительные блоки|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910053|Электрика и щитовое оборудование / Контакторы и пускатели|active|direct 93 / subtree 96|Электрика и щитовое оборудование / Контакторы и пускатели|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910054|Электрика и щитовое оборудование / Промышленные розетки, вилки и разъемы|active|direct 139 / subtree 139|Электрика и щитовое оборудование / Промышленные розетки, вилки и разъемы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910055|Электрика и щитовое оборудование / Трансформаторы и блоки питания|active|direct 13 / subtree 13|Электрика и щитовое оборудование / Трансформаторы и блоки питания|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910056|Электрика и щитовое оборудование / Щиты, шкафы и боксы|active|direct 0 / subtree 259|Электрика и щитовое оборудование / Щиты, шкафы и боксы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910057|Электрика и щитовое оборудование / Электромонтажное оборудование|active|direct 0 / subtree 69|Электрика и щитовое оборудование / Электромонтажное оборудование|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|910008|Электрическое отопление|active|direct 0 / subtree 242|Электрическое отопление|keep as canonical public root|high|Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.|no|
|11616|Электрическое отопление|inactive|direct 0 / subtree 0|Электрическое отопление|keep inactive as legacy alias/migration source; do not delete|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11766|Электрическое отопление / Airelec серия Intuis Tactic Pro|inactive|direct 0 / subtree 0|Электрическое отопление / Airelec серия Intuis Tactic Pro|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910058|Электрическое отопление / Автоматика электрического отопления|active|direct 8 / subtree 8|Электрическое отопление / Автоматика электрического отопления|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11802|Электрическое отопление / Аксессуары Devi и Airelec|inactive|direct 0 / subtree 0|Электрическое отопление / Аксессуары Devi и Airelec|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11647|Электрическое отопление / Двухжильные нагревательные кабели|inactive|direct 0 / subtree 0|Электрическое отопление / Двухжильные нагревательные кабели|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11826|Электрическое отопление / Двухжильные нагревательные кабели ADPSV|inactive|direct 0 / subtree 0|Электрическое отопление / Двухжильные нагревательные кабели ADPSV|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11768|Электрическое отопление / Двухжильные нагревательные кабели ADSV+|inactive|direct 0 / subtree 0|Электрическое отопление / Двухжильные нагревательные кабели ADSV+|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11648|Электрическое отопление / Кабельные электрические системы обогрева DEVI (Danfoss)|inactive|direct 0 / subtree 0|Электрическое отопление / Кабельные электрические системы обогрева DEVI (Danfoss)|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11632|Электрическое отопление / Кабельные электрические системы обогрева Fenix|inactive|direct 0 / subtree 0|Электрическое отопление / Кабельные электрические системы обогрева Fenix|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11617|Электрическое отопление / Кабельные электрические системы обогрева HIF|inactive|direct 0 / subtree 0|Электрическое отопление / Кабельные электрические системы обогрева HIF|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910059|Электрическое отопление / Кабельный обогрев|active|direct 0 / subtree 173|Электрическое отопление / Кабельный обогрев|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11646|Электрическое отопление / Нагревательные электрические маты|inactive|direct 0 / subtree 0|Электрическое отопление / Нагревательные электрические маты|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11705|Электрическое отопление / Нагревательные электрические маты Fenix|inactive|direct 0 / subtree 0|Электрическое отопление / Нагревательные электрические маты Fenix|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11675|Электрическое отопление / Саморегулируемые нагревательные кабели|inactive|direct 0 / subtree 0|Электрическое отопление / Саморегулируемые нагревательные кабели|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11762|Электрическое отопление / Система беспроводного управления|inactive|direct 0 / subtree 0|Электрическое отопление / Система беспроводного управления|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910060|Электрическое отопление / Терморегуляторы|active|direct 38 / subtree 38|Электрическое отопление / Терморегуляторы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11621|Электрическое отопление / Терморегуляторы|inactive|direct 0 / subtree 0|Электрическое отопление / Терморегуляторы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910061|Электрическое отопление / Электрические конвекторы|active|direct 11 / subtree 11|Электрическое отопление / Электрические конвекторы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11719|Электрическое отопление / Электрические конвекторы|inactive|direct 0 / subtree 0|Электрическое отопление / Электрические конвекторы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|11803|Электрическое отопление / Электрические котлы|inactive|direct 0 / subtree 0|Электрическое отопление / Электрические котлы|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
|910062|Электрическое отопление / Электрические котлы|active|direct 12 / subtree 12|Электрическое отопление / Электрические котлы|review only if parent/root mapping changes|medium|Child category should follow its canonical root mapping; no mass movement without review.|no|
|11810|Электрическое отопление / Электрический обогрев зеркал Ecofilm MHF|inactive|direct 0 / subtree 0|Электрическое отопление / Электрический обогрев зеркал Ecofilm MHF|keep hidden as legacy source; map only via dry-run/manual review|medium|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|yes|
## 5. Required branch-by-branch analysis
### Электрика — category_id 11607
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `Электрика и щитовое оборудование`
- Proposed action: keep inactive as legacy alias/migration source; do not delete
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: old broad electrical root should not be public. Treat as legacy alias/migration source toward `Электрика и щитовое оборудование`; children must be reviewed by actual system use.
### Электрика и щитовое оборудование — category_id 910007
- Status: active
- Product count: direct 0, subtree 1450
- Proposed canonical path: `Электрика и щитовое оборудование`
- Proposed action: keep as canonical public root
- Engineering reason: Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.
- Decision: keep as active canonical root for switchgear, protection, panels, distribution, DIN-related equipment.
### Розетки и выключатели — category_id 11608
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `Розетки и выключатели`
- Proposed action: keep inactive as legacy alias/migration source; do not delete
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: keep active branch as canonical; old inactive branch is alias/migration source. Compatibility must later be governed by brand/series/mechanism/frame facts, not only category name.
### Розетки и выключатели — category_id 910005
- Status: active
- Product count: direct 0, subtree 1675
- Proposed canonical path: `Розетки и выключатели`
- Proposed action: keep as canonical public root
- Engineering reason: Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.
- Decision: keep active branch as canonical; old inactive branch is alias/migration source. Compatibility must later be governed by brand/series/mechanism/frame facts, not only category name.
### Освещение — category_id 910004
- Status: active
- Product count: direct 0, subtree 102
- Proposed canonical path: `Освещение`
- Proposed action: keep as canonical public root
- Engineering reason: Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.
- Decision: keep active branch as canonical. Old inactive branch should remain hidden alias/migration source until dry-run validates descendants. Do not confuse switch `подсветка` text with lighting category.
### Освещение — category_id 11650
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `Освещение`
- Proposed action: keep inactive as legacy alias/migration source; do not delete
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: keep active branch as canonical. Old inactive branch should remain hidden alias/migration source until dry-run validates descendants. Do not confuse switch `подсветка` text with lighting category.
### Электрическое отопление — category_id 910008
- Status: active
- Product count: direct 0, subtree 242
- Proposed canonical path: `Электрическое отопление`
- Proposed action: keep as canonical public root
- Engineering reason: Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.
- Decision: active root is canonical for electric heating/electric warm floor. Old inactive duplicate remains migration source. HVAC/hydronic terms require review before any movement.
### Электрическое отопление — category_id 11616
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `Электрическое отопление`
- Proposed action: keep inactive as legacy alias/migration source; do not delete
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: active root is canonical for electric heating/electric warm floor. Old inactive duplicate remains migration source. HVAC/hydronic terms require review before any movement.
### HVAC и теплоснабжение — category_id 910001
- Status: active
- Product count: direct 0, subtree 1154
- Proposed canonical path: `HVAC и теплоснабжение`
- Proposed action: keep as canonical public root
- Engineering reason: Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.
- Decision: keep active root for now, but review split between HVAC/cooling/heating/hydronic systems before relationship rules or filters.
### HVAC и охлаждение — category_id 11615
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `HVAC и теплоснабжение`
- Proposed action: keep inactive until manual review decides alias/subroot/root split
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: inactive old/candidate branch. Do not archive blindly: may represent cooling-specific business language. Requires owner/manual review whether to alias into HVAC root or revive as canonical cooling branch.
### Водяное отопление и котельная — category_id 11618
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `HVAC и теплоснабжение / Водяное отопление и котельная`
- Proposed action: keep inactive until manual review decides alias/subroot/root split
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: inactive but business-important. Requires manual review whether it becomes canonical root or sub-branch under HVAC/теплоснабжение; do not activate/move products yet.
### Автоматика и управление — category_id 910002
- Status: active
- Product count: direct 0, subtree 100
- Proposed canonical path: `Автоматика и управление`
- Proposed action: keep as canonical public root
- Engineering reason: Active root already matches current engineering/public taxonomy; keep unless owner changes canonical root list.
- Decision: active root is canonical for automation/control. Old inactive duplicate is migration source/alias. Must not be used to auto-link thermostats/HVAC controls without compatibility review.
### Автоматика и управление — category_id 11680
- Status: inactive
- Product count: direct 0, subtree 0
- Proposed canonical path: `Автоматика и управление`
- Proposed action: keep inactive as legacy alias/migration source; do not delete
- Engineering reason: Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.
- Decision: active root is canonical for automation/control. Old inactive duplicate is migration source/alias. Must not be used to auto-link thermostats/HVAC controls without compatibility review.
## 6. Categories requiring manual review first
|category_id|current_path|status|product_count|reason|
|---|---|---|---|---|
|11615|HVAC и охлаждение|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11781|HVAC и охлаждение / Автоматические регуляторы давления|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11700|HVAC и охлаждение / Балансировочные клапаны|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11782|HVAC и охлаждение / Зональные клапаны|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11774|HVAC и охлаждение / Комбинированные балансировочные клапаны AB-QM|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11672|HVAC и охлаждение / Пластинчатые паяные теплообменники|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11783|HVAC и охлаждение / Поворотные регулирующие клапаны|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11682|HVAC и охлаждение / Регулирующие проходные и 3-х ходовые клапаны|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11780|HVAC и охлаждение / Регулирующие седельные клапаны|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11713|HVAC и охлаждение / Редукторные электроприводы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11673|HVAC и охлаждение / Реле давления и температуры|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11742|HVAC и охлаждение / Седельные регулирующие клапаны серии VZL|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11699|HVAC и охлаждение / Система кондиционирования воздуха|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11697|HVAC и охлаждение / Система отопления|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11756|HVAC и охлаждение / Термоэлектрические приводы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11786|HVAC и охлаждение / Фанкойлы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11799|HVAC и охлаждение / Холодильное оборудование Danfoss|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11704|HVAC и охлаждение / Электронные контроллеры тепловых пунктов|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11680|Автоматика и управление|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11731|Автоматика и управление / Выключатели - разъединители до 125A|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11681|Автоматика и управление / Дополнительное модульное оборудование|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11733|Автоматика и управление / Импульсные реле|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11715|Автоматика и управление / Контрольно-измерительные приборы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11708|Автоматика и управление / Модульные контакторы CX³|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11709|Автоматика и управление / Модульные контакторы CX³ до 63A|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11732|Автоматика и управление / Таймеры и реле времени|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11610|Акции|inactive|direct 0 / subtree 0|Promotion is commercial state/label, not engineering taxonomy.|
|11618|Водяное отопление и котельная|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11790|Водяное отопление и котельная / Аксессуары для радиаторов Korado|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11660|Водяное отопление и котельная / Бойлеры-аккумуляторы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11772|Водяное отопление и котельная / Бойлеры-аккумуляторы, баки для воды|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11752|Водяное отопление и котельная / Внутрипольные конвекторы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11706|Водяное отопление и котельная / Водяное радиаторное отопление|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11634|Водяное отопление и котельная / Водяные конвекторы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11619|Водяное отопление и котельная / Водяные теплые полы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11747|Водяное отопление и котельная / Дополнительные принадлежности котельного оборудования|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11757|Водяное отопление и котельная / Коллекторы и аксессуары|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11778|Водяное отопление и котельная / Комнатные термостаты|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11666|Водяное отопление и котельная / Комнатные термостаты и пульты управления|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11827|Водяное отопление и котельная / Компактные смесители и смесительные узлы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11637|Водяное отопление и котельная / Конденсационные настенные газовые котлы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11667|Водяное отопление и котельная / Котельное оборудование|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11792|Водяное отопление и котельная / Напольные чугунные газовые котлы с атмосферной горелкой|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11793|Водяное отопление и котельная / Настенные газовые котлы Beretta|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11835|Водяное отопление и котельная / Настенные газовые котлы Riello|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11836|Водяное отопление и котельная / Настенные газовые проточные водонагреватели|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11686|Водяное отопление и котельная / Отопительные приборы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11703|Водяное отопление и котельная / Термоклапаны и термоголовки|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11817|Водяное отопление и котельная / Термостатические элементы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11739|Водяное отопление и котельная / Термоэлектрические приводы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11791|Водяное отопление и котельная / Трубчатые радиаторы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11814|Водяное отопление и котельная / Трубы и фитинги Danfoss|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11832|Водяное отопление и котельная / Элементы электрической регулировки|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11840|Запчасти и сервис|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11614|Кабельные системы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11650|Освещение|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11651|Освещение / Бра|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11813|Освещение / Водостойкие светильники|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11658|Освещение / Домашнее освещение|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11760|Освещение / Люстры|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11784|Освещение / Офисное и промышленное освещение|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11823|Освещение / Потолочные светильники|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11785|Освещение / Торшеры|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11608|Розетки и выключатели|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11828|Розетки и выключатели / Arteor Soft Aluminum|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11654|Розетки и выключатели / Legrand серия Arteor|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11613|Розетки и выключатели / Legrand серия Cariva|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11656|Розетки и выключатели / Legrand серия Celiane|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11794|Розетки и выключатели / Legrand серия Inspiria|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11622|Розетки и выключатели / Legrand серия Mallia Senses|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11688|Розетки и выключатели / Legrand серия Mosaic|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11640|Розетки и выключатели / Legrand серия Niloe|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11638|Розетки и выключатели / Legrand серия Niloe Step|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11819|Розетки и выключатели / Legrand серия Plexo IP 55/ IP 66|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11684|Розетки и выключатели / Legrand серия Quteo/Forix|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11630|Розетки и выключатели / Legrand серия Suno|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11652|Розетки и выключатели / Legrand серия Valena Allure|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11806|Розетки и выключатели / Legrand серия Valena Classic|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11691|Розетки и выключатели / Legrand серия Valena Life|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11837|Розетки и выключатели / Mallia Brushed Aluminium|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11769|Розетки и выключатели / Mosaic Eliocad|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11829|Розетки и выключатели / Plexo IP 55|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11665|Розетки и выключатели / Лицевые панели Valena Allure|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11777|Розетки и выключатели / Лицевые панели Valena Life|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11809|Розетки и выключатели / Механизмы Celiane|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11609|Розетки и выключатели / Механизмы Mosaic|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11763|Розетки и выключатели / Механизмы Valena Allure/Life|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11676|Розетки и выключатели / Рамки Arteor|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11679|Розетки и выключатели / Рамки Celiane|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11834|Розетки и выключатели / Рамки Inspiria|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11775|Розетки и выключатели / Рамки Mosaic|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11735|Розетки и выключатели / Рамки Niloe/Etika|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11839|Розетки и выключатели / Рамки Suno|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11796|Розетки и выключатели / Рамки Valena Allure|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11789|Розетки и выключатели / Рамки Valena Life|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11811|Розетки и выключатели / Универсальные суппорты Mosaic/Celiane|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11625|Силовое оборудование и UPS|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11662|Трубопроводная арматура и гидравлика|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11611|Щиты и шкафы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11607|Электрика|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11626|Электрика / Монтажное оборудование и промышленные разъемы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11716|Электрика / Трансформаторы управления и питания электрооборудования|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11629|Электрика / Электротехнические изделия GEYA (Китай)|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11616|Электрическое отопление|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11766|Электрическое отопление / Airelec серия Intuis Tactic Pro|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11802|Электрическое отопление / Аксессуары Devi и Airelec|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11647|Электрическое отопление / Двухжильные нагревательные кабели|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11826|Электрическое отопление / Двухжильные нагревательные кабели ADPSV|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11768|Электрическое отопление / Двухжильные нагревательные кабели ADSV+|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11648|Электрическое отопление / Кабельные электрические системы обогрева DEVI (Danfoss)|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11632|Электрическое отопление / Кабельные электрические системы обогрева Fenix|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11617|Электрическое отопление / Кабельные электрические системы обогрева HIF|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11646|Электрическое отопление / Нагревательные электрические маты|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11705|Электрическое отопление / Нагревательные электрические маты Fenix|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11675|Электрическое отопление / Саморегулируемые нагревательные кабели|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11762|Электрическое отопление / Система беспроводного управления|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11621|Электрическое отопление / Терморегуляторы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11719|Электрическое отопление / Электрические конвекторы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11803|Электрическое отопление / Электрические котлы|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
|11810|Электрическое отопление / Электрический обогрев зеркал Ecofilm MHF|inactive|direct 0 / subtree 0|Inactive branch may be historical alias; keep hidden until alias/archive policy is approved.|
## 7. Risks
- Inactive categories with subtree products may still be operational migration sources; deleting them can break links/history.
- Some root names are semantically close but not equivalent: HVAC/cooling, hydronic heating, electric warm floor and automation controls overlap in real installations.
- Keyword mismatch reports can false-positive, especially words like `подсветка`, heating/cooling power or control terms.
- `product_categories` and direct product category fields must stay consistent in any future apply.
- Category cleanup can affect public navigation, CategoryPage filters, ProductPage breadcrumbs and AI selection rules.
## 8. Recommended next approval step
Approve ART-19 read-only conflict review for warm floor / thermostat / HVAC categories, and separately approve a dry-run-only taxonomy mapping script for ART-22. No DB writes, no migrations and no product moves should happen before those review artifacts exist.
## 9. Verification / no-change confirmation
- SQLite opened read-only with `mode=ro`.
- DB size before/after analysis: 21876736 bytes.
- DB mtime_ns before/after analysis: 1780751044888136041.
- Runtime code was not changed by this analysis.
- Production/VPS/nginx/systemd were not touched.
- Extra API spend = 0 USD.
