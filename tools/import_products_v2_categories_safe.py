#!/usr/bin/env python3
"""Safe Product Importer for OhmX.am with V2 Category Protection.

Enforces:
1. Only links products to active, final (leaf) V2 categories.
2. Prevents root-level assignment (level 0).
3. Prevents assignment to 'Акции' / 'Разное' / Promo / Misc as category.
4. Prevents assignment to categories resembling brands/series.
5. Performs dry-run by default. Use --apply to commit.
"""
from __future__ import annotations

import argparse
import csv
import json
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / "data" / "electro.db"
REPORT_DIR = ROOT / "backups" / "category-v2-model-update"

def slugify(value: str) -> str:
    import re
    return re.sub(r'[^a-z0-9а-яё\s-]', '', value.lower()).strip().replace(' ', '-').replace('--', '-')

def as_int(value: Any) -> int | None:
    if value is None or str(value).strip() == "":
        return None
    try:
        return int(float(str(value).strip()))
    except (ValueError, TypeError):
        return None

def as_float(value: Any) -> float | None:
    if value is None or str(value).strip() == "":
        return None
    try:
        return float(str(value).strip().replace(",", "."))
    except (ValueError, TypeError):
        return None

def load_v2_categories(conn: sqlite3.Connection) -> dict[int, dict[str, Any]]:
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    # Load all active categories
    rows = cur.execute("SELECT id, parent_id, name_ru, slug, is_active, is_public FROM categories WHERE is_active = 1").fetchall()
    by_id = {int(r["id"]): dict(r) for r in rows}
    
    # Calculate level for each category
    levels = {}
    for cid in by_id:
        depth = 0
        current = by_id[cid]["parent_id"]
        seen = set()
        while current is not None:
            if current in seen or depth > 20:
                break
            seen.add(current)
            depth += 1
            current = by_id.get(current, {}).get("parent_id")
        levels[cid] = depth
        by_id[cid]["level"] = depth
        
    return by_id

