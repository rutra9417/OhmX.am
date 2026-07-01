#!/usr/bin/env python3
import csv
import json
import re
from collections import Counter, OrderedDict, defaultdict
from pathlib import Path

SRC = Path('/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.csv')
OUT = Path('/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.clean-structured.csv')
REPORT = Path('/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.clean-structured.report.json')

FIELDNAMES = [
    'sku','name_ru','name_hy','name_en','brand','series',
    'category_level_1','category_level_2','category_level_3',
    'price_amd','currency','unit',
    'stock_komitas','stock_araratyan','stock_gnuni','stock_nairi_zaryan','stock_araratyan_90_30',
    'short_description_ru','description_ru','features_json',
    'image_1','image_2','image_3',
    'document_1_name','document_1_type','document_1_url','document_1_language','active'
]

GARBAGE = {'главная', 'разное', 'action', 'специальные предложения'}
ROOTS = [
    'Электрика',
    'Розетки и выключатели',
    'Щиты и шкафы',
    'Кабельные системы',
    'Освещение',
    'Электрическое отопление',
    'Водяное отопление и котельная',
    'HVAC и охлаждение',
    'Трубопроводная арматура и гидравлика',
    'Силовое оборудование и UPS',
    'Автоматика и управление',
    'Запчасти и сервис',
    'Акции',
]
SERIES_PATTERNS = [
    'Legrand серия ', 'Valena ', 'Arteor ', 'Celiane ', 'Suno ', 'Niloe ', 'Niloe Step ', 'Mosaic ', 'Mallia ', 'Cariva ', 'Plexo ', 'Quteo/Forix ', 'Inspiria '
]
SOCKET_SERIES = [
    'Arteor', 'Celiane', 'Suno', 'Niloe', 'Niloe Step', 'Mosaic', 'Mallia', 'Cariva', 'Valena', 'Plexo', 'Quteo/Forix', 'Inspiria', 'Etika'
]

def clean(v: str) -> str:
    v = (v or '').strip()
    if len(v) >= 2 and v[0] == '"' and v[-1] == '"':
        v = v[1:-1]
    return v.replace('""', '"').replace('\xa0', ' ').strip()

def strip_html(text: str) -> str:
    return re.sub(r'<[^>]+>', ' ', text or '')

def normalize_space(text: str) -> str:
    return re.sub(r'\s+', ' ', (text or '').strip())

def slug_text(*parts: str) -> str:
    return ' | '.join([normalize_space(p) for p in parts if normalize_space(p)])

def detect_series(cats, name, brand):
    for cat in cats:
        if cat.startswith('Legrand серия '):
            return cat.replace('Legrand серия ', '').strip()
    for cat in cats:
        for prefix in ['Arteor ', 'Celiane ', 'Suno ', 'Niloe ', 'Niloe Step ', 'Mosaic ', 'Mallia ', 'Cariva ', 'Plexo ', 'Quteo/Forix ', 'Inspiria ', 'Etika ']:
            if cat.startswith(prefix):
                return cat.strip()
    if brand.startswith('Legrand'):
        for s in SOCKET_SERIES:
            if s.lower() in name.lower():
                return s
    return ''

def is_garbage(cat: str) -> bool:
    return normalize_space(cat).lower() in GARBAGE

def filter_categories(cats):
    out = []
    for cat in cats:
        cat = normalize_space(cat)
        if not cat or is_garbage(cat):
            continue
        out.append(cat)
    return out

def infer_brand(name, cats, short_desc, desc, brand):
    if brand and brand != '0':
        return brand
    text = ' '.join([name] + cats + [strip_html(short_desc), strip_html(desc)])
    m = re.search(r'Производитель\s*:?\s*([A-Za-zА-Яа-я0-9 .()\-/]+)', text, re.I)
    if m:
        candidate = m.group(1).strip(' .;:,)(')
        if candidate:
            return candidate
    low = text.lower()
    if 'longwell' in low:
        return 'Longwell'
    if 'savva' in low:
        return 'Savva'
    if 'oj electronics' in low or 'ojt tape' in low:
        return 'OJ Electronics (Denmark)'
    return ''

