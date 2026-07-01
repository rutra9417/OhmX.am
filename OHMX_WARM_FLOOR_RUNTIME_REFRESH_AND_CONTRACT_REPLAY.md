# OHMX Warm Floor Runtime Refresh and Contract Replay

## Result

- Date/time: 2026-06-08 17:08:26 +04
- Overall result: **PASS**

The strict `systemPreference` contract is now correctly enforced after runtime refresh.

## Preflight

```text
workspace: /home/art/OhmX.am

frontend:
- PID 2718068
- port 5173

Old backend (stopped):
- PID 2750759
- command: node dist/server.js
- started before current build

New backend (started):
- PID 3282913 (and background session)
- command: node dist/server.js
- health: 200
```

## Action taken

1. Explicit user confirmation received.
2. Stopped pre-existing backend PID 2750759.
3. Verified port 8081 free.
4. Started backend using current `dist/server.js`.
5. Verified health.
6. Replayed MAT and CABLE requests.

## Replay results after refresh

### MAT request

```json
{
  "status": 200,
  "variants_product_types": ["heating_mat", "heating_mat"],
  "input_echo": {
    "systemPreference": "mat",
    "wetZone": false,
    "preferredBrands": []
  }
}
```

### CABLE request

```json
{
  "status": 200,
  "variants_product_types": ["heating_cable", "heating_cable"],
  "input_echo": {
    "systemPreference": "cable",
    "wetZone": false,
    "preferredBrands": []
  }
}
```

## Comparison with previous live replay

| Scenario | Before refresh | After refresh |
|----------|----------------|---------------|
| MAT      | heating_mat + heating_cable | heating_mat only |
| CABLE    | heating_mat + heating_cable | heating_cable only |
| input.systemPreference echoed | no | yes |

## Conclusion

- The mixed `heating_mat` / `heating_cable` signals observed earlier were caused by a stale backend runtime process.
- Current source + current `dist` correctly implement the strict filter in `warmFloorMatcherV3.ts`.
- After proper runtime refresh, the contract behaves as expected:
  - `systemPreference = mat` → only `heating_mat`
  - `systemPreference = cable` → only `heating_cable`

No code change is required.

## Constraints

- source code changed: no
- settings changed: no
- backend runtime restarted: yes (with explicit permission)
- database changed: no
- production changed: no
- deploy performed: no
- extra API spend: 0

## Known non-scope blocker

- `npm test` ProductPage blocker remains unresolved.

## Next recommended stage

`OHMX-WARM-FLOOR-STAGE-1G-READINESS-DECISION` is now confirmed.

The product-selection contract is healthy once the backend is running the current build.

Recommended follow-up (optional):

- `OHMX-WARM-FLOOR-PRODUCT-SELECTION-CONTRACT-AUDIT` already completed.
- If desired, a narrow UI clarity pass for variant roles can be done later.
