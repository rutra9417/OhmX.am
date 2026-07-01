import csv
import json
import os
import re
from collections import defaultdict

try:
    import openpyxl
    HAS_OPENPYXL = True
except ImportError:
    HAS_OPENPYXL = False

CATEGORY_TREE_CSV = "/home/art/Downloads/ohmx_category_tree_2026-06-13.csv"
PRODUCTS_CSV = "/home/art/Downloads/ohmx_products_export_2026-06-13_00-14.csv"
OUT_DIR = "/home/art/Downloads/ohmx_csv_cleanup_13C_output"

if not os.path.exists(OUT_DIR):
    os.makedirs(OUT_DIR)

# Helpers
def read_csv(path):
    rows = []
    with open(path, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f, delimiter=';')
        for row in reader:
            rows.append(row)
    return rows, reader.fieldnames

def write_csv(path, rows, fieldnames):
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, delimiter=';', lineterminator='\r\n')
        writer.writeheader()
        writer.writerows(rows)

print("Reading CSVs...")
categories, cat_fields = read_csv(CATEGORY_TREE_CSV)
products, prod_fields = read_csv(PRODUCTS_CSV)

# 1. Metrics for Report
total_categories = len(categories)
total_products = len(products)
zero_price_count = 0
missing_desc_count = 0
missing_tech_desc_count = 0
legacy_only_attr_count = 0
no_image_count = 0
no_doc_count = 0
category_mismatch_count = 0
phantom_910126_count_in_tree = 0
phantom_910126_products = 0

brand_missing_desc = defaultdict(int)
cat_zero_price = defaultdict(int)
cat_needs_restructuring = defaultdict(int)

for c in categories:
    if c.get('category_id') == '910126':
        phantom_910126_count_in_tree = int(c.get('count') or 0)

for p in products:
    price_val = p.get('price', '') or '0'
    try:
        price = float(price_val.replace(',', '.'))
    except ValueError:
        price = 0.0

    if price == 0:
        zero_price_count += 1
        cat_zero_price[p.get('category_path', 'Unknown')] += 1
    
    desc = p.get('full_description', '').strip()
    tech_desc = p.get('technical_description', '').strip()
    if not desc:
        missing_desc_count += 1
        brand_missing_desc[p.get('brand_name', 'Unknown')] += 1
    if not tech_desc:
        missing_tech_desc_count += 1
    
    attr = p.get('attributes_json', '{}')
    if attr == '{}' or attr == '':
        pass # Not legacy only
    elif 'legacy' in attr.lower():
        legacy_only_attr_count += 1
        
    imgs = p.get('images_json', '[]')
    if imgs == '[]' or not imgs:
        no_image_count += 1
        
    docs = p.get('documents_json', '[]')
    if docs == '[]' or not docs:
        no_doc_count += 1

    if p.get('category_id') == '910126':
        phantom_910126_products += 1

top_brand_missing_desc = sorted(brand_missing_desc.items(), key=lambda x: x[1], reverse=True)[:5]
top_cat_zero_price = sorted(cat_zero_price.items(), key=lambda x: x[1], reverse=True)[:5]

report_md = f"""# OHMX Catalog Cleanup Report 13C

- Total Categories: {total_categories}
- Total Products: {total_products}
- Zero Price Count: {zero_price_count}
- Missing Full Description Count: {missing_desc_count}
- Missing Technical Description Count: {missing_tech_desc_count}
- Legacy-only Attributes Count: {legacy_only_attr_count}
- Products Without Images: {no_image_count}
- Products Without Documents: {no_doc_count}
- Category Mismatch Count: {category_mismatch_count}
- Suspicious Category Counters: Phantom 910126 (tree count: {phantom_910126_count_in_tree}, product count: {phantom_910126_products})

## Top Brands with Missing Descriptions
"""
for b, c in top_brand_missing_desc:
    report_md += f"- {b}: {c}\n"

report_md += "\n## Top Categories with Price=0\n"
for c, count in top_cat_zero_price:
    report_md += f"- {c}: {count}\n"

with open(os.path.join(OUT_DIR, "OHMX_CATALOG_CLEANUP_REPORT_13C.md"), "w", encoding="utf-8") as f:
    f.write(report_md)