def standard_l2_l3(root, cats, name, brand, series):
    text = slug_text(name, brand, series, *cats).lower()

    if root == 'Розетки и выключатели':
        if 'лицевая панель' in text:
            return 'Лицевые панели', series or ''
        if 'рамк' in text:
            return 'Рамки', series or ''
        if 'механизм' in text:
            return 'Механизмы', series or ''
        if 'диммер' in text or 'светорегулятор' in text:
            return 'Диммеры', series or ''
        if 'звонок' in text:
            return 'Звонки и кнопки', series or ''
        if 'коробка' in text and ('plexo' in text or 'ip 55' in text or 'ip55' in text):
            return 'Влагозащищённые изделия', 'Plexo'
        if 'розет' in text or 'rj45' in text or 'usb' in text or 'tv' in text:
            return 'Розетки', series or ''
        if 'выключател' in text or 'переключател' in text or 'кнопк' in text:
            return 'Выключатели', series or ''
        if 'влагозащ' in text or 'plexo' in text:
            return 'Влагозащищённые изделия', series or ''
        return 'Серии и аксессуары', series or ''

    if root == 'Электрика':
        if any(x in text for x in ['автоматические выключатели', 'автомат', 'tx³', 'dx³', 'rx³']):
            return 'Автоматы и защита', 'Автоматические выключатели'
        if 'узо' in text or 'авдт' in text or 'диф' in text or 'плавк' in text:
            return 'Автоматы и защита', 'УЗО и дифавтоматы'
        if 'контактор' in text:
            return 'Коммутация и контакторы', 'Контакторы'
        if 'реле' in text or 'таймер' in text:
            return 'Реле и таймеры', ''
        if 'хомут' in text or 'colring' in text:
            return 'Монтажные аксессуары', ''
        if 'клемм' in text or 'шин' in text or 'viking' in text:
            return 'Клеммы и шины', ''
        if 'счетчик' in text or 'измеритель' in text or 'трансформатор тока' in text:
            return 'Измерение и учёт', ''
        if 'табличк' in text or 'x-light' in text:
            return 'Сигнальные и сервисные аксессуары', ''
        if 'узип' in text or 'перенапряж' in text:
            return 'Защита от перенапряжения', ''
        if 'трансформатор управления' in text:
            return 'Трансформаторы и питание', ''
        return 'Модульное оборудование', ''

    if root == 'Щиты и шкафы':
        if 'xl³' in text:
            return 'Распределительные шкафы', 'Legrand XL³'
        if 'practibox' in text or 'plexo³' in text or 'atlantic' in text:
            return 'Щиты для модульного оборудования', ''
        if 'шкаф' in text:
            return 'Распределительные шкафы', ''
        if 'щит' in text or 'бокс' in text:
            return 'Щиты и боксы', ''
        return 'Аксессуары для щитов', ''

    if root == 'Кабельные системы':
        if 'напольные кабель' in text:
            return 'Напольные кабель-каналы', ''
        if 'мини-канал' in text:
            return 'Мини-каналы', ''
        if 'кабель-канал' in text or 'dlp' in text or 'metra' in text:
            return 'Кабель-каналы', ''
        if 'лотк' in text or 'cablofil' in text:
            return 'Кабельные лотки', ''
        if 'коробк' in text:
            return 'Монтажные коробки', ''
        if 'блок' in text:
            return 'Коробки и блоки', ''
        if 'кабель' in text or 'провод' in text:
            return 'Кабели и провода', ''
        return 'Монтаж и аксессуары', ''

    if root == 'Освещение':
        if 'бра' in text:
            return 'Настенные светильники', ''
        if 'лампоч' in text or 'ламп' in text:
            return 'Лампы', ''
        if 'подвес' in text or 'люстр' in text:
            return 'Декоративное освещение', ''
        return 'Светильники и освещение', ''

    if root == 'Электрическое отопление':
        if 'терморегулятор' in text or 'термостат' in text:
            return 'Термостаты и регуляторы', ''
        if 'мат' in text:
            return 'Нагревательные маты', ''
        if 'кабел' in text:
            return 'Нагревательные кабели', ''
        if 'конвектор' in text or 'airelec' in text:
            return 'Электроконвекторы и панели', ''
        return 'Аксессуары электрического отопления', ''

    if root == 'Водяное отопление и котельная':
        if 'котел' in text:
            return 'Котлы', ''
        if 'горелк' in text:
            return 'Горелки', ''
        if 'радиатор' in text:
            return 'Радиаторы', ''
        if 'конвектор' in text:
            return 'Конвекторы', ''
        if 'коллектор' in text:
            return 'Коллекторы', ''
        if 'термоклап' in text or 'термоголов' in text:
            return 'Термоклапаны и термоголовки', ''
        if 'тепл' in text and 'пол' in text:
            return 'Водяной тёплый пол', ''
        return 'Отопление и котельная', ''

    if root == 'HVAC и охлаждение':
        if 'фанкойл' in text:
            return 'Фанкойлы', ''
        if 'теплообменник' in text:
            return 'Теплообменники', ''
        if 'кондиционир' in text:
            return 'Кондиционирование', ''
        if 'привод' in text or 'ab-qm' in text:
            return 'Клапаны и приводы HVAC', ''
        if 'датчик' in text or 'контроллер' in text:
            return 'Контроллеры и датчики HVAC', ''
        return 'HVAC оборудование', ''

    if root == 'Трубопроводная арматура и гидравлика':
        if 'фитинг' in text or 'металлопласт' in text:
            return 'Фитинги', ''
        if 'запорная арматура' in text or 'кран' in text or 'клапан' in text:
            return 'Запорная и регулирующая арматура', ''
        if 'насос' in text:
            return 'Насосы', ''
        if 'редуктор давления' in text or 'регулятор давления' in text:
            return 'Регуляторы давления', ''
        if 'бак' in text:
            return 'Баки и гидроаккумуляторы', ''
        return 'Арматура и гидравлика', ''

    if root == 'Силовое оборудование и UPS':
        if 'ups' in text or 'ибп' in text or brand.startswith('APC'):
            return 'UPS и ИБП', ''
        if any(x in text for x in ['dpx', 'drx', 'dmx', 'dcx', 'vistop', 'разъединител']):
            return 'Силовая коммутация', ''
        if 'p17' in text or 'промышленн' in text:
            return 'Промышленное силовое оборудование', ''
        if 'стабилизатор' in text or 'батаре' in text:
            return 'Стабилизаторы и батареи', ''
        return 'Силовое оборудование', ''

    if root == 'Автоматика и управление':
        if 'контроллер' in text or 'плата' in text:
            return 'Контроллеры и платы', ''
        if 'плавк' in text:
            return 'Защита и плавкие элементы', ''
        if 'реле' in text or 'таймер' in text:
            return 'Реле и таймеры', ''
        if 'кнопочный пост' in text or 'osmoz' in text:
            return 'Посты управления', ''
        if 'датчик' in text or 'индикатор' in text:
            return 'Датчики и индикаторы', ''
        if 'преобразователь частоты' in text:
            return 'Приводы и преобразователи', ''
        return 'Автоматика и управление', ''

    if root == 'Запчасти и сервис':
        if 'котл' in text or 'горелк' in text:
            return 'Запчасти для котлов и горелок', brand
        if 'вентилятор' in text:
            return 'Вентиляторы и сервисные компоненты', brand
        if 'плата' in text:
            return 'Платы управления', brand
        return 'Запчасти и сервисные компоненты', brand

    if root == 'Акции':
        return 'Акционные товары', ''

    return '', ''

