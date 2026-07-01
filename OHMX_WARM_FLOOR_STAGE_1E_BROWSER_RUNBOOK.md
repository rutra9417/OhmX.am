# OHMX Warm Floor Stage 1E Browser Runbook

## Environment
- Frontend URL: `http://127.0.0.1:5173/tools/warm-floor`
- Backend URL: `http://127.0.0.1:8081`
- Expected frontend PID: `2718068`
- Expected backend PID: `2750759`
- Backend health observed: `{"ok":true,"service":"ohmx-am-server"}`

## Wizard implementation
- Route: `client/src/App.tsx`, `/tools/warm-floor` -> `WarmFloorCalculatorPage`
- Page component: `client/src/pages/WarmFloorCalculatorPage.tsx`
- Wizard component: `client/src/features/warmFloor/components/WarmFloorCalculator.tsx`
- State/store: `client/src/features/warmFloor/store/useWarmFloorStore.ts`
- State types: `client/src/features/warmFloor/types/calculatorState.ts`
- Submit handler: `calculate()` in `useWarmFloorStore.ts`
- API endpoint: `POST /api/tools/warm-floor/recommendations`
- Transition handlers: `startGuided`, `nextStep`, `prevStep`, `reset` from the Zustand store.

## Exact step sequence

### Step 0 — Landing
- UI title: `Профессиональный подбор электрического тёплого пола`
- Control: button text `Начать профессиональный расчёт`
- Stable selector: `button` with exact text `Начать профессиональный расчёт`
- Action: click; wait for `main h2` text `Где будет тёплый пол?`

### Step 1
- Internal id: `roomType`
- UI title: `Где будет тёплый пол?`
- State field: `roomType`
- Control type: option cards implemented as `button`
- Options/values: `bathroom`, `kitchen`, `living_room`, `bedroom`, `balcony`, `corridor`, `other` (labels: Ванная комната, Кухня, Гостиная, Спальня, Балкон / Лоджия, Коридор / Прихожая, Другое)
- Stable selector: button text containing desired label, e.g. `Гостиная`
- Test value AUTO: `Гостиная` -> `living_room`
- Test value WET ZONE: `Ванная комната` -> `bathroom`
- Next condition: option click immediately advances to Step 2.

### Step 2
- Internal id: `roomAreaM2`
- UI title: `Общая площадь помещения`
- State field: `area`
- Control type: `input[type=number]`
- Default value: `10`
- Test value: `12`
- Stable selector: `main input[type="number"]`
- Next selector: button exact text `Продолжить`
- Expected next state: Step 3, `Полезная площадь укладки`.

### Step 3
- Internal id: `installationAreaM2`
- UI title: `Полезная площадь укладки`
- State field: `installationAreaM2`
- Control type: `input[type=number]`
- Default after Step 2: current install area, commonly `8` unless changed.
- Test value: `9.6` for 12 m² room.
- Stable selector: `main input[type="number"]`
- Next selector: button exact text `Продолжить`
- Expected next state: Step 4, `Какой пирог пола?`.

### Step 4
- Internal id: `substrateType`
- UI title: `Какой пирог пола?`
- State field: `substrate`
- Control type: option card buttons
- Options/values: `concrete_screed`, `tile_adhesive`, `old_tile`, `wood`, `insulation_board`, `other`
- Test value AUTO/CABLE: `Бетонная стяжка` -> `concrete_screed`
- Test value MAT: `Плиточный клей` -> `tile_adhesive`
- Stable selector: button text containing selected label.

### Step 5
- Internal id: `floorCovering`
- UI title: `Финишное покрытие пола`
- State field: `covering`
- Control type: option card buttons
- Options from settings: includes `tile`, `porcelain`, `stone`, `laminate`, `vinyl`, `engineered_wood`, `other`
- Test value: `Плитка` -> `tile`
- Stable selector: button text containing `Плитка`.

### Step 6
- Internal id: `heatingPurpose`
- UI title: `Для чего нужен нагрев?`
- State field: `heatingType`
- Control type: option card buttons
- Options/values: `comfort_floor`, `additional_heating`, `main_heating`
- Test value: `Комфортный пол` -> `comfort_floor`
- Stable selector: button text containing `Комфортный пол`.

### Step 7
- Internal id: `insulationLevel`
- UI title: `Уровень теплоизоляции`
- State field: `insulationLevel`
- Control type: option card buttons
- Options/values: `poor`, `standard`, `good`
- Test value: `Стандартная` -> `standard`
- Stable selector: button text containing `Стандартная`.

