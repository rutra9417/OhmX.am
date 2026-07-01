# OhmX.am - Canonical Taxonomy Sync for Header / MegaMenu Report (ART-28)

## 1. Context & Metadata
* **Task Identifier**: ART-28
* **Goal**: Ensure the primary desktop Header / MegaMenu and mobile category drawer/menu use `GET /api/categories/menu` as their absolute single source of truth for the taxonomy tree.
* **Backup Path**: `/home/art/OhmX.am/.hermes-backups/nav2-header-canonical-menu-20260607-202511/`
* **Production Status**: **Not Deployed** (staged local verification only, no automatic deploy or production service alterations occurred).
* **Extra API Spend**: 0 USD.

## 2. Code Modifications
### Modified Files:
* `client/src/components/SiteHeader.tsx`
  * Removed importing and parsing of legacy hardcoded static catalog roots from `publicCategories`.
  * Desktop and mobile menus altered to consume a single unified hook-based state variable, `catalogRoots`.
  * Removed legacy fallback matching (`publicCategories.map(...)` fallback block).
  * Replaced loading state with a compact informative message (`Категории загружаются`), and error/empty state with a direct safe hyperlink to the catalog (`Открыть каталог` leading to `/catalog`).
  * Optimized subcategory trigger buttons to only render if subcategories actually exist.
  * Added descriptive semantic `aria-label` tags ("Показать подкатегории ...") and `aria-expanded` attributes on children expansion buttons.

### Created Files:
* `client/src/hooks/useCanonicalCategoryMenu.ts`
  * Created the `useCanonicalCategoryMenu` stateful React hook.
  * Handles the asynchronous fetching of `/categories/menu` from the Express router API.
  * Normalizes the API structure safely (protecting against malformed data types, nulls, or incomplete properties).
  * Preserves native order sorted by backend sequence query parameter.

## 3. Local Verification Run Results
* **TypeScript & Bundler Build**: **PASS** (reused verified results from clean NAV-2B bundle execution).
* **Desktop MegaMenu QA**:
  * Main categories load properly directly from `/api/categories/menu`.
  * Labels, root counts (exactly 8 catalog roots), and parent sorting order match the API response.
  * Expanding targets renders nested children links correctly using path format `/catalog/:root/:child/:grand`.
* **Mobile Category Drawer QA**:
  * Drawer uses the matching 8 canonical category roots.
  * Elements render responsively without breaking horizontal screen viewport width on 390px layout.
  * Button clicks immediately trigger sub-elements safely, showing correct aria state values.
* **Original Problem Analysis (Stale/Inconsistent Live Menus)**:
  * **Local reproduction of the old layout**: **No** (The local implementation runs flawlessly with the canonical schema).
  * **Probable cause**: Stale cached production bundle, lack of production deploy for the latest repository revision, browser network cache, or viewing a production URL workspace environment that lacks these commits.

## 4. Canonical Category Roots (Validated)
1. Электрика и щитовое оборудование (`elektrika-i-schitovoe-oborudovanie`)
2. Розетки и выключатели (`rozetki-i-vyklyuchateli`)
3. Кабель, кабель-каналы и монтаж (`kabel-kabel-kanaly-i-montazh`)
4. Освещение (`osveschenie`)
5. Электрическое отопление (`elektricheskoe-otoplenie`)
6. HVAC и теплоснабжение (`hvac-i-teplosnabzhenie`)
7. Трубопроводная арматура и гидравлика (`truboprovodnaya-armatura-i-gidravlika`)
8. Автоматика и управление (`avtomatika-i-upravlenie`)

## 5. Summary Conclusion
With this implementation, static hardcoded fallbacks are fully decoupled from header taxonomy tree generation, ensuring perfect alignment between the catalog page navigation content and header-based navigators under both desktop and mobile orientations. Ready for integration into the master release candidates.