def decide_root(name, brand, cats, short_desc, desc):
    text = slug_text(name, brand, *cats, strip_html(short_desc), strip_html(desc)).lower()
    promo = any(is_garbage(c) and normalize_space(c).lower() == 'специальные предложения' for c in cats)
    filtered = filter_categories(cats)
    ftext = slug_text(name, brand, *filtered, strip_html(short_desc), strip_html(desc)).lower()

    if any(x in ftext for x in ['запчаст', 'сервис']) or brand in {'Riello (Italy)', 'Beretta (Italy)', 'Baltur (Italy)'} and any(x in ftext for x in ['электрод', 'вентилятор', 'кран подпитки', 'плата']):
        return 'Запчасти и сервис', promo, filtered
    if any(x in ftext for x in ['табличк', 'x-light']):
        return 'Освещение', promo, filtered
    if any(x in ftext for x in ['коробка', 'монтажная коробка']) and ('plexo' in ftext or 'ip 55' in ftext or 'ip55' in ftext):
        return 'Розетки и выключатели', promo, filtered
    if any(x in ftext for x in ['звонок', 'розетка', 'выключател', 'переключател', 'диммер', 'rj45', 'usb', 'tv', 'электроустановочные изделия', 'arteor', 'celiane', 'suno', 'niloe', 'mosaic', 'mallia', 'cariva', 'plexo', 'inspiria', 'valena']):
        return 'Розетки и выключатели', promo, filtered
    if any(x in ftext for x in ['кнопочный пост', 'osmoz', 'контроллер', 'реле', 'таймер', 'датчик', 'кип', 'автоматика', 'индикатор', 'преобразователи частоты', 'платы управления', 'плавкие вставки']):
        return 'Автоматика и управление', promo, filtered
    if any(x in ftext for x in ['ups', 'ибп']) or brand in {'APC (USA)', 'Bastion (Russia)'}:
        return 'Силовое оборудование и UPS', promo, filtered
    if any(x in ftext for x in ['dpx', 'drx', 'dmx', 'dcx', 'vistop', 'воздушные автоматические выключатели', 'промышленное силовое электрическое оборудование']):
        return 'Силовое оборудование и UPS', promo, filtered
    if any(x in ftext for x in ['фанкойл', 'кондиционирования воздуха', 'система кондиционирования воздуха', 'теплообменник', 'ab-qm', 'hvac']):
        return 'HVAC и охлаждение', promo, filtered
    if any(x in ftext for x in ['котел', 'котельное оборудование', 'горелк', 'радиатор', 'конвектор', 'водяное отопление', 'термоклап', 'термоголов', 'водяные теплые полы', 'внутрипольные конвекторы']):
        return 'Водяное отопление и котельная', promo, filtered
    if any(x in ftext for x in ['фитинг', 'водопроводная и запорная арматура', 'запорная арматура', 'кран', 'насос', 'гидравл', 'металлопласт', 'редуктор давления', 'регулирующие проходные', 'балансировочные клапаны', 'обратные клапаны']):
        return 'Трубопроводная арматура и гидравлика', promo, filtered
    if any(x in ftext for x in ['devi', 'fenix', 'airelec', 'нагревательные электрические маты', 'нагревательные кабели', 'терморегулятор', 'электрическое отопление', 'теплый пол']) and 'водяной' not in ftext:
        return 'Электрическое отопление', promo, filtered
    if any(x in ftext for x in ['освещение', 'светиль', 'бра', 'лампоч', 'люстр', 'ideal lux', 'massive', 'philips']):
        return 'Освещение', promo, filtered
    if any(x in ftext for x in ['кабель-канал', 'кабельные системы', 'проволочные кабельные лотки', 'кабельные лотки', 'кабели и провода', 'провод', 'кабель ', 'dlp', 'metra', 'cablofil', 'мини-каналы', 'напольные кабель-каналы']):
        return 'Кабельные системы', promo, filtered
    if any(x in ftext for x in ['щит', 'шкаф', 'practibox', 'plexo³', 'xl³', 'atlantic ip66', 'электрические щиты и шкафы']):
        return 'Щиты и шкафы', promo, filtered
    if any(x in ftext for x in ['рамки', 'механизмы']):
        return 'Розетки и выключатели', promo, filtered
    if any(x in ftext for x in ['автоматические выключатели', 'узо', 'авдт', 'счетчик', 'клемм', 'шин', 'модульное оборудование', 'трансформатор тока', 'трансформаторы управления', 'geya']):
        return 'Электрика', promo, filtered
    if promo:
        return 'Акции', promo, filtered
    return 'Электрика', promo, filtered