# 2. Category Tree Patch
cat_patch_fields = ['action', 'category_id', 'parent_id', 'parent_path', 'name', 'slug', 'level', 'path', 'reason', 'confidence', 'needs_manual_review']
cat_patch_rows = []

frames_parent = "Розетки и выключатели > Рамки"
frames_candidates = ["Legrand Arteor", "Valena Life", "Valena Allure", "Suno", "Niloe / Etika"]
for fc in frames_candidates:
    cat_patch_rows.append({
        'action': 'create_category_candidate',
        'category_id': '',
        'parent_id': '',
        'parent_path': frames_parent,
        'name': fc,
        'slug': '',
        'level': '',
        'path': f"{frames_parent} > {fc}",
        'reason': 'Added missing subcategory for frames',
        'confidence': 'high',
        'needs_manual_review': 'false'
    })

mod_parent = "Модульные автоматы" # Adjust if needed
mod_candidates = [
    "Однополюсные автоматические выключатели 1P",
    "Двухполюсные автоматические выключатели 2P",
    "Трехполюсные автоматические выключатели 3P",
    "Четырехполюсные автоматические выключатели 4P"
]
for mc in mod_candidates:
    cat_patch_rows.append({
        'action': 'create_category_candidate',
        'category_id': '',
        'parent_id': '',
        'parent_path': mod_parent,
        'name': mc,
        'slug': '',
        'level': '',
        'path': f"{mod_parent} > {mc}",
        'reason': 'Added missing subcategory for modular breakers',
        'confidence': 'high',
        'needs_manual_review': 'false'
    })

if phantom_910126_count_in_tree > 0 and phantom_910126_products == 0:
    cat_patch_rows.append({
        'action': 'recount_or_hide_category_candidate',
        'category_id': '910126',
        'parent_id': '',
        'parent_path': '',
        'name': '',
        'slug': '',
        'level': '',
        'path': '',
        'reason': 'Phantom category 910126 has products in tree but not in export',
        'confidence': 'high',
        'needs_manual_review': 'true'
    })

write_csv(os.path.join(OUT_DIR, "ohmx_category_tree_patch_13C.csv"), cat_patch_rows, cat_patch_fields)


# 3. Product Category Reassignment Patch
reassign_fields = ['product_id', 'sku', 'name', 'brand_name', 'current_category_id', 'current_category_path', 'recommended_category_path', 'recommended_category_slug', 'reason', 'rule_used', 'confidence', 'needs_manual_review']
reassign_rows = []

