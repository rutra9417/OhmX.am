# OHMX Warm Floor Brand Options Diagnosis

## Confirmed defect

On `/tools/warm-floor`, the `Предпочтительный бренд` step renders only:

- `Профессиональный авто-подбор`

No concrete brand buttons are available, so the UI cannot populate:

```json
"preferredBrands": ["<selected-brand>"]
```

## Data flow

Observed data path for the brand step:

```text
client/public/data/warm_floor_settings_v2.json
→ frontend fetch('/data/warm_floor_settings_v2.json')
→ loadWarmFloorSettingsV2()
→ useWarmFloorStore.settings
→ WarmFloorCalculator.tsx
→ const brandOptions = settings.brandSelection?.options || []
→ render fallback button + brandOptions.map(...)
```

Relevant frontend files:

- `client/src/features/warmFloor/services/warmFloorSettingsService.ts`
- `client/src/features/warmFloor/store/useWarmFloorStore.ts`
- `client/src/features/warmFloor/components/WarmFloorCalculator.tsx`
- `client/src/features/warmFloor/types/warmFloorSettings.ts`

Backend settings endpoint also exists:

- `GET /api/tools/warm-floor/settings`
- implemented in `server/src/routes/tools.ts`

But the current frontend loader does **not** use that endpoint for the calculator settings. It fetches the static frontend file:

```ts
fetch('/data/warm_floor_settings_v2.json')
```

## Frontend expected contract

From `client/src/features/warmFloor/types/warmFloorSettings.ts`:

```ts
brandSelection: {
  enabled: boolean;
  question: string;
  multiSelect: boolean;
  note: string;
  options: BrandOption[];
};

interface BrandOption {
  id: string;
  name: string;
  shortName: string;
  queryForProducts: string[];
  strengths: string;
  recommendedFor: string[];
  preferredThermostats: string[];
  note: string;
}
```

Render behavior from `WarmFloorCalculator.tsx`:

```text
brandOptions = settings.brandSelection?.options || []
```

Then UI always renders the fallback button:

```text
Профессиональный авто-подбор
```

Concrete brands render only when:

```text
settings.brandSelection.options.length > 0
```

Empty-list behavior is therefore confirmed:

- fallback auto-selection button remains visible;
- concrete brands are omitted;
- no error is shown.

## Actual settings/API response

### Frontend runtime settings

Endpoint used by frontend dev server:

```text
http://127.0.0.1:5173/data/warm_floor_settings_v2.json
```

Observed:

```text
HTTP status: 200
meta.schemaVersion: 3.0.0
brandSelection: null / missing
brand list field: missing
concrete brand count: 0
```

This matches the UI defect.

### Backend settings endpoint

Endpoint:

```text
http://127.0.0.1:8081/api/tools/warm-floor/settings
```

Observed:

```text
HTTP status: 200
brandSelection: null / missing
brand list field: missing
concrete brand count: 0
```

Backend `app_settings` row for key `warm_floor_calculator` also has no `brandSelection` block.

### Confusing non-runtime file

There is a separate file:

```text
/home/art/OhmX.am/public/data/warm_floor_settings_v2.json
```

It contains a valid v2 `brandSelection` with:

- `devi`
- `fenix`
- `hif`

But this is **not** the file served by the running frontend process. The frontend process cwd is:

```text
/home/art/OhmX.am/client
```

So Vite serves:

```text
/home/art/OhmX.am/client/public/data/warm_floor_settings_v2.json
```

That runtime file is v3 and lacks `brandSelection`.

## Catalog/source verification

SQLite was opened read-only from:

```text
/home/art/OhmX.am/data/electro.db
```

Confirmed brands exist and are active:

```text
DEVI (Denmark)       slug: devi-denmark       active: 1
Danfoss (Denmark)    slug: danfoss-denmark    active: 1
Fenix (Czech Republic) slug: fenix-czech-republic active: 1
HIF (China)          slug: hif-china          active: 1
```

Warm-floor-like active product brand candidate counts from read-only catalog query:

```text
Danfoss (Denmark): 79
Fenix (Czech Republic): 8
DEVI (Denmark): 2
HIF (China): 1
```

So the catalog/source is not empty. Concrete brand data exists in SQLite and is relevant to warm-floor-like products.

## Root cause

Classification:

```text
A. Settings configuration missing
```

Primary cause:

```text
The settings object actually loaded by the frontend (`client/public/data/warm_floor_settings_v2.json`) is v3 and does not include `brandSelection.options`.
```

The UI behavior is a direct result of this line:

```ts
const brandOptions = settings.brandSelection?.options || [];
```

Since `brandSelection` is missing, `brandOptions` is `[]`, so only the fallback auto-selection button renders.

