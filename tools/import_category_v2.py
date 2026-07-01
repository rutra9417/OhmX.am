#!/usr/bin/env python3
"""Import OhmX category cleanup V2 CSV safely.

Default mode is dry-run. Use --apply to commit changes.
Only uses *_V2.csv files and refuses the old corrected export filename.
"""
from __future__ import annotations

import argparse
import csv
import json
import shutil
import sqlite3
from collections import Counter
from datetime import datetime
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
CSV_DIR = ROOT.parent / "csv"
DB_PATH = ROOT / "data" / "electro.db"
REPORT_DIR = ROOT / "backups" / "category-v2-import"
DICT_CSV = CSV_DIR / "ohmx_category_dictionary_2026-05-26_V2.csv"
PRODUCTS_CSV = CSV_DIR / "ohmx_products_export_2026-05-25_21-09_CORRECTED_CATEGORIES_V2.csv"
AUDIT_CSV = CSV_DIR / "ohmx_category_changes_audit_2026-05-26_V2.csv"
MANUAL_CSV = CSV_DIR / "ohmx_category_manual_review_candidates_2026-05-26_V2.csv"
SANITY_TXT = CSV_DIR / "ohmx_category_sanity_report_2026-05-26_V2.txt"
FORBIDDEN_OLD = "ohmx_products_export_2026-05-25_21-09_CORRECTED_CATEGORIES.csv"

ROOT_SORT = {
    "Электрика и щитовое оборудование": 10,
    "Розетки и выключатели": 20,
    "Кабель, кабель-каналы и монтаж": 30,
    "Освещение": 40,
    "Электрическое отопление": 50,
    "HVAC и теплоснабжение": 60,
    "Трубопроводная арматура и гидравлика": 70,
    "Автоматика и управление": 80,
}


def read_csv(path: Path) -> list[dict[str, str]]:
    if not path.name.endswith("_V2.csv"):
        raise RuntimeError(f"Refusing non-V2 CSV: {path}")
    with path.open("r", encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh, delimiter=";"))


def as_int(value: str | None) -> int | None:
    if value is None or str(value).strip() == "":
        return None
    return int(float(str(value).strip()))


def as_float(value: str | None) -> float | None:
    if value is None or str(value).strip() == "":
        return None
    try:
        return float(str(value).strip().replace(",", "."))
    except ValueError:
        return None


def load_inputs() -> tuple[list[dict[str, str]], list[dict[str, str]], list[dict[str, str]], list[dict[str, str]]]:
    for path in [DICT_CSV, PRODUCTS_CSV, AUDIT_CSV, MANUAL_CSV, SANITY_TXT]:
        if not path.exists():
            raise FileNotFoundError(path)
    if (CSV_DIR / FORBIDDEN_OLD).exists():
        # The old file may be present in the directory, but this script never opens it.
        pass
    categories = read_csv(DICT_CSV)
    products = read_csv(PRODUCTS_CSV)
    audit = read_csv(AUDIT_CSV)
    manual = read_csv(MANUAL_CSV)
    return categories, products, audit, manual


def validate_inputs(categories: list[dict[str, str]], products: list[dict[str, str]], audit: list[dict[str, str]], manual: list[dict[str, str]]) -> list[str]:
    warnings: list[str] = []
    if len(products) != 5306:
        raise RuntimeError(f"Expected 5306 products in V2 export, got {len(products)}")
    if len(audit) != 5306:
        warnings.append(f"audit rows are {len(audit)}, expected 5306")
    if not categories:
        raise RuntimeError("V2 category dictionary is empty")
    by_id = {as_int(r["category_id"]): r for r in categories}
    paths = set()
    for row in categories:
        cid = as_int(row["category_id"])
        parent = as_int(row.get("parent_category_id"))
        level = as_int(row.get("level")) or 0
        if cid is None:
            raise RuntimeError(f"Category without id: {row}")
        if parent is not None and parent not in by_id:
            raise RuntimeError(f"Category {cid} has missing parent {parent}")
        if level == 0 and parent is not None:
            raise RuntimeError(f"Root category {cid} has parent {parent}")
        if level > 0 and parent is None:
            raise RuntimeError(f"Non-root category {cid} has no parent")
        paths.add(row["full_category_path"])
    for row in products:
        pid = row.get("product_id")
        main_id = as_int(row.get("main_category_id") or row.get("category_id"))
        path = row.get("main_category_path") or row.get("full_category_path")
        if main_id is None:
            raise RuntimeError(f"Product {pid} has no main_category_id")
        cat = by_id.get(main_id)
        if not cat:
            raise RuntimeError(f"Product {pid} references missing category {main_id}")
        if (as_int(cat.get("level")) or 0) == 0:
            raise RuntimeError(f"Product {pid} is attached to root-level category {main_id}")
        if not path or path not in paths:
            warnings.append(f"Product {pid} path not found in dictionary: {path}")
        if row.get("additional_category_ids") or row.get("additional_category_paths"):
            warnings.append(f"Product {pid} has additional category links in V2 export")
    return warnings


