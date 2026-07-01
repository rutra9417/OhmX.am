#!/usr/bin/env python3
"""Dry-run/apply planner for OhmX category cleanup V2.

Default mode is read-only dry-run. With --apply, this script performs a minimal
transactional apply:
- creates only missing active/public V2 category paths;
- relinks products and product_categories to V2 target category paths;
- does not modify price, stock, descriptions, brands, series, images, documents;
- creates a DB backup before writing;
- runs post-apply sanity checks.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import shutil
import sqlite3
from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DB = ROOT / "data" / "electro.db"
DEFAULT_CSV_DIR = ROOT / "csv"
DEFAULT_REPORT_DIR = ROOT / "backups" / "category-v2-dryrun"
DEFAULT_APPLY_DIR = ROOT / "backups" / "category-v2-apply"
DICT_NAME = "ohmx_category_dictionary_2026-05-26_V2.csv"
PRODUCTS_NAME = "ohmx_products_export_2026-05-25_21-09_CORRECTED_CATEGORIES_V2.csv"
AUDIT_NAME = "ohmx_category_changes_audit_2026-05-26_V2.csv"
MANUAL_NAME = "ohmx_category_manual_review_candidates_2026-05-26_V2.csv"
SANITY_NAME = "ohmx_category_sanity_report_2026-05-26_V2.txt"
FORBIDDEN_OLD_NAME = "ohmx_products_export_2026-05-25_21-09_CORRECTED_CATEGORIES.csv"

BRAND_SERIES_GARBAGE_PATTERNS = [
    "Акции", "Разное", "Legrand", "Danfoss", "Emmeti", "Riello", "APC",
    "Valena", "Mosaic", "Arteor", "DX³", "TX³", "RX³", "DPX³", "Niloe",
    "Suno", "Plexo", "Mallia", "Celiane", "Etika", "Quteo", "Forix",
]

FORBIDDEN_SOCKET_RE = re.compile(
    r"автоматическ|\b(dx|tx|rx|dpx|drx|dmx)\b|узо|вдт|авдт|диф|"
    r"контактор|пускател|ups|ибп|щит|шкаф|бокс|клемм|шина|"
    r"распределительн|разъединител|vistop|dcx",
    re.IGNORECASE,
)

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


@dataclass(frozen=True)
class CategoryPath:
    id: int
    parent_id: int | None
    name: str
    slug: str
    path: str
    level: int
    product_count: int


def as_int(value: Any) -> int | None:
    if value is None or str(value).strip() == "":
        return None
    return int(float(str(value).strip()))


def read_csv(path: Path) -> list[dict[str, str]]:
    if not path.name.endswith("_V2.csv"):
        raise RuntimeError(f"Refusing non-V2 CSV: {path}")
    with path.open("r", encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh, delimiter=";"))


def ensure_inputs(csv_dir: Path) -> dict[str, Path]:
    paths = {
        "dictionary": csv_dir / DICT_NAME,
        "products": csv_dir / PRODUCTS_NAME,
        "audit": csv_dir / AUDIT_NAME,
        "manual": csv_dir / MANUAL_NAME,
        "sanity": csv_dir / SANITY_NAME,
    }
    missing = [str(path) for path in paths.values() if not path.exists()]
    if missing:
        raise FileNotFoundError("Missing V2 input files: " + ", ".join(missing))
    return paths


def validate_v2_inputs(categories: list[dict[str, str]], products: list[dict[str, str]]) -> list[str]:
    warnings: list[str] = []
    if len(products) != 5306:
        raise RuntimeError(f"Expected 5306 V2 products, got {len(products)}")
    if not categories:
        raise RuntimeError("V2 category dictionary is empty")
    by_id = {as_int(row.get("category_id")): row for row in categories}
    slugs = Counter(row.get("category_slug", "").strip() for row in categories)
    duplicate_slugs = [slug for slug, count in slugs.items() if slug and count > 1]
    if duplicate_slugs:
        raise RuntimeError(f"Duplicate category_slug values in V2 dictionary: {duplicate_slugs[:20]}")
    paths = {row.get("full_category_path", "").strip() for row in categories}
    ids = set(by_id)
    for row in categories:
        cid = as_int(row.get("category_id"))
        pid = as_int(row.get("parent_category_id"))
        level = as_int(row.get("level")) or 0
        if cid is None:
            raise RuntimeError(f"Dictionary row without category_id: {row}")
        if pid is not None and pid not in by_id:
            raise RuntimeError(f"Dictionary category {cid} has missing parent {pid}")
        if level == 0 and pid is not None:
            raise RuntimeError(f"Root category {cid} unexpectedly has parent {pid}")
        if level > 0 and pid is None:
            raise RuntimeError(f"Non-root category {cid} has no parent")
    for row in products:
        product_id = row.get("product_id", "").strip()
        cid = as_int(row.get("main_category_id") or row.get("category_id"))
        path = (row.get("main_category_path") or row.get("full_category_path") or "").strip()
        if cid is None or cid not in ids:
            raise RuntimeError(f"Product {product_id} references unknown V2 category {cid}")
        if path not in paths:
            warnings.append(f"Product {product_id} path is not in dictionary: {path}")
        if " > " not in path:
            raise RuntimeError(f"Product {product_id} is assigned to root-level path: {path}")
        if path.startswith("Акции") or " > Разное" in path or path.endswith("Разное"):
            raise RuntimeError(f"Product {product_id} has marketing/misc path: {path}")
        if row.get("additional_category_ids") or row.get("additional_category_paths"):
            warnings.append(f"Product {product_id} still has additional categories in V2 CSV")
    return warnings


def load_v2_categories(rows: list[dict[str, str]]) -> dict[str, CategoryPath]:
    return {
        row["full_category_path"].strip(): CategoryPath(
            id=as_int(row["category_id"]) or 0,
            parent_id=as_int(row.get("parent_category_id")),
            name=row["category_name"].strip(),
            slug=row["category_slug"].strip(),
            path=row["full_category_path"].strip(),
            level=as_int(row.get("level")) or 0,
            product_count=as_int(row.get("product_count")) or 0,
        )
        for row in rows
    }


def build_db_paths(conn: sqlite3.Connection) -> tuple[dict[int, str], dict[str, dict[str, Any]]]:
    conn.row_factory = sqlite3.Row
    rows = [dict(r) for r in conn.execute("SELECT * FROM categories WHERE is_active=1 AND COALESCE(is_public, 1)=1")]
    by_id = {int(r["id"]): r for r in rows}

    def path_for(category_id: int | None) -> str:
        if category_id is None:
            return ""
        parts: list[str] = []
        seen: set[int] = set()
        current = int(category_id)
        while current in by_id and current not in seen:
            seen.add(current)
            row = by_id[current]
            parts.append(str(row["name_ru"]))
            parent = row.get("parent_id")
            if parent is None:
                break
            current = int(parent)
        return " > ".join(reversed(parts))

    id_to_path = {cid: path_for(cid) for cid in by_id}
    path_to_row = {path: by_id[cid] for cid, path in id_to_path.items() if path}
    return id_to_path, path_to_row


def path_depth(path: str) -> int:
    return len([part for part in path.split(" > ") if part.strip()]) - 1 if path else -1


def write_csv(path: Path, rows: list[dict[str, Any]], fieldnames: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames, delimiter=";")
        writer.writeheader()
        for row in rows:
            writer.writerow({field: row.get(field, "") for field in fieldnames})


def make_backup(db_path: Path, backup_dir: Path, timestamp: str) -> Path:
    backup_dir.mkdir(parents=True, exist_ok=True)
    backup_path = backup_dir / f"electro_before_v2_apply_{timestamp}.db"
    shutil.copy2(db_path, backup_path)
    return backup_path


def collect_plan(conn: sqlite3.Connection, v2_by_path: dict[str, CategoryPath], products_raw: list[dict[str, str]], include_all_changes: bool, report_dir: Path, timestamp: str, input_paths: dict[str, Path], csv_dir: Path, db_path: Path, warnings: list[str], audit_rows: int, manual_rows: int) -> tuple[dict[str, Any], dict[str, Any]]:
    before = {
        "categories_total": conn.execute("SELECT COUNT(*) FROM categories").fetchone()[0],
        "categories_active_public": conn.execute("SELECT COUNT(*) FROM categories WHERE is_active=1 AND COALESCE(is_public,1)=1").fetchone()[0],
        "products": conn.execute("SELECT COUNT(*) FROM products").fetchone()[0],
        "product_categories": conn.execute("SELECT COUNT(*) FROM product_categories").fetchone()[0],
        "primary_product_category_links": conn.execute("SELECT COUNT(*) FROM product_categories WHERE is_primary=1").fetchone()[0],
        "additional_product_category_links": conn.execute("SELECT COUNT(*) FROM product_categories WHERE COALESCE(is_primary,0)=0").fetchone()[0],
    }
    if before["products"] != 5306:
        raise RuntimeError(f"Expected 5306 products in DB, got {before['products']}")

    db_id_to_path, db_path_to_row = build_db_paths(conn)
    v2_paths = set(v2_by_path)
    db_paths = set(db_path_to_row)
    missing_v2_paths = sorted(v2_paths - db_paths)
    extra_active_paths = sorted(db_paths - v2_paths)

    products_db = {int(r["id"]): dict(r) for r in conn.execute("SELECT id, sku, name_ru, category_id, primary_category_id FROM products")}
    product_changes: list[dict[str, Any]] = []
    missing_products: list[dict[str, Any]] = []
    target_path_counts: Counter[str] = Counter()
    transition_counts: Counter[tuple[str, str]] = Counter()
    forbidden_socket_rows: list[dict[str, Any]] = []
    root_level_products = 0
    blank_category_products = 0

    for row in products_raw:
        pid = as_int(row.get("product_id"))
        assert pid is not None
        target_path = (row.get("main_category_path") or row.get("full_category_path") or "").strip()
        target_v2_id = as_int(row.get("main_category_id") or row.get("category_id"))
        target_path_counts[target_path] += 1
        product = products_db.get(pid)
        if product is None:
            missing_products.append({"product_id": pid, "sku": row.get("sku", ""), "target_path": target_path})
            continue
        current_category_id = product.get("primary_category_id") or product.get("category_id")
        current_path = db_id_to_path.get(int(current_category_id), "") if current_category_id is not None else ""
        if not current_path:
            blank_category_products += 1
        if path_depth(current_path) == 0:
            root_level_products += 1
        if current_path != target_path:
            product_changes.append({
                "product_id": pid,
                "sku": product.get("sku") or row.get("sku", ""),
                "name": product.get("name_ru") or row.get("name", ""),
                "current_category_id": current_category_id,
                "current_path": current_path,
                "target_v2_category_id": target_v2_id,
                "target_db_category_id_by_path": db_path_to_row.get(target_path, {}).get("id") or "MISSING_CATEGORY_TO_CREATE",
                "target_path": target_path,
            })
            transition_counts[(current_path, target_path)] += 1
        if target_path.startswith("Розетки и выключатели"):
            blob = " ".join(str(row.get(key, "")) for key in ["sku", "name", "title", "category_name", "brand_name", "series_name", "full_category_path"])
            if FORBIDDEN_SOCKET_RE.search(blob):
                forbidden_socket_rows.append({"product_id": pid, "sku": row.get("sku", ""), "name": row.get("name", ""), "target_path": target_path})

    categories_to_create = []
    for path in missing_v2_paths:
        cat = v2_by_path[path]
        parent_path = " > ".join(path.split(" > ")[:-1])
        categories_to_create.append({
            "v2_category_id": cat.id,
            "parent_v2_category_id": cat.parent_id or "",
            "parent_db_id_by_path": db_path_to_row.get(parent_path, {}).get("id") or "MISSING_PARENT_WILL_BE_CREATED_OR_ROOT",
            "level": cat.level,
            "category_name": cat.name,
            "full_category_path": cat.path,
            "category_slug": cat.slug,
            "product_count": cat.product_count,
        })

    active_rows = list(conn.execute("SELECT id, parent_id, name_ru, slug FROM categories WHERE is_active=1 AND COALESCE(is_public,1)=1"))
    active_garbage_hits = []
    for pattern in BRAND_SERIES_GARBAGE_PATTERNS:
        hits = [dict(r) for r in active_rows if pattern.lower() in str(r["name_ru"]).lower()]
        if hits:
            active_garbage_hits.append({"pattern": pattern, "count": len(hits), "examples": hits[:5]})

    transition_rows = [{"count": count, "current_path": cur, "target_path": target} for (cur, target), count in transition_counts.most_common()]
    report_dir.mkdir(parents=True, exist_ok=True)
    prefix = report_dir / f"category_v2_{'apply' if report_dir.name.endswith('apply') else 'dryrun'}_{timestamp}"
    changes_csv = prefix.with_name(prefix.name + "_product_changes.csv")
    create_csv = prefix.with_name(prefix.name + "_categories_to_create.csv")
    transitions_csv = prefix.with_name(prefix.name + "_path_transitions.csv")
    plan_sql = prefix.with_suffix(".sql")
    report_json = prefix.with_suffix(".json")

    write_csv(changes_csv, product_changes if include_all_changes else product_changes[:500], ["product_id", "sku", "name", "current_category_id", "current_path", "target_v2_category_id", "target_db_category_id_by_path", "target_path"])
    write_csv(create_csv, categories_to_create, ["v2_category_id", "parent_v2_category_id", "parent_db_id_by_path", "level", "category_name", "full_category_path", "category_slug", "product_count"])
    write_csv(transitions_csv, transition_rows, ["count", "current_path", "target_path"])

    sql_lines = ["-- Plan preview only. Backup and transaction required before apply."]
    sql_lines += [f"-- CREATE category v2_id={r['v2_category_id']} path={r['full_category_path']}" for r in categories_to_create[:50]]
    sql_lines += [f"-- PRODUCT {r['product_id']} {r['sku']}: {r['current_path']} -> {r['target_path']}" for r in product_changes[:50]]
    plan_sql.write_text("\n".join(sql_lines) + "\n", encoding="utf-8")

    failures = []
    if missing_products:
        failures.append(f"products missing in DB: {len(missing_products)}")
    if any(path_depth(path) == 0 for path in target_path_counts):
        failures.append("V2 has root-level product category assignments")
    if target_path_counts.get("", 0):
        failures.append("V2 has blank product category assignments")
    if active_garbage_hits:
        failures.append("active/public category tree contains brand/series/garbage-like categories")

    summary: dict[str, Any] = {
        "mode": "dry-run-read-only",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "db_path": str(db_path),
        "csv_dir": str(csv_dir),
        "used_files": {key: str(value) for key, value in input_paths.items()},
        "forbidden_old_v1_file_present_but_unused": (csv_dir / FORBIDDEN_OLD_NAME).exists(),
        "v2": {"dictionary_rows": len(v2_by_path), "product_rows": len(products_raw), "audit_rows": audit_rows, "manual_review_rows": manual_rows, "unique_leaf_product_paths": len(target_path_counts), "root_level_products_in_v2": sum(1 for path in target_path_counts if path_depth(path) == 0), "blank_category_products_in_v2": target_path_counts.get("", 0), "additional_category_links_in_v2": sum(1 for r in products_raw if r.get("additional_category_ids") or r.get("additional_category_paths"))},
        "db_before": before,
        "category_diff_by_path": {"active_public_db_paths": len(db_paths), "v2_dictionary_paths": len(v2_paths), "missing_v2_paths_in_db": len(missing_v2_paths), "extra_active_db_paths_not_in_v2": len(extra_active_paths), "missing_v2_paths_sample": missing_v2_paths[:50], "extra_active_db_paths_sample": extra_active_paths[:50]},
        "dry_run_changes": {"categories_to_create": len(categories_to_create), "products_missing_in_db": len(missing_products), "products_already_on_target_path": len(products_raw) - len(product_changes) - len(missing_products), "products_to_relink_by_path": len(product_changes), "primary_product_links_not_equal_target_path": len(product_changes), "current_blank_category_products": blank_category_products, "current_root_level_products": root_level_products},
        "guardrails": {"active_public_brand_series_or_garbage_category_hits": active_garbage_hits, "broad_regex_suspicious_rows_in_socket_branch": len(forbidden_socket_rows), "broad_regex_suspicious_rows_sample": forbidden_socket_rows[:20], "input_warnings_count": len(warnings), "input_warnings_sample": warnings[:20]},
        "top_path_transitions": transition_rows[:30],
        "reports": {"json": str(report_json), "sql_plan_preview": str(plan_sql), "product_changes_csv": str(changes_csv), "product_changes_csv_is_truncated": not include_all_changes and len(product_changes) > min(len(product_changes), 500), "categories_to_create_csv": str(create_csv), "path_transitions_csv": str(transitions_csv)},
        "acceptance_failures": failures,
    }
    report_json.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    details = {"products_raw": products_raw, "v2_by_path": v2_by_path, "missing_v2_paths": missing_v2_paths, "db_path_to_row": db_path_to_row, "report_json": report_json}
    return summary, details


def post_apply_sanity(conn: sqlite3.Connection, products_raw: list[dict[str, str]]) -> dict[str, Any]:
    db_id_to_path, _ = build_db_paths(conn)
    products_db = {int(r["id"]): dict(r) for r in conn.execute("SELECT id, category_id, primary_category_id FROM products")}
    mismatches = []
    mismatch_count = 0
    for row in products_raw:
        pid = as_int(row["product_id"])
        assert pid is not None
        target_path = (row.get("main_category_path") or row.get("full_category_path") or "").strip()
        p = products_db[pid]
        raw_category_id = p.get("primary_category_id") or p.get("category_id")
        current_path = db_id_to_path.get(int(raw_category_id), "") if raw_category_id is not None else ""
        if current_path != target_path:
            mismatch_count += 1
            if len(mismatches) < 20:
                mismatches.append({"product_id": pid, "current_path": current_path, "target_path": target_path})
    active_garbage = []
    for pattern in BRAND_SERIES_GARBAGE_PATTERNS:
        count = sum(1 for r in conn.execute("SELECT name_ru FROM categories WHERE is_active=1 AND COALESCE(is_public,1)=1") if pattern.lower() in str(r["name_ru"]).lower())
        if count:
            active_garbage.append({"pattern": pattern, "count": count})
    return {
        "products": conn.execute("SELECT COUNT(*) FROM products").fetchone()[0],
        "active_public_categories": conn.execute("SELECT COUNT(*) FROM categories WHERE is_active=1 AND COALESCE(is_public,1)=1").fetchone()[0],
        "product_categories": conn.execute("SELECT COUNT(*) FROM product_categories").fetchone()[0],
        "primary_links": conn.execute("SELECT COUNT(*) FROM product_categories WHERE is_primary=1").fetchone()[0],
        "additional_links": conn.execute("SELECT COUNT(*) FROM product_categories WHERE COALESCE(is_primary,0)=0").fetchone()[0],
        "products_without_category": conn.execute("SELECT COUNT(*) FROM products WHERE COALESCE(primary_category_id, category_id, 0)=0").fetchone()[0],
        "product_path_mismatches_vs_v2": mismatch_count,
        "mismatch_sample": mismatches,
        "active_public_brand_series_or_garbage_hits": active_garbage,
    }


def run(db_path: Path, csv_dir: Path, report_dir: Path, include_all_changes: bool, apply: bool) -> dict[str, Any]:
    input_paths = ensure_inputs(csv_dir)
    categories_raw = read_csv(input_paths["dictionary"])
    products_raw = read_csv(input_paths["products"])
    audit_raw = read_csv(input_paths["audit"])
    manual_raw = read_csv(input_paths["manual"])
    warnings = validate_v2_inputs(categories_raw, products_raw)
    v2_by_path = load_v2_categories(categories_raw)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

    conn_uri = f"file:{db_path}?mode={'rwc' if apply else 'ro'}"
    conn = sqlite3.connect(conn_uri, uri=True)
    conn.row_factory = sqlite3.Row
    try:
        summary, details = collect_plan(conn, v2_by_path, products_raw, include_all_changes, DEFAULT_APPLY_DIR if apply else report_dir, timestamp, input_paths, csv_dir, db_path, warnings, len(audit_raw), len(manual_raw))
        if summary["acceptance_failures"]:
            raise RuntimeError("Refusing apply due to acceptance failures: " + ", ".join(summary["acceptance_failures"]))
        if not apply:
            return summary

        backup_path = make_backup(db_path, DEFAULT_APPLY_DIR, timestamp)
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cur = conn.cursor()
        cur.execute("BEGIN IMMEDIATE")
        try:
            # Create missing categories in level order, resolving parents by current/new path.
            # IMPORTANT: the current DB already has an active V2-like tree whose IDs are
            # shifted versus the 125-row CSV dictionary. Never overwrite an occupied ID
            # that belongs to another path; allocate a new local ID instead and map
            # products by full path.
            next_category_id = int(cur.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM categories").fetchone()[0])
            created_category_ids: dict[str, int] = {}
            for path in sorted(details["missing_v2_paths"], key=lambda p: (path_depth(p), p)):
                cat = v2_by_path[path]
                existing_path_row = build_db_paths(conn)[1].get(path)
                if existing_path_row:
                    continue
                parent_path = " > ".join(path.split(" > ")[:-1])
                parent_id = build_db_paths(conn)[1].get(parent_path, {}).get("id") if parent_path else None
                if cat.level > 0 and parent_id is None:
                    raise RuntimeError(f"Missing parent path for {path}: {parent_path}")

                id_owner = cur.execute("SELECT id FROM categories WHERE id=?", (cat.id,)).fetchone()
                if id_owner:
                    insert_id = next_category_id
                    next_category_id += 1
                else:
                    insert_id = cat.id
                slug_owner = cur.execute("SELECT id, slug FROM categories WHERE slug=? AND id<>?", (cat.slug, insert_id)).fetchone()
                if slug_owner:
                    cur.execute(
                        "UPDATE categories SET slug=?, is_active=0, is_public=0, is_public_card=0, updated_at=? WHERE id=?",
                        (f"old-{slug_owner['id']}-{slug_owner['slug']}", now, slug_owner["id"]),
                    )
                cur.execute("""
                    INSERT INTO categories (id, parent_id, name_ru, name_hy, name_en, slug, description_ru, short_description_ru, icon, image_url, sort_order, is_active, is_public, is_public_card, menu_type, old_aliases, created_at, updated_at)
                    VALUES (?, ?, ?, '', '', ?, ?, '', '', '', ?, 1, 1, ?, 'category', NULL, ?, ?)
                """, (insert_id, parent_id, cat.name, cat.slug, f"{cat.name}: категория каталога OhmX.am", ROOT_SORT.get(cat.name, 0), 1 if cat.level == 0 else 0, now, now))
                created_category_ids[path] = insert_id

            _, path_to_row_after = build_db_paths(conn)
            updated_products = 0
            cur.execute("DELETE FROM product_categories")
            for row in products_raw:
                pid = as_int(row["product_id"])
                assert pid is not None
                target_path = (row.get("main_category_path") or row.get("full_category_path") or "").strip()
                target_id = path_to_row_after.get(target_path, {}).get("id")
                if not target_id:
                    raise RuntimeError(f"Target category path not present after create: {target_path}")
                cur.execute("UPDATE products SET category_id=?, primary_category_id=?, updated_at=? WHERE id=?", (target_id, target_id, now, pid))
                if cur.rowcount != 1:
                    raise RuntimeError(f"Product update failed for id={pid}")
                updated_products += 1
                cur.execute("INSERT INTO product_categories (product_id, category_id, is_primary, created_at) VALUES (?, ?, 1, CURRENT_TIMESTAMP)", (pid, target_id))

            sanity = post_apply_sanity(conn, products_raw)
            failures = []
            if sanity["products"] != 5306: failures.append("products != 5306")
            if sanity["product_categories"] != 5306: failures.append("product_categories != 5306")
            if sanity["primary_links"] != 5306: failures.append("primary_links != 5306")
            if sanity["additional_links"] != 0: failures.append("additional_links != 0")
            if sanity["products_without_category"] != 0: failures.append("products_without_category != 0")
            if sanity["product_path_mismatches_vs_v2"] != 0: failures.append("product paths mismatch V2")
            if sanity["active_public_brand_series_or_garbage_hits"]: failures.append("garbage category hits remain")
            if failures:
                raise RuntimeError("Post-apply sanity failures: " + ", ".join(failures))
            conn.commit()
        except Exception:
            conn.rollback()
            raise

        summary["mode"] = "apply"
        summary["backup_db"] = str(backup_path)
        summary["applied"] = {"products_relinked_or_confirmed": updated_products, "post_apply_sanity": sanity}
        summary["reports"]["json"] = str(details["report_json"])
        details["report_json"].write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
        return summary
    finally:
        conn.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Dry-run/apply for OhmX V2 category cleanup")
    parser.add_argument("--db", type=Path, default=DEFAULT_DB)
    parser.add_argument("--csv-dir", type=Path, default=DEFAULT_CSV_DIR)
    parser.add_argument("--report-dir", type=Path, default=DEFAULT_REPORT_DIR)
    parser.add_argument("--all-changes", "--global", action="store_true", help="write all product changes to CSV")
    parser.add_argument("--apply", action="store_true", help="apply minimal category/link updates after backup")
    args = parser.parse_args()
    result = run(args.db, args.csv_dir, args.report_dir, args.all_changes, args.apply)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