Contributing factors:

1. A non-runtime root-level file `/home/art/OhmX.am/public/data/warm_floor_settings_v2.json` contains the older v2 `brandSelection`, but the frontend does not serve it.
2. `loadWarmFloorSettingsV2()` includes v3→v2 compatibility mapping for power/covering/accessory fields, but does not synthesize or preserve `brandSelection` for v3 configs.
3. Backend settings endpoint and DB `app_settings` also omit `brandSelection`, so switching blindly to backend settings would not fix concrete brands unless backend config is updated too.

## Eliminated hypotheses

- Frontend filtering valid brands out: eliminated. Render code maps `brandOptions` directly; there is no brand availability filter before render.
- API recommendation endpoint ignoring `preferredBrands`: not the current root cause. The UI cannot select a concrete brand before request submission.
- Catalog lacks DEVI/Fenix/HIF: eliminated. SQLite read-only queries found active brands and warm-floor-like products.
- Alias/case mismatch as primary cause: eliminated for current symptom. Aliases may matter after selection, but the current UI list is empty because settings lack options.
- Runtime hydration failure: eliminated as primary cause. Settings load successfully; the loaded object simply lacks `brandSelection`.

## Minimal corrective plan

Do not hardcode fake brands in the UI. Use a confirmed source.

### Files likely requiring modification

Option 1 — settings-file correction, minimal and deterministic:

- `client/public/data/warm_floor_settings_v2.json`
- likely also `client/pwa/data/warm_floor_settings_v2.json`
- likely regenerate/copy into `client/dist/data/warm_floor_settings_v2.json` only via normal build, not manual production edit

Option 2 — service compatibility correction:

- `client/src/features/warmFloor/services/warmFloorSettingsService.ts`

Option 3 — backend/admin settings correction if settings should be central:

- `server/src/routes/tools.ts` or settings source behind `getWarmFloorSettings()`
- `app_settings.warm_floor_calculator` via admin/settings flow or controlled migration, not in this diagnostic stage

### Exact correction

Preferred minimal implementation:

1. Add a valid `brandSelection` block to the actual runtime v3 settings source (`client/public/data/warm_floor_settings_v2.json`) using confirmed canonical values.
2. Keep fallback auto-selection always visible.
3. Render concrete brands only when `brandSelection.options` exists and is non-empty.
4. Ensure brand option IDs align with matcher behavior:
   - current backend matching checks whether `product.brand` includes the preferred brand string;
   - IDs like `devi`, `fenix`, `hif` work for DEVI/Fenix/HIF;
   - `danfoss` may be needed separately if Danfoss catalog products should be matched.
5. If using v3 compatibility mapping instead, synthesize `brandSelection` from a config field or a safe static block only after confirming the intended source.

### Expected settings/API shape

```json
{
  "brandSelection": {
    "enabled": true,
    "question": "Каким брендам рассчитать проект и предоставить список?",
    "multiSelect": false,
    "note": "Выбор бренда влияет на рекомендации конкретных товаров, термостатов и комплектующих.",
    "options": [
      {
        "id": "devi",
        "name": "Devi (Danfoss)",
        "shortName": "Devi",
        "queryForProducts": ["devi", "devireg", "devi кабель", "devi мат", "devi теплый пол"],
        "strengths": "...",
        "recommendedFor": ["tile", "porcelain", "stone", "balcony"],
        "preferredThermostats": ["devireg"],
        "note": "..."
      }
    ]
  }
}
```

### Fallback behavior

- If `brandSelection` is missing or `options` is empty: keep `Профессиональный авто-подбор`, but QA should record that brand-specific selection is unavailable.
- If a concrete brand is selected and no matching product is found: backend/result UI should explain fallback instead of silently presenting another brand as if preference was satisfied.

### Tests required after implementation

1. Source/static invariant: runtime settings file includes `brandSelection.options.length > 0`.
2. Browser AUTO brand flow:
   - concrete brand buttons visible;
   - selecting brand changes UI state;
   - request includes non-empty `preferredBrands`.
3. API response/UX check:
   - selected brand matched, or fallback explanation visible.
4. Existing build check after any implementation stage.

## Required verification after implementation

- Re-run `OHMX-WARM-FLOOR-QA-1E-3B-2-BRAND`.
- Confirm screenshot of final AUTO brand result.
- Update `OHMX_WARM_FLOOR_STAGE_1E_BROWSER_QA.md`.
- Only after brand passes, continue Stage 1E with:
  - MAT
  - CABLE
  - WET ZONE

## Constraints

- source code changed: no
- database changed: no
- processes restarted: no
- production changed: no