def category_depth(category_id: int, parent_by_id: dict[int, int | None]) -> int:
    depth = 0
    current = parent_by_id.get(category_id)
    seen = set()
    while current:
        if current in seen or depth > 50:
            raise RuntimeError(f"Category cycle detected around {category_id}")
        seen.add(current)
        depth += 1
        current = parent_by_id.get(current)
    return depth


def build_summary(conn: sqlite3.Connection, actual_new_ids: set[int], manual: list[dict[str, str]], report_prefix: Path) -> dict[str, Any]:
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    total_products = cur.execute("SELECT COUNT(*) FROM products").fetchone()[0]
    no_category = cur.execute("SELECT COUNT(*) FROM products WHERE COALESCE(primary_category_id, category_id, 0) = 0").fetchone()[0]
    active_cats = cur.execute("SELECT id, parent_id, name_ru, slug, is_active, is_public, is_public_card FROM categories WHERE is_active=1").fetchall()
    parent_by_id = {int(r["id"]): (int(r["parent_id"]) if r["parent_id"] is not None else None) for r in active_cats}
    root_product_count = 0
    action_product_count = 0
    old_active_not_new = []
    for row in cur.execute("SELECT p.id, p.sku, p.primary_category_id, p.category_id, c.name_ru FROM products p LEFT JOIN categories c ON c.id = COALESCE(p.primary_category_id, p.category_id)"):
        cid = row["primary_category_id"] or row["category_id"]
        if cid and category_depth(int(cid), parent_by_id) == 0:
            root_product_count += 1
        if row["name_ru"] and str(row["name_ru"]).strip().lower() in {"акции", "разное"}:
            action_product_count += 1
    additional_links = cur.execute("SELECT COUNT(*) FROM product_categories WHERE is_primary = 0").fetchone()[0]
    primary_links = cur.execute("SELECT COUNT(*) FROM product_categories WHERE is_primary = 1").fetchone()[0]
    active_old_count = 0
    for row in cur.execute("SELECT id, name_ru, slug FROM categories WHERE is_active=1 ORDER BY name_ru"):
        if int(row["id"]) not in actual_new_ids:
            active_old_count += 1
            old_active_not_new.append(dict(row))
    report_prefix.parent.mkdir(parents=True, exist_ok=True)
    old_path = report_prefix.with_name(report_prefix.name + "_old_active_categories_not_in_v2.csv")
    with old_path.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["id", "name_ru", "slug"], delimiter=";")
        w.writeheader(); w.writerows(old_active_not_new)
    manual_path = report_prefix.with_name(report_prefix.name + "_manual_review_products.csv")
    with manual_path.open("w", encoding="utf-8-sig", newline="") as fh:
        fieldnames = ["product_id", "sku", "name", "old_main_category_path", "new_main_category_path", "confidence", "reason"]
        w = csv.DictWriter(fh, fieldnames=fieldnames, delimiter=";")
        w.writeheader(); w.writerows([{k: r.get(k, "") for k in fieldnames} for r in manual])
    return {
        "total_products": total_products,
        "no_category": no_category,
        "root_level_product_categories": root_product_count,
        "products_in_actions_or_misc": action_product_count,
        "primary_product_category_links": primary_links,
        "additional_product_category_links": additional_links,
        "active_old_categories_not_in_v2_count": active_old_count,
        "old_active_categories_not_in_v2_csv": str(old_path),
        "manual_review_count": len(manual),
        "manual_review_csv": str(manual_path),
    }