def parse_features(raw: str) -> str:
    raw = clean(raw)
    if not raw or ':' not in raw:
        return ''
    parts = [p.strip() for p in raw.split(',') if p.strip()]
    feats = []
    for idx, part in enumerate(parts, start=1):
        seg = [s.strip() for s in part.split(':')]
        if len(seg) >= 2 and seg[0] and seg[1]:
            feats.append({
                'feature_name': seg[0],
                'feature_value': seg[1],
                'feature_unit': '',
                'sort_order': idx,
            })
    return json.dumps(feats, ensure_ascii=False) if feats else ''

by_sku = OrderedDict()
report = {
    'source_rows': 0,
    'skipped_no_sku': 0,
    'replaced_duplicate_sku_rows': 0,
    'root_counts': Counter(),
    'l2_counts': Counter(),
    'brand_counts': Counter(),
    'promo_candidates': 0,
    'review_samples': [],
}
seen_skus = set()

with SRC.open(newline='', encoding='utf-8', errors='replace') as f:
    r = csv.reader(f, delimiter=';')
    next(r)
    for row in r:
        report['source_rows'] += 1
        if not row:
            continue
        row = [clean(x) for x in row]
        if len(row) < 31:
            continue
        sku = clean(row[12])
        if not sku:
            report['skipped_no_sku'] += 1
            continue
        if sku in seen_skus:
            report['replaced_duplicate_sku_rows'] += 1
        seen_skus.add(sku)
        name = clean(row[2])
        raw_cats = [normalize_space(c) for c in clean(row[3]).replace('\r', '').replace('\n', ',').split(',') if normalize_space(c)]
        short_desc = clean(row[29]) if len(row) > 29 else ''
        desc = ';'.join(row[30:-26]).strip() if len(row) > 56 else (clean(row[30]) if len(row) > 30 else '')
        brand = infer_brand(name, raw_cats, short_desc, desc, clean(row[15]) if len(row) > 15 else '')
        root, promo, filtered_cats = decide_root(name, brand, raw_cats, short_desc, desc)
        series = detect_series(filtered_cats, name, brand)
        l2, l3 = standard_l2_l3(root, filtered_cats, name, brand, series)
        if not l2:
            l2 = filtered_cats[0] if filtered_cats else 'Прочее'
        if not l3:
            candidates = [c for c in filtered_cats if c not in {root, l2, series, brand} and not c.startswith('Legrand серия ')]
            l3 = candidates[0] if candidates else ''
        image_blob = clean(row[-15]) if len(row) >= 15 else ''
        images = [u.strip() for u in image_blob.split(',') if u.strip().startswith('http')]
        price = clean(row[-2]) if len(row) >= 2 and re.fullmatch(r'-?\d+(?:\.\d+)?', clean(row[-2])) else clean(row[4])
        qty = clean(row[23]) if len(row) > 23 else '0'
        active = 'true' if clean(row[1]) in {'1', 'true', 'yes'} else 'false'
        rec = {
            'sku': sku,
            'name_ru': name,
            'name_hy': '',
            'name_en': '',
            'brand': brand,
            'series': series,
            'category_level_1': root,
            'category_level_2': l2,
            'category_level_3': l3,
            'price_amd': price or '0',
            'currency': 'AMD',
            'unit': 'шт',
            'stock_komitas': qty or '0',
            'stock_araratyan': '0',
            'stock_gnuni': '0',
            'stock_nairi_zaryan': '0',
            'stock_araratyan_90_30': '0',
            'short_description_ru': short_desc,
            'description_ru': desc,
            'features_json': parse_features(row[-13] if len(row) >= 13 else ''),
            'image_1': images[0] if len(images) > 0 else '',
            'image_2': images[1] if len(images) > 1 else '',
            'image_3': images[2] if len(images) > 2 else '',
            'document_1_name': '',
            'document_1_type': '',
            'document_1_url': '',
            'document_1_language': 'ru',
            'active': active,
        }
        by_sku[sku] = rec
        report['root_counts'][root] += 1
        report['l2_counts'][f'{root} -> {l2}'] += 1
        report['brand_counts'][brand] += 1
        if promo:
            report['promo_candidates'] += 1
        if len(report['review_samples']) < 40 and (is_garbage(raw_cats[0]) if raw_cats else False or root == 'Электрика' and not filtered_cats):
            report['review_samples'].append({
                'sku': sku,
                'name_ru': name,
                'raw_categories': raw_cats,
                'mapped_root': root,
                'mapped_l2': l2,
                'mapped_l3': l3,
            })

with OUT.open('w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=FIELDNAMES)
    w.writeheader()
    w.writerows(by_sku.values())

report_out = {
    'source_rows': report['source_rows'],
    'output_unique_rows': len(by_sku),
    'skipped_no_sku': report['skipped_no_sku'],
    'replaced_duplicate_sku_rows': report['replaced_duplicate_sku_rows'],
    'promo_candidates': report['promo_candidates'],
    'root_counts': dict(report['root_counts'].most_common()),
    'top_l2_counts': dict(report['l2_counts'].most_common(80)),
    'top_brands': dict(report['brand_counts'].most_common(40)),
    'review_samples': report['review_samples'],
}
REPORT.write_text(json.dumps(report_out, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'output': str(OUT), 'report': str(REPORT), 'rows': len(by_sku)}, ensure_ascii=False, indent=2))
