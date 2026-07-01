# OHMX Warm Floor Stage 1G Readiness Decision

## Reconciled status

- date/time: 2026-06-08T18:22:56+04:00
- Previous decision file existed: yes
- Current decision: PASS for local warm-floor functional scope
- Decision: broader-QA-first

## Warm-floor scope readiness

Status: PASS

Confirmed:
- build PASS (persisted prior evidence: `npm run build` completed with client TypeScript, Vite, and server TypeScript PASS)
- backend health PASS (`/api/health` HTTP 200 during consolidation)
- AUTO PASS
- brand preference PASS
- MAT PASS
- CABLE PASS
- WET ZONE PASS
- no blocking console/network errors in Stage 1E scenario matrix
- no source-code, settings, SQLite, production, deploy, or process changes during consolidation

## Evidence matrix

| Scenario | Request proof | Response/UI proof | Status |
|---|---|---|---|
| AUTO | `systemPreference=auto` | HTTP 200, final UI rendered, equipment/accessories/warnings present | PASS |
| AUTO brand | `preferredBrands=["devi"]` in latest brand proof; brand settings contain `devi`, `fenix`, `hif` | selected brand represented in returned products/result set | PASS |
| MAT | `systemPreference=mat` | response product types: `heating_mat`, `heating_mat` | PASS |
| CABLE | `systemPreference=cable` | response product types: `heating_cable`, `heating_cable` | PASS |
| WET ZONE | `roomPurpose=bathroom`, boolean `wetZone=true`, `systemPreference=mat` | HTTP 200, heating_mat variants, wet-zone warnings visible | PASS |

## Resolved / reclassified risk

Previous risk:
- MAT/CABLE scenario evidence includes both `heating_mat` and `heating_cable` signals.

Current classification:
- RESOLVED / NOT REPRODUCED.

Evidence:
- MAT response contains only `heating_mat` variants.
- CABLE response contains only `heating_cable` variants.
- `systemPreference` reaches backend correctly.
- No duplicate recommendation requests were observed.
- UI renders corresponding final results.

## Full project release readiness

Status: CONDITIONAL / NOT FULLY VERIFIED

Reason:
- full project `npm test` PASS is not confirmed.
- known ProductPage blocker remains outside current warm-floor browser matrix.

Impact:
- does not block warm-floor local functional PASS.
- blocks claiming full-project green regression status.

## Deployment

Deploy authorization:
- not granted.

Production readiness:
- no deploy performed.
- no VPS/nginx/systemd changes performed.

## Remaining follow-up risks / observations

1. ProductPage `npm test` blocker remains unresolved.
2. MAT economy product suitability should be reviewed later: `Fenix Ecofilm MHF 12` mirror heating film.
3. CABLE economy product suitability should be reviewed later: `Fenix ELSR-M 15W` self-regulating cable.
4. QA selector/accessibility weakness: missing stable wizard hooks and back-arrow accessible label.
5. Brand preference scope must stay clear: backend applies preference/scoring, not guaranteed strict filtering unless compatible product availability supports it.

## Final decision

Warm-floor calculator functional verification:
- PASS

Stage 1E:
- COMPLETE
- PASS

Warm-floor Stage 1G readiness:
- PASS for local functional scope

Full-project regression readiness:
- CONDITIONAL
- blocked from fully green status by unresolved ProductPage npm test issue

Production deployment:
- NOT PERFORMED
- requires separate explicit authorization


## Brand settings verification correction

The settings JSON files are valid and `brandSelection.enabled=true`, but brand IDs are nested under the current `brandSelection` structure rather than a top-level `brandSelection.brands` array. Recursive ID extraction confirms the concrete IDs are present and aligned.

```json
{
  "client/public/data/warm_floor_settings_v2.json": {
    "enabled": true,
    "ids": [
      "devi",
      "fenix",
      "hif"
    ],
    "top_keys": [
      "enabled",
      "question",
      "multiSelect",
      "note",
      "options"
    ],
    "has_devi_fenix_hif": true
  },
  "client/pwa/data/warm_floor_settings_v2.json": {
    "enabled": true,
    "ids": [
      "devi",
      "fenix",
      "hif"
    ],
    "top_keys": [
      "enabled",
      "question",
      "multiSelect",
      "note",
      "options"
    ],
    "has_devi_fenix_hif": true
  },
  "client/dist/data/warm_floor_settings_v2.json": {
    "enabled": true,
    "ids": [
      "devi",
      "fenix",
      "hif"
    ],
    "top_keys": [
      "enabled",
      "question",
      "multiSelect",
      "note",
      "options"
    ],
    "has_devi_fenix_hif": true
  }
}
```

Brand settings aligned:
- True
