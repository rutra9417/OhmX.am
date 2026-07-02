# OHMX SAFE CLEANUP — STAGE 2 DRY-RUN QUARANTINE MANIFEST

**Task id:** OHMX-SAFE-CLEANUP-STAGE-2-DRY-RUN-QUARANTINE-MANIFEST  
**Generated:** 2026-07-01T08:17:18+04:00  
**Scope:** `/home/art/OhmX.am` only  
**Source report:** `/home/art/OhmX.am/OHMX_SAFE_CLEANUP_AUDIT_STAGE_1.md`  
**Source report SHA-256:** `c5919d692ef120e49c2a0b5d22226e1fcc3262a973869d9cf34ee126b27a437c  /home/art/OhmX.am/OHMX_SAFE_CLEANUP_AUDIT_STAGE_1.md`  
**Mode:** dry-run manifest only. No deploy, push, commit, delete, move, `npm run build`, or `npm run test`.

## Rule applied

Only these Stage 1 candidates were evaluated for future quarantine:

1. `screenshots/`
2. `artifacts/`
3. `ohmx_csv_cleanup_13C_output/`
4. `ohmx_csv_cleanup_13D_output/`

If `git ls-files <path>` returned any tracked files, the path was excluded from safe quarantine and moved to owner decision.

## APPROVED_FOR_FUTURE_QUARANTINE

| path | size | file count | tracked files count | reason | proposed quarantine target |
| --- | --- | --- | --- | --- | --- |
| screenshots/ | 56M | 105 | 0 | Allowed Stage 2 low-risk candidate from Stage 1 and has zero tracked files inside. | .cleanup-quarantine/20260701-081718/screenshots/ |
| artifacts/ | 21M | 97 | 0 | Allowed Stage 2 low-risk candidate from Stage 1 and has zero tracked files inside. | .cleanup-quarantine/20260701-081718/artifacts/ |
| ohmx_csv_cleanup_13C_output/ | 20M | 6 | 0 | Allowed Stage 2 low-risk candidate from Stage 1 and has zero tracked files inside. | .cleanup-quarantine/20260701-081718/ohmx_csv_cleanup_13C_output/ |
| ohmx_csv_cleanup_13D_output/ | 23M | 6 | 0 | Allowed Stage 2 low-risk candidate from Stage 1 and has zero tracked files inside. | .cleanup-quarantine/20260701-081718/ohmx_csv_cleanup_13D_output/ |

## EXCLUDED_BECAUSE_TRACKED

| path | size | file count | tracked files count | tracked files sample | proposed action |
| --- | --- | --- | --- | --- | --- |
| none | - | - | 0 | - | - |

## MISSING_PATHS

| path | reason | proposed action |
| --- | --- | --- |
| none | - | - |

## NEEDS_OWNER_DECISION

| path | size | file count | tracked files count | reason | proposed action |
| --- | --- | --- | --- | --- | --- |
| none | - | - | 0 | No approved candidate had tracked files. | - |

## PRESERVE_ALWAYS

| path | reason | risk level | proposed action |
| --- | --- | --- | --- |
| data/ | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| server/storage/ | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| client/public/ | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| client/pwa/ | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| client/src/ | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| server/src/ | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| package.json | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| package-lock.json | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| migrations | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| .git | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| .ai | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |
| env/config/secrets | Preserve always; out of quarantine scope. | high | No move/delete/quarantine without separate explicit authorization. |

## Checkpoint

| Item | Value |
| --- | --- |
| total approved future quarantine size | ~120M by `du -sh` per-path sum; 118M apparent size |
| total approved file count | 214 |
| exact paths approved | `screenshots/, artifacts/, ohmx_csv_cleanup_13C_output/, ohmx_csv_cleanup_13D_output/` |
| exact paths excluded | `none` |
| next recommended command/stage | `OHMX-SAFE-CLEANUP-STAGE-3-DRY-RUN-QUARANTINE-SCRIPT` — generate a non-executing shell plan that prints mkdir/mv commands for the approved paths only; do not run moves until explicit Stage 4 approval. |
| blockers | None for dry-run manifest. No cleanup performed by design. `.ai` files intentionally not updated because this stage is constrained to creating this manifest. |

## Raw candidate check evidence

```text
## screenshots/
exists: yes
du -sh: 56M
find path -type f | wc -l: 105
git ls-files path count: 0

## artifacts/
exists: yes
du -sh: 21M
find path -type f | wc -l: 97
git ls-files path count: 0

## ohmx_csv_cleanup_13C_output/
exists: yes
du -sh: 20M
find path -type f | wc -l: 6
git ls-files path count: 0

## ohmx_csv_cleanup_13D_output/
exists: yes
du -sh: 23M
find path -type f | wc -l: 6
git ls-files path count: 0
```

## Source report read evidence

| Check | Result |
| --- | --- |
| source report byte count | `43955 /home/art/OhmX.am/OHMX_SAFE_CLEANUP_AUDIT_STAGE_1.md` |
| source report contains Stage 1 checkpoint | yes |
| source report contains allowed candidates | yes |
