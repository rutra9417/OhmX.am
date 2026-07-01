# OHMX Warm Floor Product Selection Contract Audit

## Executive decision

- Date/time: 2026-06-08 17:04:26 +04
- Result: **PASS** for audit completion.
- Classification: **D. BACKEND FILTERING DEFECT (live runtime) / current source appears corrected**.
- Decision: corrective implementation is **not** immediately needed in current source for systemPreference filtering; the running backend process must be refreshed/verified separately because live API replay is served by a pre-existing `node dist/server.js` process that behaves like stale code.
- Separate UI/contract hardening is recommended: response should explicitly distinguish requested preference, resolved primary system, alternatives, and fallback.

## Evidence reviewed

- `/home/art/OhmX.am/OHMX_WARM_FLOOR_STAGE_1E_BROWSER_QA.md`
- `/home/art/OhmX.am/OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md`
- `/home/art/OhmX.am/OHMX_WARM_FLOOR_STAGE_1E_BROWSER_RUNBOOK.md`
- Current source files under `server/src` and `client/src`.
- Current build output under `server/dist`.
- Two read-only local API replays against `http://127.0.0.1:8081/api/tools/warm-floor/recommendations`.

## Preflight

```text
/home/art/OhmX.am
LISTEN 0      511                             127.0.0.1:5173       0.0.0.0:*    users:(("node",pid=2718068,fd=22))           
LISTEN 0      511                             127.0.0.1:8081       0.0.0.0:*    users:(("node",pid=2750759,fd=22))           
/home/art/OhmX.am/client
/home/art/OhmX.am/server
node dist/server.js 
HTTP/1.1 200 OK
X-Powered-By: Express
Vary: Origin
Access-Control-Allow-Credentials: true
Content-Type: application/json; charset=utf-8
Content-Length: 38
ETag: W/"26-/k6lG5xw1UaMI35MEMMiiLfRc4Y"
Date: Mon, 08 Jun 2026 13:04:24 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"ok":true,"service":"ohmx-am-server"}
```

## Backend data flow

### Route

- File: `server/src/routes/tools.ts`
- Endpoint: `POST /api/tools/warm-floor/recommendations`
- Input mapping in current source:
  - `systemPreference: warmFloorSystemPreference(req.body.systemPreference)`
  - `wetZone: Boolean(req.body.wetZone)`
  - `preferredBrands: warmFloorPreferredBrands(req.body.preferredBrands)`
- Output in current source:
  - `res.json({ ...result, input })`

### Calculator / candidate selector

- File: `server/src/utils/warmFloorMatcherV3.ts`
- Function: `matchWarmFloorProductsV3(input)`
- Candidate collection:
  - `allProducts.filter(p => (p.productType === 'heating_cable' || p.productType === 'heating_mat') && systemTypeMatches(p.productType, input.systemPreference))`
- Type filter:
  - `auto` or missing: allow both.
  - `mat`: allow only `heating_mat`.
  - `cable`: allow only `heating_cable`.
- Ranking:
  - score by power fit, availability, preferred brand, calculator priority, room/floor/substrate compatibility.
- Fallback/alternatives:
  - current matcher does **not** emit explicit `alternatives` or `fallbackApplied` fields.
  - variants are bundle variants (`optimal`, `economy`, `premium`) inside the filtered candidate set.
- Serializer:
  - returns `{ variants: variants.slice(0, 3), accessories }`.

### Accessories

- File: `server/src/utils/warmFloorMatcherV3.ts`
- Accessory collection excludes `heating_cable` and `heating_mat`:
  - `const accProducts = allProducts.filter(p => !['heating_cable', 'heating_mat'].includes(p.productType));`
- Accessory types in replay:
  - `thermostat`
  - `protection`

### Static source/build evidence

```json
{
  "routeMapsSystemPreference": true,
  "routeMapsWetZone": true,
  "matcherHasSystemTypeMatches": true,
  "matcherFiltersMainProducts": true,
  "distRouteMapsSystemPreference": true,
  "distMatcherFilters": true,
  "frontendUsesVariantsAsRecommendedProducts": true,
  "frontendRendersVariantsAsRecommendedSolutions": true,
  "frontendNoAlternativeSection": true
}
```

## Response contract

Observed/live top-level response fields:

- `variants`
- `accessories`
- `input`

Role interpretation:

- `variants`: rendered by frontend as recommended catalog solutions. In current source these should be bundle choices (`optimal`, `economy`, `premium`) after type filtering, not cross-system alternatives.
- `accessories`: separate accessory group, excludes heating cable/mat products in current matcher source.
- `input`: should echo normalized request input in current source, including `systemPreference`, `wetZone`, and `preferredBrands`.

Ambiguity:

- There is no `recommendedSystem`, `primaryProducts`, `alternatives`, `fallbackApplied`, or `fallbackReason` field.
- Variant `role` values are commercial bundle roles, not product-selection roles.
- If mixed system types appear in `variants`, the response itself does not say which is primary vs alternative/fallback.

## MAT replay

```json
{
  "request": {
    "totalAreaM2": 12,
    "heatedAreaM2": 9,
    "roomPurpose": "living_room",
    "substrateType": "tile_adhesive",
    "floorCovering": "tile",
    "heatingGoal": "comfort_floor",
    "insulationLevel": "standard",
    "wetZone": false,
    "preferredBrands": [],
    "systemPreference": "mat"
  },
  "status": 200,
  "contentType": "application/json; charset=utf-8",
  "responseInput": {
    "roomType": "living_room",
    "roomAreaM2": 12,
    "installationAreaM2": 9,
    "substrateType": "tile_adhesive",
    "floorCovering": "tile",
    "heatingPurpose": "comfort_floor",
    "insulationLevel": "standard",
    "budgetLevel": "optimal",
    "includeAccessories": true
  },
  "topLevel": [
    "variants",
    "accessories",
    "input"
  ],
  "variants": [
    {
      "bundleType": "optimal",
      "role": "optimal",
      "label": "Оптимальный выбор",
      "mainProduct": {
        "id": 24051,
        "sku": "5530460",
        "name": "Нагревательный мат - Fenix LDTS 100, 0,5x23,7m, 1200W",
        "brand": "Fenix (Czech Republic)",
        "productType": "heating_mat"
      },
      "calcKeys": [
        "actualCurrentA",
        "actualInstalledPowerWm2",
        "coveragePercent",
        "floorTemperatureLimitC",
        "heatingPurpose",
        "installationAreaM2",
        "requiredTotalPowerW",
        "roomAreaM2",
        "selectedProductTotalPowerW",
        "targetInstalledPowerWm2",
        "totalMatAreaM2"
      ],
      "warningsCount": 6,
      "hasFallbackMarker": false,
      "hasAlternativeMarker": false
    },
    {
      "bundleType": "economy",
      "role": "economy",
      "label": "Эконом",
      "mainProduct": {
        "id": 29213,
        "sku": "2330315",
        "name": "Саморегулирующийся нагревательный кабель - Fenix ELSR-M 15W",
        "brand": "Fenix (Czech Republic)",
        "productType": "heating_cable"
      },
      "calcKeys": [
        "actualCurrentA",
        "actualInstalledPowerWm2",
        "cableLengthM",
        "floorTemperatureLimitC",
        "heatingPurpose",
        "installationAreaM2",
        "linearPowerWm",
        "mountingTapeLengthM",
        "requiredTotalPowerW",
        "roomAreaM2",
        "selectedProductTotalPowerW",
        "spacingCm",
        "targetInstalledPowerWm2"
      ],
      "warningsCount": 6,
      "hasFallbackMarker": false,
      "hasAlternativeMarker": false
    }
  ],
  "accessories": [
    {
      "id": 26716,
      "sku": "077B0028",
      "name": "Термостат для охладителей бутылок и жидкости - Danfoss",
      "brand": "Danfoss (Denmark)",
      "productType": "thermostat"
    },
    {
      "id": 24108,
      "sku": "863101B",
      "name": "Выключатель одноклавишный - Niloe Step - белый",
      "brand": "Legrand (France)",
      "productType": "protection"
    }
  ],
  "warningsTopLevel": null
}
```

Findings:

- Request sent `systemPreference: mat`.
- Live response HTTP status: `200`.
- Live response `input` omitted `systemPreference`, `wetZone`, and `preferredBrands`.
- Live `variants[0]`: `heating_mat`, label `Оптимальный выбор`.
- Live `variants[1]`: `heating_cable`, label `Эконом`.
- No fallback marker.
- No alternative marker.
- Accessories are not the source of `heating_cable`; cable appears in `variants`.

## CABLE replay