### Step 8
- Internal id: `systemType`
- UI title: `Мат, кабель или авто-подбор?`
- State field: `systemType`
- Control type: option card buttons
- Options/values: `auto`, `mat`, `cable`
- Test value AUTO: `Авто-подбор` -> `auto`
- Test value MAT: `Нагревательный мат` -> `mat`
- Test value CABLE: `Нагревательный кабель` -> `cable`
- Stable selector: button text containing one of those labels.

### Step 9
- Internal id: `brand`
- UI title: settings `brandSelection.question`, fallback `Предпочтительный бренд`
- State field: `selectedBrand`
- Control type: option card buttons
- Options: `Профессиональный авто-подбор`, plus settings brands such as `Devi (Danfoss)`, `Fenix`, `HIF`
- Test value: `Devi (Danfoss)` -> `devi`, or available concrete brand.
- Submit selector: button text `Получить инженерный результат`
- Submit handler: `calculate()`.

## Deterministic test scenarios

### AUTO
1. Click `Начать профессиональный расчёт`.
2. Click `Гостиная`.
3. Set `main input[type="number"]` to `12`; click `Продолжить`.
4. Set install area to `9.6`; click `Продолжить`.
5. Click `Бетонная стяжка`.
6. Click `Плитка`.
7. Click `Комфортный пол`.
8. Click `Стандартная`.
9. Click `Авто-подбор`.
10. Click `Devi (Danfoss)` if visible, otherwise first concrete brand.
11. Click `Получить инженерный результат`.
- Expected payload: `totalAreaM2:12`, `heatedAreaM2:9.6`, `roomPurpose:'living_room'`, `floorCovering:'tile'`, `substrateType:'concrete_screed'`, `heatingGoal:'comfort_floor'`, `insulationLevel:'standard'`, `systemPreference:'auto'`, `wetZone:false`, `preferredBrands:['devi']` if Devi selected.

### MAT
- Same as AUTO, but substrate can be `Плиточный клей` and system step is `Нагревательный мат`.
- Expected payload difference: `systemPreference:'mat'`, `substrateType:'tile_adhesive'` if selected.

### CABLE
- Same as AUTO, but system step is `Нагревательный кабель`.
- Expected payload difference: `systemPreference:'cable'`.

### WET ZONE
- Select `Ванная комната`, `Плитка`, `Нагревательный мат`.
- Expected payload: `roomPurpose:'bathroom'`, `wetZone:true`, `systemPreference:'mat'`.
- Expected UI: result or safe fallback plus wet-zone/protection warning.

### BRAND
- Select concrete brand card, e.g. `Devi (Danfoss)`.
- Expected payload: `preferredBrands:['devi']`.
- Expected response/result: preferred-brand scoring or safe fallback, not a strict promise of only that brand.

## Request contract
- Endpoint: `/api/tools/warm-floor/recommendations`
- Method: `POST`
- Payload fields from frontend:
  - `totalAreaM2` <- `state.area`
  - `heatedAreaM2` <- `state.installationAreaM2`
  - `roomPurpose` <- `state.roomType`
  - `heatingGoal` <- `state.heatingType`
  - `floorCovering` <- `state.covering`
  - `substrateType` <- `state.substrate`
  - `insulationLevel` <- `state.insulationLevel`
  - `systemPreference` <- `state.systemType`, allowed `auto | mat | cable`
  - `wetZone` <- `state.roomType === 'bathroom'`
  - `preferredBrands` <- `state.selectedBrand ? [state.selectedBrand] : []`
- UI exists but not in payload: no explicit separate wet-zone toggle; wet zone is derived from bathroom.

## DOM validation result
- Verified: backend health, page load, start button text selector with wait, room selection by text, number step, continue button, Step 3, Step 4.
- Verified back navigation: from Step 4 to Step 3 via `main button` index 1 (arrow button) in current DOM.
- Selector limitations: there are no `data-testid`, `name`, or `id` hooks for wizard controls. Preferred practical selectors are exact button text and `main input[type="number"]`; back arrow currently lacks accessible label and requires scoped structural selector.
- Snapshot limitations: accessibility snapshots previously did not update reliably immediately after clicks; use DOM evaluation with waits.

## Potential defects found
1. Wizard controls lack stable testing hooks (`data-testid`, `name`, or ids); full browser QA must rely on visible text and one structural selector for back.
2. Back arrow has no accessible name/label, making deterministic automation and accessibility weaker.