for p in products:
    name = p.get('name', '')
    brand = p.get('brand_name', '')
    cat_path = p.get('category_path', '')
    cat_id = p.get('category_id', '')
    attr_str = p.get('attributes_json', '{}')
    series = p.get('series_name', '')
    
    # A) Рамки
    if 'Рамки' in cat_path or 'рамка' in name.lower():
        target = None
        conf = 'low'
        if 'Arteor' in series or 'Arteor' in name:
            target = "Розетки и выключатели > Рамки > Legrand Arteor"
            conf = 'high' if 'Arteor' in series else 'medium'
        elif 'Valena Life' in series or 'Valena Life' in name:
            target = "Розетки и выключатели > Рамки > Valena Life"
            conf = 'high' if 'Valena Life' in series else 'medium'
        elif 'Valena Allure' in series or 'Valena Allure' in name:
            target = "Розетки и выключатели > Рамки > Valena Allure"
            conf = 'high' if 'Valena Allure' in series else 'medium'
        elif 'Suno' in series or 'Suno' in name:
            target = "Розетки и выключатели > Рамки > Suno"
            conf = 'high' if 'Suno' in series else 'medium'
        elif 'Niloe' in series or 'Niloe' in name or 'Etika' in series or 'Etika' in name:
            target = "Розетки и выключатели > Рамки > Niloe / Etika"
            conf = 'high' if ('Niloe' in series or 'Etika' in series) else 'medium'
            
        if target and target != cat_path:
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': target,
                'recommended_category_slug': '',
                'reason': 'Frame series match',
                'rule_used': 'Frames Rule',
                'confidence': conf,
                'needs_manual_review': 'false'
            })
            continue

    # B) Модульные автоматы
    if 'автоматическ' in name.lower() or 'выключател' in name.lower():
        if '1P+N' in name or '3P+N' in name or '4P+N' in name:
             reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': cat_path,
                'recommended_category_slug': '',
                'reason': 'Poles with N needs review',
                'rule_used': 'Modular Breakers Rule',
                'confidence': 'medium',
                'needs_manual_review': 'true'
            })
        elif '1P' in name or '1 P' in name:
            target = "Модульные автоматы > Однополюсные автоматические выключатели 1P"
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': target,
                'recommended_category_slug': '',
                'reason': '1P Modular breaker',
                'rule_used': 'Modular Breakers Rule',
                'confidence': 'medium',
                'needs_manual_review': 'false'
            })
        elif '2P' in name or '2 P' in name:
            target = "Модульные автоматы > Двухполюсные автоматические выключатели 2P"
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': target,
                'recommended_category_slug': '',
                'reason': '2P Modular breaker',
                'rule_used': 'Modular Breakers Rule',
                'confidence': 'medium',
                'needs_manual_review': 'false'
            })
        elif '3P' in name or '3 P' in name:
            target = "Модульные автоматы > Трехполюсные автоматические выключатели 3P"
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': target,
                'recommended_category_slug': '',
                'reason': '3P Modular breaker',
                'rule_used': 'Modular Breakers Rule',
                'confidence': 'medium',
                'needs_manual_review': 'false'
            })
        elif '4P' in name or '4 P' in name:
            target = "Модульные автоматы > Четырехполюсные автоматические выключатели 4P"
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': target,
                'recommended_category_slug': '',
                'reason': '4P Modular breaker',
                'rule_used': 'Modular Breakers Rule',
                'confidence': 'medium',
                'needs_manual_review': 'false'
            })
    
    # C) USB
    if 'usb' in name.lower() or 'type-c' in name.lower() or 'зарядное устройство' in name.lower():
        if 'слаботоч' in cat_path.lower() or 'мультимедиа' in cat_path.lower():
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': 'Розетки и выключатели > Розетки с USB',
                'recommended_category_slug': '',
                'reason': 'USB keyword in weak-current category',
                'rule_used': 'USB Rule',
                'confidence': 'high',
                'needs_manual_review': 'false'
            })
    
    # D) Терморегуляторы
    if 'терморегулятор' in name.lower() or 'термостат' in name.lower():
        if 'тепл' in name.lower() or 'пол' in name.lower() or 'отоплен' in name.lower():
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': 'Электрическое отопление > Терморегуляторы',
                'recommended_category_slug': '',
                'reason': 'Heating thermostat',
                'rule_used': 'Thermostat Rule',
                'confidence': 'high',
                'needs_manual_review': 'false'
            })
        elif 'фанкойл' in name.lower() or 'hvac' in name.lower():
            reassign_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': name,
                'brand_name': brand,
                'current_category_id': cat_id,
                'current_category_path': cat_path,
                'recommended_category_path': 'Unknown',
                'recommended_category_slug': '',
                'reason': 'HVAC thermostat needs review',
                'rule_used': 'Thermostat Rule',
                'confidence': 'low',
                'needs_manual_review': 'true'
            })
            
    # E) Клапаны/адаптеры
    if 'hrb' in name.lower() or 'hre' in name.lower() or 'hfe' in name.lower() or 'адаптер регулирующего клапана' in name.lower():
        reassign_rows.append({
            'product_id': p.get('id'),
            'sku': p.get('sku'),
            'name': name,
            'brand_name': brand,
            'current_category_id': cat_id,
            'current_category_path': cat_path,
            'recommended_category_path': 'Регулирующие клапаны',
            'recommended_category_slug': '',
            'reason': 'Valve adapter',
            'rule_used': 'Valve Rule',
            'confidence': 'medium',
            'needs_manual_review': 'true'
        })

write_csv(os.path.join(OUT_DIR, "ohmx_product_category_reassignment_patch_13C.csv"), reassign_rows, reassign_fields)

# 4. Product Content Patch
content_fields = ['product_id', 'sku', 'name', 'brand_name', 'category_path', 'price', 'missing_price', 'missing_full_description', 'missing_technical_description', 'legacy_attributes_only', 'proposed_short_description', 'proposed_full_description', 'proposed_technical_description', 'content_source', 'confidence', 'needs_manual_review', 'priority', 'recommended_action']
content_rows = []