```json
{
  "request": {
    "totalAreaM2": 12,
    "heatedAreaM2": 9,
    "roomPurpose": "living_room",
    "substrateType": "tile_adhesive",
    "floorCovering": "tile",
    "heatingGoal": "comfort_floor",
    "insulationLevel": "standard",
    "wetZone": false,
    "preferredBrands": [],
    "systemPreference": "cable"
  },
  "status": 200,
  "contentType": "application/json; charset=utf-8",
  "responseInput": {
    "roomType": "living_room",
    "roomAreaM2": 12,
    "installationAreaM2": 9,
    "substrateType": "tile_adhesive",
    "floorCovering": "tile",
    "heatingPurpose": "comfort_floor",
    "insulationLevel": "standard",
    "budgetLevel": "optimal",
    "includeAccessories": true
  },
  "topLevel": [
    "variants",
    "accessories",
    "input"
  ],
  "variants": [
    {
      "bundleType": "optimal",
      "role": "optimal",
      "label": "Оптимальный выбор",
      "mainProduct": {
        "id": 24051,
        "sku": "5530460",
        "name": "Нагревательный мат - Fenix LDTS 100, 0,5x23,7m, 1200W",
        "brand": "Fenix (Czech Republic)",
        "productType": "heating_mat"
      },
      "calcKeys": [
        "actualCurrentA",
        "actualInstalledPowerWm2",
        "coveragePercent",
        "floorTemperatureLimitC",
        "heatingPurpose",
        "installationAreaM2",
        "requiredTotalPowerW",
        "roomAreaM2",
        "selectedProductTotalPowerW",
        "targetInstalledPowerWm2",
        "totalMatAreaM2"
      ],
      "warningsCount": 6,
      "hasFallbackMarker": false,
      "hasAlternativeMarker": false
    },
    {
      "bundleType": "economy",
      "role": "economy",
      "label": "Эконом",
      "mainProduct": {
        "id": 29213,
        "sku": "2330315",
        "name": "Саморегулирующийся нагревательный кабель - Fenix ELSR-M 15W",
        "brand": "Fenix (Czech Republic)",
        "productType": "heating_cable"
      },
      "calcKeys": [
        "actualCurrentA",
        "actualInstalledPowerWm2",
        "cableLengthM",
        "floorTemperatureLimitC",
        "heatingPurpose",
        "installationAreaM2",
        "linearPowerWm",
        "mountingTapeLengthM",
        "requiredTotalPowerW",
        "roomAreaM2",
        "selectedProductTotalPowerW",
        "spacingCm",
        "targetInstalledPowerWm2"
      ],
      "warningsCount": 6,
      "hasFallbackMarker": false,
      "hasAlternativeMarker": false
    }
  ],
  "accessories": [
    {
      "id": 26716,
      "sku": "077B0028",
      "name": "Термостат для охладителей бутылок и жидкости - Danfoss",
      "brand": "Danfoss (Denmark)",
      "productType": "thermostat"
    },
    {
      "id": 24108,
      "sku": "863101B",
      "name": "Выключатель одноклавишный - Niloe Step - белый",
      "brand": "Legrand (France)",
      "productType": "protection"
    }
  ],
  "warningsTopLevel": null
}
```

Findings:

- Request sent `systemPreference: cable`.
- Live response HTTP status: `200`.
- Live response `input` omitted `systemPreference`, `wetZone`, and `preferredBrands`.
- Live `variants[0]`: `heating_mat`, label `Оптимальный выбор`.
- Live `variants[1]`: `heating_cable`, label `Эконом`.
- No fallback marker.
- No alternative marker.
- Accessories are not the source of `heating_mat`; mat appears in `variants`.

## Primary vs alternatives vs accessories

- In current source, `variants` are bundle variants after candidate filtering, not explicitly alternative/fallback products.
- In the live replay, both `heating_mat` and `heating_cable` appear inside `variants` for both MAT and CABLE requests.
- Because there is no `alternatives` field and no fallback marker, a different system type in `variants` is not contractually distinguishable as an alternative.
- `accessories` are correctly separate and contain `thermostat` / `protection`, not heating cable/mat products.

## Frontend rendering contract

- File: `client/src/features/warmFloor/store/useWarmFloorStore.ts`
  - stores `recommendedProducts: recommendations.variants || []`.
  - uses the first variant calculation as final result: `const bestVariant = recommendations.variants?.[0]`.
- File: `client/src/features/warmFloor/components/WarmFloorCalculator.tsx`
  - renders `recommendedProducts.map((variant) => ...)` under heading `Рекомендуемые решения`.
  - shows variant labels such as `Оптимально`, `Эконом`, `Премиум`.
  - does not render an explicit alternatives/fallback section.
  - does not show requested mode vs resolved system type as distinct fields in the final solution cards.

Implication:

- If live backend returns mixed system types in `variants`, frontend can present them as peer recommended solutions, not as explicit alternatives/fallbacks.

## Confirmed findings

1. Current source code has a strict type filter for `systemPreference` in `warmFloorMatcherV3.ts`.
2. Current built files contain the strict route/matcher mapping.
3. The currently running backend process is `node dist/server.js`, started before the build that produced the current `dist` files.
4. Live API replay behaves like stale/older runtime code:
   - response `input` omits `systemPreference`, `wetZone`, `preferredBrands`;
   - MAT and CABLE replays return the same mixed `variants`.
5. Mixed signals are not accessories.
6. Mixed signals are not marked as alternatives or fallback.
7. Frontend mapping would not clearly distinguish mixed variants as alternatives/fallbacks.

## Root cause

