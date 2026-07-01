#!/usr/bin/env python3
"""
A4 Series Reconciliation Migration
Updates products.series_id for 179 high-confidence candidates.

Usage:
  python3 scripts/migrations/20260611_apply_series_reconciliation_a4.py --dry-run
  python3 scripts/migrations/20260611_apply_series_reconciliation_a4.py --apply
"""

import sqlite3, json, sys, os
from datetime import datetime

WORKSPACE = "/home/art/OhmX.am"
DB_PATH = os.path.join(WORKSPACE, "data/electro.db")
CANDIDATES_PATH = os.path.join(WORKSPACE, "reports/OHMX_TAXONOMY_MENU_A4_FINAL_APPLY_CANDIDATES.json")
REPORTS = os.path.join(WORKSPACE, "reports")

is_apply = "--apply" in sys.argv
is_dry_run = "--dry-run" in sys.argv or not is_apply
mode = "APPLY" if is_apply else "DRY-RUN"

print(f"=== A4 Series Reconciliation Migration ===")
print(f"Mode: {mode}")
print(f"DB: {DB_PATH}")
print(f"Candidates: {CANDIDATES_PATH}")

# Load candidates
with open(CANDIDATES_PATH) as f:
    candidates = json.load(f)
print(f"Candidates loaded: {len(candidates)}")

# Open DB
conn = sqlite3.connect(DB_PATH)
conn.execute("PRAGMA journal_mode = WAL")
conn.execute("PRAGMA foreign_keys = ON")
cur = conn.cursor()

# Pre-flight
print("\n--- Pre-flight ---")
cur.execute("PRAGMA integrity_check")
integrity = cur.fetchone()[0]
print(f"Integrity: {integrity}")

counts = {}
for t in ["products", "categories", "series", "product_categories", "product_features", "product_attributes"]:
    cur.execute(f"SELECT COUNT(*) FROM {t}")
    counts[t] = cur.fetchone()[0]
print(f"Counts: {json.dumps(counts)}")

# Candidate verification
print("\n--- Candidate Verification ---")
to_update = []
noop = []
blocked = []

for c in candidates:
    pid = c["product_id"]
    psid = c["proposed_series_id"]
    
    cur.execute("SELECT id, series_id, name_ru FROM products WHERE id = ?", (pid,))
    product = cur.fetchone()
    if not product:
        blocked.append({**c, "reason": "PRODUCT_NOT_FOUND"})
        continue
    
    cur.execute("SELECT id, name FROM series WHERE id = ?", (psid,))
    series = cur.fetchone()
    if not series:
        blocked.append({**c, "reason": "SERIES_NOT_FOUND"})
        continue
    
    if product[1] == psid:
        noop.append({**c, "current_series_id": product[1], "product_name": product[2]})
    else:
        to_update.append({**c, "current_series_id": product[1], "product_name": product[2], "series_name": series[1]})

print(f"Would update: {len(to_update)}")
print(f"No-op (already correct): {len(noop)}")
print(f"Blocked: {len(blocked)}")

if blocked:
    print("\n⚠ BLOCKED ROWS:")
    for b in blocked:
        print(f"  p={b['product_id']} | reason={b.get('reason', 'unknown')}")

# Per-series delta
print("\n--- Per-Series Delta ---")
delta = {}
for u in to_update:
    key = u["proposed_series_name"]
    delta[key] = delta.get(key, 0) + 1
for name, cnt in sorted(delta.items(), key=lambda x: -x[1]):
    print(f"  +{cnt:3d} → {name}")

# Dry-run log
dry_run_log = {
    "mode": mode.lower(),
    "timestamp": datetime.now().isoformat(),
    "candidates_loaded": len(candidates),
    "would_update": len(to_update),
    "noop": len(noop),
    "blocked": len(blocked),
    "per_series_delta": delta,
    "blocked_rows": [{"product_id": b["product_id"], "reason": b.get("reason", "")} for b in blocked],
}