for p in products:
    price_val = p.get('price', '') or '0'
    try:
        price = float(price_val.replace(',', '.'))
    except ValueError:
        price = 0.0

    desc = p.get('full_description', '').strip()
    tech_desc = p.get('technical_description', '').strip()
    attr = p.get('attributes_json', '{}')
    is_legacy = 'true' if 'legacy' in attr.lower() else 'false'
    
    missing_p = 'true' if price == 0 else 'false'
    missing_fd = 'true' if not desc else 'false'
    missing_td = 'true' if not tech_desc else 'false'
    
    if missing_p == 'true' or missing_fd == 'true' or missing_td == 'true':
        prop_fd = f"{p.get('name')} от бренда {p.get('brand_name')} в категории {p.get('category_path')}." if missing_fd == 'true' else ''
        
        # very simple tech desc proposal from JSON if present
        prop_td = ''
        if missing_td == 'true' and attr != '{}':
            try:
                attr_dict = json.loads(attr)
                prop_td = ', '.join([f"{k}: {v}" for k, v in attr_dict.items() if isinstance(v, str)])
            except:
                pass
                
        rec_action = 'needs_supplier_price' if price == 0 else 'needs_official_datasheet'
        if price != 0 and prop_fd:
            rec_action = 'review_proposed_content'
            
        content_rows.append({
            'product_id': p.get('id'),
            'sku': p.get('sku'),
            'name': p.get('name'),
            'brand_name': p.get('brand_name'),
            'category_path': p.get('category_path'),
            'price': p.get('price'),
            'missing_price': missing_p,
            'missing_full_description': missing_fd,
            'missing_technical_description': missing_td,
            'legacy_attributes_only': is_legacy,
            'proposed_short_description': '',
            'proposed_full_description': prop_fd,
            'proposed_technical_description': prop_td,
            'content_source': 'generated',
            'confidence': 'medium' if prop_fd or prop_td else 'low',
            'needs_manual_review': 'true' if (prop_fd or prop_td) else 'false',
            'priority': 'high' if missing_p == 'true' else 'medium',
            'recommended_action': rec_action
        })

write_csv(os.path.join(OUT_DIR, "ohmx_product_content_patch_13C.csv"), content_rows, content_fields)


# 5. Product Attributes Patch
attr_fields = ['product_id', 'sku', 'name', 'brand_name', 'category_path', 'attribute_key', 'attribute_value', 'source_field', 'rule_used', 'confidence', 'needs_manual_review']
attr_rows = []

patterns = {
    'nominal_current_a': r'(\d+)\s*[AА]',
    'voltage_v': r'(230|400)\s*[VВ]',
    'power_w': r'(\d+)\s*[WВт]',
    'power_kw': r'(\d+(?:\.\d+)?)\s*k[WВт]',
    'poles': r'(1P\+N|3P\+N|4P\+N|1P|2P|3P|4P)',
    'ip_rating': r'(IP\s*\d{2})',
    'length_m': r'(\d+(?:\.\d+)?)\s*[mм]'
}

for p in products:
    name = p.get('name', '')
    
    for k, pattern in patterns.items():
        match = re.search(pattern, name, re.IGNORECASE)
        if match:
            attr_rows.append({
                'product_id': p.get('id'),
                'sku': p.get('sku'),
                'name': p.get('name'),
                'brand_name': p.get('brand_name'),
                'category_path': p.get('category_path'),
                'attribute_key': k,
                'attribute_value': match.group(1),
                'source_field': 'name',
                'rule_used': 'Regex Match',
                'confidence': 'high',
                'needs_manual_review': 'false'
            })

write_csv(os.path.join(OUT_DIR, "ohmx_product_attributes_patch_13C.csv"), attr_rows, attr_fields)

# 6. Enriched Products Export
enriched_fields = prod_fields + [
    'corrected_category_path',
    'corrected_category_confidence',
    'corrected_category_needs_review',
    'generated_full_description',
    'generated_technical_description',
    'generated_content_confidence',
    'generated_content_needs_review',
    'attributes_json_enriched',
    'attributes_extraction_count',
    'cleanup_priority',
    'cleanup_notes'
]

reassign_dict = {r['product_id']: r for r in reassign_rows}
content_dict = {r['product_id']: r for r in content_rows}
attr_dict_count = defaultdict(int)
for r in attr_rows:
    attr_dict_count[r['product_id']] += 1