Primary root cause for the observed live mixed MAT/CABLE signals:

- **Running backend process is stale relative to current source/dist contract.**
- It appears to be serving an older implementation that does not pass `systemPreference` into the matcher/response input, so both mat and cable candidates remain eligible.

Contributing contract weakness:

- The response schema has only `variants` and lacks explicit product-selection roles (`primaryProducts`, `alternatives`, `fallbackApplied`, `fallbackReason`).
- Frontend renders all variants as `Рекомендуемые решения`, so if mixed variants arrive, the UI cannot reliably explain them.

## Classification

- Classification: **D. BACKEND FILTERING DEFECT** for the currently running backend response contract.
- Qualifier: current source/dist already contains the strict filter; the defect is in the active runtime process, not necessarily in current files.
- Secondary classification: **C. BACKEND CONTRACT AMBIGUOUS** for the response schema, because `variants` lacks explicit primary/alternative/fallback semantics.

## Severity

- Severity: **High** for the currently running backend if users rely on strict MAT/CABLE choice.
- Severity: **Medium** for response/UI clarity after runtime refresh, because the schema still lacks explicit fallback/alternative fields.

Stage impact:

- Stage 1E smoke result affected: **no** — smoke matrix verified requests, HTTP 200, and final UI rendering.
- Product-selection readiness affected: **yes** — strict MAT/CABLE contract must be verified after backend runtime refresh or fixed if still reproducible.
- Stage 1G blocked: **no**, but it correctly selected broader-QA-first.

## Acceptance criteria

### MAT

- Request contains `systemPreference = mat`.
- Normalized response `input.systemPreference = mat`.
- Primary/optimal recommendation type is `heating_mat`.
- `heating_cable` may appear only in explicit `alternatives` or explicit fallback with reason.
- UI must label any cable result as alternative/fallback, not as the selected MAT result.

### CABLE

- Request contains `systemPreference = cable`.
- Normalized response `input.systemPreference = cable`.
- Primary/optimal recommendation type is `heating_cable`.
- `heating_mat` may appear only in explicit `alternatives` or explicit fallback with reason.
- UI must label any mat result as alternative/fallback, not as the selected CABLE result.

### Fallback

- Response exposes:
  - `requestedPreference`
  - `resolvedSystemType`
  - `fallbackApplied`
  - `fallbackReason`
- Fallback does not silently change the selected system.

### UI

- Shows requested mode and resolved/recommended system.
- Separates primary recommendation from alternatives and accessories.
- Shows explicit fallback copy when `fallbackApplied = true`.

## Minimal corrective plan

Required: **yes**, but as two separate stages.

### Stage A — runtime refresh/verification only

Files requiring modification:

- none.

Action:

- Restart/reload only the local backend process under an explicit runtime-control stage, then replay MAT/CABLE.
- If current dist is active, expected result is strict filtering.

Tests:

- Two local API replays: `systemPreference=mat` and `systemPreference=cable`.
- Verify response `input.systemPreference` is present.
- Verify variants are single-system for requested mode.

### Stage B — contract/UI hardening if still needed

Files likely requiring modification:

- `server/src/utils/warmFloorMatcherV3.ts`
- `server/src/routes/tools.ts`
- `client/src/features/warmFloor/store/useWarmFloorStore.ts`
- `client/src/features/warmFloor/components/WarmFloorCalculator.tsx`
- related warm-floor types.

Backend/contract change:

- Add explicit response fields:
  - `recommendedSystem.requestedPreference`
  - `recommendedSystem.resolvedSystemType`
  - `recommendedSystem.fallbackApplied`
  - `recommendedSystem.fallbackReason`
  - `primaryProducts` or `primaryVariant`
  - `alternatives`
  - `accessories`

Frontend change:

- Render primary recommendation separately from alternatives.
- Show selected mode and resolved system.
- Label fallback/alternative clearly.

Backward compatibility:

- Keep `variants` temporarily for existing UI, but add explicit role fields.
- UI can migrate from `variants` to `primaryVariant + alternatives` gradually.

Browser QA required:

- MAT primary-only/fallback labeling.
- CABLE primary-only/fallback labeling.
- AUTO still shows alternatives as intended.
- WET ZONE still works.

## Required next verification

Recommended next stage:

`OHMX-WARM-FLOOR-RUNTIME-REFRESH-AND-CONTRACT-REPLAY`

Scope:

- local runtime only;
- explicit permission before stopping/restarting the pre-existing backend process;
- no code changes;
- replay MAT/CABLE against refreshed backend;
- decide whether implementation is actually needed.

## Constraints

- source code changed: no
- settings changed: no
- database changed: no
- processes restarted: no
- production changed: no
- deploy performed: no
- Linear changed: no
- extra API spend: 0
- `npm test` ProductPage blocker remains unresolved: yes
