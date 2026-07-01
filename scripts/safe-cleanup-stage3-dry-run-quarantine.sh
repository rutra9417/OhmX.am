#!/usr/bin/env bash
set -euo pipefail

# OHMX SAFE CLEANUP — STAGE 3 DRY-RUN QUARANTINE SCRIPT
# This script is intentionally non-destructive: it prints future Stage 4 commands only.
# It must not execute mkdir, mv, rm, or any filesystem cleanup action.

paths=(
  "screenshots"
  "artifacts"
  "ohmx_csv_cleanup_13C_output"
  "ohmx_csv_cleanup_13D_output"
)

TS="$(date +%Y%m%d-%H%M%S)"
quarantine_root=".cleanup-quarantine/$TS"

approved_command_count=0
approved_mv_command_count=0
skipped_missing_count=0
blocked_tracked_count=0

printf 'OHMX SAFE CLEANUP STAGE 3 — DRY RUN ONLY\n'
printf 'No filesystem changes will be made by this script.\n'
printf 'quarantine root: %s/\n' "$quarantine_root"
printf '\n'

printf 'FUTURE COMMAND: mkdir -p "%s"\n' "$quarantine_root"
approved_command_count=$((approved_command_count + 1))

for path in "${paths[@]}"; do
  printf '\n'
  printf 'Checking source path: %s\n' "$path"

  if [[ ! -e "$path" ]]; then
    printf 'SKIP missing: %s\n' "$path"
    skipped_missing_count=$((skipped_missing_count + 1))
    continue
  fi

  tracked_count="$(git ls-files -- "$path" | wc -l | tr -d ' ')"
  if [[ "$tracked_count" -gt 0 ]]; then
    printf 'BLOCKED tracked files: %s (count=%s)\n' "$path" "$tracked_count"
    while IFS= read -r tracked_file; do
      printf '  tracked: %s\n' "$tracked_file"
    done < <(git ls-files -- "$path")
    blocked_tracked_count=$((blocked_tracked_count + 1))
    continue
  fi

  printf 'FUTURE COMMAND: mv "%s" "%s/%s"\n' "$path" "$quarantine_root" "$path"
  approved_command_count=$((approved_command_count + 1))
  approved_mv_command_count=$((approved_mv_command_count + 1))
done

printf '\n'
printf 'SUMMARY\n'
printf 'approved command count: %d\n' "$approved_command_count"
printf 'approved mv command count: %d\n' "$approved_mv_command_count"
printf 'skipped missing count: %d\n' "$skipped_missing_count"
printf 'blocked tracked count: %d\n' "$blocked_tracked_count"
printf 'reminder: dry-run only, no filesystem changes\n'