if is_dry_run:
    log_path = os.path.join(REPORTS, "OHMX_TAXONOMY_MENU_A4_DRYRUN_LOG.json")
    with open(log_path, "w") as f:
        json.dump(dry_run_log, f, ensure_ascii=False, indent=2)
    print(f"\nDry-run log written: {log_path}")
    
    if blocked:
        print("\n❌ DRY-RUN FAILED — blocked rows present")
        conn.close()
        sys.exit(1)
    
    print(f"\n✅ DRY-RUN PASSED — {len(to_update)} rows ready to apply, {len(noop)} already correct")
    
    # Write series delta CSV
    delta_path = os.path.join(REPORTS, "OHMX_TAXONOMY_MENU_A4_SERIES_DELTA.csv")
    with open(delta_path, "w") as f:
        f.write("series_name,delta\n")
        for name, cnt in sorted(delta.items(), key=lambda x: -x[1]):
            f.write(f'"{name}",{cnt}\n')
    print(f"Series delta written: {delta_path}")
    
    conn.close()
    sys.exit(0)

# ============ APPLY ============
if is_apply:
    print("\n=== APPLYING ===")
    
    if blocked:
        print("❌ Cannot apply — blocked rows present")
        conn.close()
        sys.exit(1)
    
    apply_log = {**dry_run_log, "applied_at": datetime.now().isoformat(), "updates": [], "errors": []}
    
    try:
        conn.execute("BEGIN IMMEDIATE")
        
        for u in to_update:
            try:
                cur.execute(
                    'UPDATE products SET series_id = ?, updated_at = datetime("now") WHERE id = ?',
                    (u["proposed_series_id"], u["product_id"])
                )
                apply_log["updates"].append({
                    "product_id": u["product_id"],
                    "old_series_id": u["current_series_id"],
                    "new_series_id": u["proposed_series_id"],
                    "series_name": u["series_name"],
                    "changes": cur.rowcount,
                })
            except Exception as e:
                apply_log["errors"].append({"product_id": u["product_id"], "error": str(e)})
        
        if apply_log["errors"]:
            conn.rollback()
            print(f"❌ ROLLBACK — {len(apply_log['errors'])} errors")
            log_path = os.path.join(REPORTS, "OHMX_TAXONOMY_MENU_A4_APPLY_LOG.json")
            with open(log_path, "w") as f:
                json.dump(apply_log, f, ensure_ascii=False, indent=2)
            conn.close()
            sys.exit(1)
        
        conn.commit()
        print(f"Transaction committed: {len(apply_log['updates'])} rows updated")
        
    except Exception as e:
        conn.rollback()
        print(f"❌ ROLLBACK — {e}")
        apply_log["rollback_error"] = str(e)
        log_path = os.path.join(REPORTS, "OHMX_TAXONOMY_MENU_A4_APPLY_LOG.json")
        with open(log_path, "w") as f:
            json.dump(apply_log, f, ensure_ascii=False, indent=2)
        conn.close()
        sys.exit(1)
    
    # Post-apply counts
    print("\n--- Post-apply Counts ---")
    for t in ["products", "categories", "series", "product_categories", "product_features", "product_attributes"]:
        cur.execute(f"SELECT COUNT(*) FROM {t}")
        c = cur.fetchone()[0]
        delta_c = c - counts[t]
        status = "✓" if delta_c == 0 else f"⚠ Δ={delta_c:+d}"
        print(f"  {t}: {c} (was: {counts[t]}) {status}")
    
    cur.execute("PRAGMA integrity_check")
    post_integrity = cur.fetchone()[0]
    print(f"Integrity: {post_integrity}")
    
    # Write apply log
    log_path = os.path.join(REPORTS, "OHMX_TAXONOMY_MENU_A4_APPLY_LOG.json")
    with open(log_path, "w") as f:
        json.dump(apply_log, f, ensure_ascii=False, indent=2)
    print(f"\nApply log written: {log_path}")
    
    print(f"\n✅ APPLY COMPLETE — {len(apply_log['updates'])} rows updated")
    conn.close()
    sys.exit(0)