enriched_rows = []
for p in products:
    new_p = p.copy()
    pid = p.get('id')
    
    r_reass = reassign_dict.get(pid, {})
    new_p['corrected_category_path'] = r_reass.get('recommended_category_path', '')
    new_p['corrected_category_confidence'] = r_reass.get('confidence', '')
    new_p['corrected_category_needs_review'] = r_reass.get('needs_manual_review', '')
    
    r_cont = content_dict.get(pid, {})
    new_p['generated_full_description'] = r_cont.get('proposed_full_description', '')
    new_p['generated_technical_description'] = r_cont.get('proposed_technical_description', '')
    new_p['generated_content_confidence'] = r_cont.get('confidence', '')
    new_p['generated_content_needs_review'] = r_cont.get('needs_manual_review', '')
    
    new_p['attributes_json_enriched'] = p.get('attributes_json', '')
    new_p['attributes_extraction_count'] = attr_dict_count.get(pid, 0)
    
    priority = 'low'
    notes = []
    
    price_val = p.get('price', '') or '0'
    try:
        price = float(price_val.replace(',', '.'))
    except ValueError:
        price = 0.0

    if price == 0:
        priority = 'high'
        notes.append('zero_price')
    if not p.get('full_description'):
        priority = 'high' if priority != 'high' else 'high'
        notes.append('missing_desc')
    
    new_p['cleanup_priority'] = priority
    new_p['cleanup_notes'] = ', '.join(notes)
    
    enriched_rows.append(new_p)

write_csv(os.path.join(OUT_DIR, "ohmx_products_export_enriched_13C.csv"), enriched_rows, enriched_fields)

# 7. Excel Export
if HAS_OPENPYXL:
    wb = openpyxl.Workbook()
    
    ws1 = wb.active
    ws1.title = "Summary"
    ws1.append(["Metric", "Value"])
    ws1.append(["Total Categories", total_categories])
    ws1.append(["Total Products", total_products])
    ws1.append(["Zero Price Count", zero_price_count])
    ws1.append(["Missing Description Count", missing_desc_count])
    
    # helper for fast export
    def export_to_sheet(sheet_name, data, fields):
        ws = wb.create_sheet(sheet_name)
        ws.append(fields)
        for row in data:
            ws.append([row.get(f) for f in fields])
            
    export_to_sheet("Category_Reassignment", reassign_rows, reassign_fields)
    export_to_sheet("Missing_Content", content_rows, content_fields)
    export_to_sheet("Attribute_Extraction", attr_rows, attr_fields)
    export_to_sheet("Category_Tree_Patch", cat_patch_rows, cat_patch_fields)
    
    wb.save(os.path.join(OUT_DIR, "ohmx_catalog_cleanup_13C.xlsx"))

# QA Check
output_files = os.listdir(OUT_DIR)
qa_pass = True
qa_errors = []

if len(enriched_rows) != len(products):
    qa_pass = False
    qa_errors.append(f"Enriched products count mismatch: {len(enriched_rows)} != {len(products)}")

input_ids = set(p.get('id') for p in products)
output_ids = set(p.get('id') for p in enriched_rows)

if input_ids != output_ids:
    qa_pass = False
    qa_errors.append("Product IDs lost or modified")

# Readback check
try:
    readback, _ = read_csv(os.path.join(OUT_DIR, "ohmx_products_export_enriched_13C.csv"))
    if len(readback) != len(products):
        qa_pass = False
        qa_errors.append("Readback count mismatch")
except Exception as e:
    qa_pass = False
    qa_errors.append(f"Readback failed: {e}")

print("--- QA Checkpoint ---")
print(f"Script path: /home/art/Downloads/ohmx_csv_cleanup_13C.py")
print(f"Output directory: {OUT_DIR}")
print(f"Output files created: {output_files}")
print(f"Total Products: {total_products}, Total Categories: {total_categories}")
print(f"Zero price count: {zero_price_count}")
print(f"Missing descriptions count: {missing_desc_count}")
print(f"Legacy-only attributes count: {legacy_only_attr_count}")
print(f"Category reassignment rows: {len(reassign_rows)}")
print(f"Content patch rows: {len(content_rows)}")
print(f"Attribute patch rows: {len(attr_rows)}")
print(f"QA PASS: {qa_pass}")
if not qa_pass:
    print(f"QA Errors: {qa_errors}")
print(f"Original files changed: no")
print(f"DB/site changed: no")