def run(apply: bool) -> dict[str, Any]:
    categories, products, audit, manual = load_inputs()
    warnings = validate_inputs(categories, products, audit, manual)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    report_prefix = REPORT_DIR / f"category_v2_import_{ts}"

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    before = {
        "categories": cur.execute("SELECT COUNT(*) FROM categories").fetchone()[0],
        "active_categories": cur.execute("SELECT COUNT(*) FROM categories WHERE is_active=1").fetchone()[0],
        "products": cur.execute("SELECT COUNT(*) FROM products").fetchone()[0],
        "product_categories": cur.execute("SELECT COUNT(*) FROM product_categories").fetchone()[0],
    }
    if before["products"] != 5306:
        raise RuntimeError(f"DB expected 5306 products before import, got {before['products']}")

    existing_by_id = {int(r["id"]): dict(r) for r in cur.execute("SELECT * FROM categories")}
    existing_by_slug = {str(r["slug"]): dict(r) for r in cur.execute("SELECT * FROM categories")}
    categories_sorted = sorted(categories, key=lambda r: (as_int(r.get("level")) or 0, as_int(r["category_id"]) or 0))
    actual_id_by_v2_id: dict[int, int] = {}
    created = 0
    reused_by_slug = 0
    updated_existing_id = 0
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    try:
        cur.execute("BEGIN")
        for row in categories_sorted:
            v2_id = as_int(row["category_id"])
            assert v2_id is not None
            slug = row["category_slug"].strip()
            name = row["category_name"].strip()

            # V2 ids are authoritative. If an old non-V2 category has the same slug,
            # archive/hide it before we upsert the V2 category. Do this even when the
            # V2 id already exists; duplicate slugs can make public routes resolve the
            # old branch and visually resurrect old roots.
            old_slug_owner = cur.execute("SELECT id, slug FROM categories WHERE slug=? AND id<>?", (slug, v2_id)).fetchone()
            if old_slug_owner:
                archived_slug = f"old-{old_slug_owner['id']}-{old_slug_owner['slug']}"
                cur.execute(
                    "UPDATE categories SET slug=?, is_active=0, is_public=0, is_public_card=0, updated_at=? WHERE id=?",
                    (archived_slug, now, old_slug_owner["id"]),
                )

            actual_id = v2_id
            if v2_id in existing_by_id:
                updated_existing_id += 1
            else:
                cur.execute(
                    """
                    INSERT INTO categories (id, parent_id, name_ru, name_hy, name_en, slug, description_ru, short_description_ru, icon, image_url, sort_order, is_active, is_public, is_public_card, menu_type, old_aliases, created_at, updated_at)
                    VALUES (?, NULL, ?, '', '', ?, ?, '', '', '', 0, 1, 1, 0, 'category', NULL, ?, ?)
                    """,
                    (actual_id, name, slug, f"{name}: категория каталога OhmX.am", now, now),
                )
                created += 1
            actual_id_by_v2_id[v2_id] = actual_id

        sibling_index: Counter[int | None] = Counter()
        actual_new_ids: set[int] = set(actual_id_by_v2_id.values())
        for row in categories_sorted:
            v2_id = as_int(row["category_id"])
            assert v2_id is not None
            actual_id = actual_id_by_v2_id[v2_id]
            parent_v2 = as_int(row.get("parent_category_id"))
            actual_parent = actual_id_by_v2_id[parent_v2] if parent_v2 is not None else None
            level = as_int(row.get("level")) or 0
            sibling_index[actual_parent] += 1
            root_name = row["category_name"].strip() if level == 0 else ""
            sort_order = ROOT_SORT.get(root_name, sibling_index[actual_parent] * 10)
            is_public_card = 1 if level == 0 else 0
            cur.execute(
                """
                UPDATE categories
                SET parent_id=?, name_ru=?, slug=?, description_ru=COALESCE(NULLIF(description_ru, ''), ?),
                    sort_order=?, is_active=1, is_public=1, is_public_card=?, menu_type='category', updated_at=?
                WHERE id=?
                """,
                (actual_parent, row["category_name"].strip(), row["category_slug"].strip(), f"{row['category_name'].strip()}: категория каталога OhmX.am", sort_order, is_public_card, now, actual_id),
            )

        # Replace product category links with one primary leaf category per product.
        cur.execute("DELETE FROM product_categories")
        update_product = cur.execute
        inserted_links = 0
        relinked = 0
        missing_products: list[dict[str, str]] = []
        for row in products:
            product_id = as_int(row["product_id"])
            v2_category_id = as_int(row.get("main_category_id") or row.get("category_id"))
            assert product_id is not None and v2_category_id is not None
            actual_category_id = actual_id_by_v2_id[v2_category_id]
            price = as_float(row.get("price"))
            stock = as_float(row.get("stock_quantity"))
            is_active = as_int(row.get("is_active"))
            is_featured = as_int(row.get("is_featured"))
            show_price = as_int(row.get("is_public"))
            res = cur.execute(
                """
                UPDATE products
                SET category_id=?, primary_category_id=?,
                    name_ru=COALESCE(NULLIF(?, ''), name_ru), slug=COALESCE(NULLIF(?, ''), slug),
                    short_description_ru=COALESCE(?, short_description_ru), description_ru=COALESCE(?, description_ru),
                    price_amd=COALESCE(?, price_amd), currency=COALESCE(NULLIF(?, ''), currency), unit=COALESCE(NULLIF(?, ''), unit),
                    is_active=COALESCE(?, is_active), is_featured=COALESCE(?, is_featured), show_price=COALESCE(?, show_price),
                    stock_quantity=COALESCE(?, stock_quantity), availability_status=COALESCE(NULLIF(?, ''), availability_status),
                    seo_title_ru=COALESCE(?, seo_title_ru), seo_description_ru=COALESCE(?, seo_description_ru), updated_at=?
                WHERE id=?
                """,
                (
                    actual_category_id, actual_category_id,
                    row.get("name") or row.get("title") or "", row.get("slug") or "",
                    row.get("short_description") or None, row.get("full_description") or None,
                    price, row.get("currency") or "", row.get("unit") or "",
                    is_active, is_featured, show_price,
                    stock, row.get("availability_status") or "",
                    row.get("meta_title") or None, row.get("meta_description") or None, now, product_id,
                ),
            )
            if res.rowcount == 0:
                missing_products.append(row)
            else:
                relinked += 1
            cur.execute(
                "INSERT INTO product_categories (product_id, category_id, is_primary, created_at) VALUES (?, ?, 1, CURRENT_TIMESTAMP)",
                (product_id, actual_category_id),
            )
            inserted_links += 1
        if missing_products:
            raise RuntimeError(f"Missing products in DB: {[r['product_id'] for r in missing_products[:20]]}")

        placeholders = ",".join("?" for _ in actual_new_ids)
        # Hide old categories only if no product references remain.
        params = list(actual_new_ids)
        old_empty = cur.execute(
            f"""
            SELECT c.id, c.name_ru, c.slug
            FROM categories c
            WHERE c.id NOT IN ({placeholders})
              AND NOT EXISTS (SELECT 1 FROM products p WHERE p.category_id=c.id OR p.primary_category_id=c.id)
              AND NOT EXISTS (SELECT 1 FROM product_categories pc WHERE pc.category_id=c.id)
            """,
            params,
        ).fetchall()
        old_hidden = 0
        for row in old_empty:
            if cur.execute("UPDATE categories SET is_active=0, is_public=0, is_public_card=0, updated_at=? WHERE id=?", (now, row["id"])).rowcount:
                old_hidden += 1

        summary = build_summary(conn, actual_new_ids, manual, report_prefix)
        after = {
            "categories": cur.execute("SELECT COUNT(*) FROM categories").fetchone()[0],
            "active_categories": cur.execute("SELECT COUNT(*) FROM categories WHERE is_active=1").fetchone()[0],
            "products": cur.execute("SELECT COUNT(*) FROM products").fetchone()[0],
            "product_categories": cur.execute("SELECT COUNT(*) FROM product_categories").fetchone()[0],
        }
        result = {
            "mode": "apply" if apply else "dry-run",
            "db": str(DB_PATH),
            "used_files": [str(DICT_CSV), str(PRODUCTS_CSV), str(AUDIT_CSV), str(MANUAL_CSV), str(SANITY_TXT)],
            "before": before,
            "after": after,
            "categories_in_v2_dictionary": len(categories),
            "category_actual_new_ids": len(actual_new_ids),
            "categories_created": created,
            "categories_reused_by_slug": reused_by_slug,
            "categories_updated_existing_id": updated_existing_id,
            "old_empty_categories_hidden": old_hidden,
            "products_relinked": relinked,
            "primary_links_inserted": inserted_links,
            "warnings_count": len(warnings),
            "warnings_sample": warnings[:20],
            **summary,
        }
        report_json = report_prefix.with_suffix(".json")
        report_json.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        result["report_json"] = str(report_json)

        failures = []
        if summary["total_products"] != 5306: failures.append("total_products != 5306")
        if summary["no_category"] != 0: failures.append("no_category != 0")
        if summary["root_level_product_categories"] != 0: failures.append("root_level_product_categories != 0")
        if summary["products_in_actions_or_misc"] != 0: failures.append("products_in_actions_or_misc != 0")
        if summary["additional_product_category_links"] != 0: failures.append("additional_product_category_links != 0")
        result["acceptance_failures"] = failures
        if failures:
            raise RuntimeError("Acceptance failures: " + ", ".join(failures))

        if apply:
            conn.commit()
        else:
            conn.rollback()
        return result
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="commit changes; default is dry-run rollback")
    args = parser.parse_args()
    result = run(apply=args.apply)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