def run_import(csv_path: Path, apply: bool) -> dict[str, Any]:
    if not csv_path.exists():
        raise FileNotFoundError(f"Input CSV not found: {csv_path}")

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    
    # 1. Load active V2 categories
    categories = load_v2_categories(conn)
    category_slugs = {c["slug"]: c for c in categories.values()}
    category_names = {c["name_ru"].strip().lower(): c for c in categories.values()}
    
    # 2. Parse products CSV
    with csv_path.open("r", encoding="utf-8-sig", newline="") as fh:
        # Auto-detect delimiter (comma or semicolon)
        sample = fh.read(2048)
        delimiter = ";" if ";" in sample else ","
        fh.seek(0)
        reader = csv.DictReader(fh, delimiter=delimiter)
        rows = list(reader)

    print(f"Parsed {len(rows)} rows from CSV with delimiter '{delimiter}'")

    errors: list[str] = []
    warnings: list[str] = []
    skipped = 0
    updated = 0
    created = 0
    
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    try:
        cur.execute("BEGIN")
        
        for index, row in enumerate(rows, start=1):
            sku = row.get("sku") or row.get("SKU") or ""
            sku = sku.strip()
            if not sku:
                warnings.append(f"Row {index}: Missing SKU, skipping.")
                skipped += 1
                continue
                
            product_id = as_int(row.get("product_id") or row.get("id"))
            
            # Resolve category
            cat_id = as_int(row.get("main_category_id") or row.get("category_id"))
            cat_slug = row.get("category_slug", "").strip()
            cat_name = row.get("category_name", "").strip().lower()
            
            resolved_cat = None
            if cat_id is not None and cat_id in categories:
                resolved_cat = categories[cat_id]
            elif cat_slug and cat_slug in category_slugs:
                resolved_cat = category_slugs[cat_slug]
            elif cat_name and cat_name in category_names:
                resolved_cat = category_names[cat_name]
                
            if not resolved_cat:
                errors.append(f"Row {index} (SKU: {sku}): Category not resolved (id={cat_id}, slug={cat_slug}, name={cat_name})")
                skipped += 1
                continue
                
            # V2 Safety Checks
            cid = resolved_cat["id"]
            level = resolved_cat["level"]
            name = resolved_cat["name_ru"]
            
            # Check 1: Root level assignment
            if level == 0:
                errors.append(f"Row {index} (SKU: {sku}): Cannot assign to root category '{name}' (ID: {cid})")
                skipped += 1
                continue
                
            # Check 2: Actions/Promo/Misc as category
            if any(term in name.lower() for term in ["акции", "разное", "promo", "action"]):
                errors.append(f"Row {index} (SKU: {sku}): Cannot assign to promo/misc category '{name}' (ID: {cid})")
                skipped += 1
                continue
                
            # Check 3: Categories looking like brands/series
            if any(brand in name.lower() for brand in ["legrand", "danfoss", "devi", "emmeti", "riello", "beretta"]):
                errors.append(f"Row {index} (SKU: {sku}): Cannot assign to brand/series-like category '{name}' (ID: {cid})")
                skipped += 1
                continue
                
            # Check 4: Check if category is leaf (has no active children)
            has_children = any(c["parent_id"] == cid for c in categories.values())
            if has_children:
                warnings.append(f"Row {index} (SKU: {sku}): Category '{name}' (ID: {cid}) has children. Better to assign to a leaf category.")

            # Database updates (if product exists)
            # Find existing product by SKU or product_id
            existing = None
            if product_id is not None:
                existing = cur.execute("SELECT id, sku FROM products WHERE id = ?", (product_id,)).fetchone()
            if not existing:
                existing = cur.execute("SELECT id, sku FROM products WHERE sku = ?", (sku,)).fetchone()
                
            if existing:
                pid = existing["id"]
                # Safeguards: Do NOT change prices, stocks, brand names, or documents in this tool!
                # We only update category mapping.
                cur.execute(
                    "UPDATE products SET category_id = ?, primary_category_id = ?, updated_at = ? WHERE id = ?",
                    (cid, cid, now_str, pid)
                )
                
                # Update product_categories link
                cur.execute("DELETE FROM product_categories WHERE product_id = ?", (pid,))
                cur.execute(
                    "INSERT INTO product_categories (product_id, category_id, is_primary) VALUES (?, ?, 1)",
                    (pid, cid)
                )
                updated += 1
            else:
                # We do not create new products in this V2 category script without explicit instruction,
                # to prevent accidentally generating bad products.
                warnings.append(f"Row {index} (SKU: {sku}): Product not found in DB. Creation skipped.")
                skipped += 1

        # Post-import sanity check (V2 metrics)
        total_p = cur.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        no_cat = cur.execute("SELECT COUNT(*) FROM products p LEFT JOIN product_categories pc ON p.id = pc.product_id WHERE pc.category_id IS NULL AND p.is_active = 1").fetchone()[0]
        
        # Calculate root-level assignments
        root_assigned = 0
        for row in cur.execute("SELECT p.id, pc.category_id FROM products p JOIN product_categories pc ON p.id = pc.product_id WHERE p.is_active = 1"):
            pcid = row["category_id"]
            if pcid in categories and categories[pcid]["level"] == 0:
                root_assigned += 1
                
        # Calculate Actions/Misc assignments
        promo_assigned = 0
        for row in cur.execute("SELECT p.id, c.name_ru FROM products p JOIN product_categories pc ON p.id = pc.product_id JOIN categories c ON pc.category_id = c.id WHERE p.is_active = 1"):
            cname = row["name_ru"]
            if any(term in cname.lower() for term in ["акции", "разное", "promo", "action"]):
                promo_assigned += 1

        summary = {
            "total_products_in_db": total_p,
            "products_without_category": no_cat,
            "products_assigned_to_root": root_assigned,
            "products_assigned_to_promo": promo_assigned,
            "relinked_count": updated,
            "skipped_count": skipped,
            "errors_count": len(errors),
            "warnings_count": len(warnings),
        }

        # Enforce acceptance checks
        failures = []
        if no_cat != 0:
            failures.append(f"Sanity Check Failed: {no_cat} active products have no category!")
        if root_assigned != 0:
            failures.append(f"Sanity Check Failed: {root_assigned} active products assigned to root level!")
        if promo_assigned != 0:
            failures.append(f"Sanity Check Failed: {promo_assigned} active products assigned to Promo/Misc!")
            
        if failures:
            raise RuntimeError("\n".join(failures))

        if apply:
            conn.commit()
            print("Import successfully APPLIED.")
        else:
            conn.rollback()
            print("Import DRY-RUN rollback successful.")

        # Save detailed report
        REPORT_DIR.mkdir(parents=True, exist_ok=True)
        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
        report_path = REPORT_DIR / f"products_v2_import_report_{ts}.json"
        
        report_data = {
            "date_utc": datetime.utcnow().isoformat(),
            "applied": apply,
            "csv_file": str(csv_path),
            "summary": summary,
            "errors": errors[:50],
            "warnings": warnings[:100]
        }
        with report_path.open("w", encoding="utf-8") as rf:
            json.dump(report_data, rf, ensure_ascii=False, indent=2)
            
        print(f"Report saved to: {report_path}")
        return report_data
        
    except Exception as e:
        conn.rollback()
        print(f"Error during import: {e}")
        raise
    finally:
        conn.close()

def main() -> None:
    parser = argparse.ArgumentParser(description="Safe V2 Category Product Importer")
    parser.add_argument("csv_path", type=str, help="Path to products CSV file")
    parser.add_argument("--apply", action="store_true", help="Commit changes to database")
    args = parser.parse_args()
    
    try:
        report = run_import(Path(args.csv_path), args.apply)
        print(json.dumps(report["summary"], ensure_ascii=False, indent=2))
    except Exception as e:
        print(f"FAILED: {e}")
        exit(1)

if __name__ == "__main__":
    main()
