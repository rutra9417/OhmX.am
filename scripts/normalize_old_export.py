#!/usr/bin/env python3
import csv
import json
import os
import re
import sys
from collections import Counter
from html import unescape

OUTPUT_HEADERS = [
    'sku','name_ru','name_hy','name_en','brand','series','category_level_1','category_level_2','category_level_3',
    'price_amd','currency','unit','stock_komitas','stock_araratyan','stock_gnuni','stock_nairi_zaryan','stock_araratyan_90_30',
    'short_description_ru','description_ru','features_json','image_1','image_2','image_3','document_1_name','document_1_type','document_1_url','document_1_language','active'
]

SERIES_KEYWORDS = [
    'Arteor', 'Valena', 'Mosaic', 'Niloe', 'Suno', 'Celiane', 'Plexo', 'Quteo', 'Forix', 'Mallia'
]

ROOTS = {
    'electrics_panels': 'Электрика и щитовое оборудование',
    'switches': 'Розетки и выключатели',
    'cable': 'Кабель, кабель-каналы и монтаж',
    'lighting': 'Освещение',
    'electric_heating': 'Электрическое отопление',
    'water_heating': 'Водяное отопление и котельная',
    'hvac': 'HVAC и теплоснабжение',
    'hydraulics': 'Водоснабжение, насосы и гидравлика',
    'ups': 'ИБП, стабилизаторы и защита питания',
    'automation': 'Автоматика, реле и управление',
    'spares': 'Запчасти и сервисные компоненты',
    'promo': 'Акции',
}

TAG_RE = re.compile(r'<[^>]+>')
SPACE_RE = re.compile(r'\s+')


def clean_text(value: str) -> str:
    value = unescape(value or '')
    value = value.replace('<br />', '\n').replace('<br/>', '\n').replace('<br>', '\n')
    value = value.replace('</p>', '\n').replace('</tr>', '\n').replace('</td>', ' | ')
    value = TAG_RE.sub(' ', value)
    value = value.replace('\xa0', ' ')
    value = SPACE_RE.sub(' ', value).strip()
    return value


def normalize_brand(value: str) -> str:
    value = (value or '').strip()
    if not value or value == '0':
        return ''
    value = re.sub(r'\s*\([^)]*\)\s*$', '', value).strip()
    replacements = {
        'Thermostats': 'Thermostats',
        'Geya': 'GEYA',
        'JSL Electro': 'JSL Electro',
    }
    value = replacements.get(value, value)
    lowered = value.lower()
    bad_fragments = ['котлы', 'радиаторы', 'решетк', 'водяное', 'специальные предложения', 'action']
    if ',' in value or any(fragment in lowered for fragment in bad_fragments):
        return ''
    if re.fullmatch(r'(dc\s*\d+v|ac\s*\d+v)', lowered):
        return ''
    return value


def detect_brand_from_name(name: str) -> str:
    parts = [p.strip() for p in name.split(' - ') if p.strip()]
    banned = {'blue', 'brown', 'black', 'grey', 'green/yellow', '10 метров', '20 метров', '5 метров', 'серый', 'белый', 'черный'}
    best = ''
    best_score = -1
    for part in parts[1:]:
        p = part.strip()
        pl = p.lower()
        if pl in banned:
            continue
        if re.fullmatch(r'[\d\sxX/+.,()%-]+', p):
            continue
        if len(p) <= 2:
            continue
        letters = len(re.findall(r'[A-Za-zА-Яа-я]', p))
        digits = len(re.findall(r'\d', p))
        score = letters * 2 - digits * 2
        if ' ' in p:
            score += 2
        if any(ch in p for ch in ['/', 'x', 'X']) and digits:
            score -= 3
        if re.search(r'\b(cable|lighting|calpeda|lena|longwell|danfoss|legrand|riello|emmeti|beretta|devi|fenix|geya|tecofi|baltur)\b', pl):
            score += 10
        if score > best_score:
            best = p
            best_score = score
    if best and best_score > 0:
        normalized = normalize_brand(best)
        return normalized or 'Без бренда'
    return 'Без бренда'


def detect_series(name: str, categories_raw: str) -> str:
    hay = f'{name} | {categories_raw}'
    for keyword in SERIES_KEYWORDS:
        match = re.search(rf'\b({re.escape(keyword)}(?:\s+[A-Za-z0-9/+.-]+){{0,3}})\b', hay, re.IGNORECASE)
        if match:
            return match.group(1).strip()
    return ''


def is_numberish(value: str) -> bool:
    raw = (value or '').strip()
    if not raw:
        return False
    raw = raw.replace(' ', '').replace(',', '.')
    try:
        float(raw)
        return True
    except Exception:
        return False


def pick_first_image(value: str) -> str:
    if not value:
        return ''
    parts = [p.strip() for p in value.split(',') if p.strip()]
    for part in parts or [value.strip()]:
        if part.startswith('http://') or part.startswith('https://'):
            return part
    return ''


def to_number(value: str) -> str:
    raw = (value or '').strip()
    if not raw:
        return ''
    raw = raw.replace(' ', '').replace(',', '.')
    try:
        num = float(raw)
        if num.is_integer():
            return str(int(num))
        return str(num)
    except Exception:
        return raw


def contains_any(text: str, needles) -> bool:
    return any(n in text for n in needles)


def infer_categories(name: str, brand: str, categories_raw: str):
    text = ' | '.join(filter(None, [name, brand, categories_raw])).lower()
    first_token = (categories_raw.split(',')[0].strip() if categories_raw else '').strip()
    series = detect_series(name, categories_raw)

    if contains_any(text, ['запчасти', 'электроды', 'вентилятор']) or ('riello' in text and 'кот' not in text and 'горел' not in text and 'радиатор' not in text):
        l2 = 'Запчасти для котлов'
        if contains_any(text, ['горел']):
            l2 = 'Запчасти для горелок'
        elif contains_any(text, ['насос']):
            l2 = 'Запчасти для насосов'
        elif contains_any(text, ['плат', 'контроллер']):
            l2 = 'Платы управления'
        elif contains_any(text, ['hvac', 'фанкойл', 'кондиц']):
            l2 = 'Запчасти для HVAC'
        return ROOTS['spares'], l2, ''

    if contains_any(text, ['ups', 'ибп', 'apc', 'стабилизатор', 'pdu', 'защита питания']):
        l2 = 'UPS / ИБП'
        if contains_any(text, ['стабилизатор']):
            l2 = 'Стабилизаторы'
        elif contains_any(text, ['pdu']):
            l2 = 'PDU'
        elif contains_any(text, ['батаре', 'battery']):
            l2 = 'Батареи'
        return ROOTS['ups'], l2, ''

    if contains_any(text, ['автоматик', 'контрольно-измерительные', 'привод', 'контроллер', 'таймер', 'реле', 'платы управления', 'преобразователи частоты', 'vlt micro drive', 'vlt']) :
        l2 = 'Контроллеры'
        if contains_any(text, ['реле']):
            l2 = 'Реле'
        elif contains_any(text, ['таймер']):
            l2 = 'Таймеры'
        elif contains_any(text, ['датчик']):
            l2 = 'Датчики'
        elif contains_any(text, ['привод']):
            l2 = 'Приводы'
        elif contains_any(text, ['термостат', 'терморегулятор']):
            l2 = 'Термостаты'
        elif contains_any(text, ['плат']):
            l2 = 'Контроллеры'
        return ROOTS['automation'], l2, ''

    if contains_any(text, ['электрического отопления', 'devi', 'fenix', 'нагрев', 'терморегулятор', 'тёпл', 'теплый пол электр']) and not contains_any(text, ['водяные теплые полы']):
        l2 = 'Нагревательные кабели'
        if contains_any(text, ['мат']):
            l2 = 'Нагревательные маты'
        elif contains_any(text, ['термостат', 'терморегулятор']):
            l2 = 'Термостаты'
        elif contains_any(text, ['датчик']):
            l2 = 'Датчики пола'
        elif contains_any(text, ['конвектор', 'панел']):
            l2 = 'Конвекторы и панели'
        return ROOTS['electric_heating'], l2, ''

    if contains_any(text, ['фанкойл', 'кондиционирования', 'кондиц', 'теплоснабжения и охлаждения', 'теплообменник', 'балансировоч', 'седельн', 'редукторные электроприводы', 'регулирующие проходные', '3-х ходовые клапаны', 'холодильное оборудование']):
        l2 = 'Клапаны'
        if contains_any(text, ['фанкойл']):
            l2 = 'Фанкойлы'
        elif contains_any(text, ['теплообменник']):
            l2 = 'Теплообменники'
        elif contains_any(text, ['кондиц']):
            l2 = 'Кондиционирование'
        elif contains_any(text, ['компрессор']):
            l2 = 'Компрессоры'
        elif contains_any(text, ['привод']):
            l2 = 'Клапаны'
        return ROOTS['hvac'], l2, ''

    if contains_any(text, ['водяное отопление', 'котельное', 'котлы', 'горел', 'радиатор', 'коллектор', 'насосные группы', 'термоклапан', 'термоголов', 'тёплый пол', 'теплые полы', 'бойлеры-аккумуляторы', 'баки для воды']):
        l2 = 'Котлы'
        if contains_any(text, ['коллектор']):
            l2 = 'Коллекторы'
        elif contains_any(text, ['насосные группы']):
            l2 = 'Насосные группы'
        elif contains_any(text, ['клапан', 'термоклапан', 'термоголов']):
            l2 = 'Клапаны'
        elif contains_any(text, ['горел']):
            l2 = 'Горелки'
        elif contains_any(text, ['конвектор']):
            l2 = 'Конвекторы'
        elif contains_any(text, ['бак']):
            l2 = 'Расширительные баки'
        elif contains_any(text, ['радиатор']):
            l2 = 'Радиаторы'
        return ROOTS['water_heating'], l2, ''

    if contains_any(text, ['водопроводная и запорная арматура', 'фитинг', 'насосы', 'циркуляционные насосы', 'металлопластиковые трубы', 'запорная арматура', 'балансировочные клапаны']) and not contains_any(text, ['система теплоснабжения и охлаждения']):
        l2 = 'Фитинги'
        if contains_any(text, ['циркуляционные насосы']):
            l2 = 'Циркуляционные насосы'
        elif contains_any(text, ['насос']):
            l2 = 'Насосы'
        elif contains_any(text, ['клапан', 'арматур']):
            l2 = 'Клапаны'
        elif contains_any(text, ['фильтр']):
            l2 = 'Фильтры'
        return ROOTS['hydraulics'], l2, ''

    if contains_any(text, ['системы кабель-каналов', 'кабель-канал', 'мини-каналы', 'напольные кабель-каналы', 'лотк', 'кабел', 'провод', 'монтажное оборудование', 'промышленные разъемы', 'коробк']) and not contains_any(text, ['электроустановочные изделия']):
        l2 = 'Кабель'
        if contains_any(text, ['кабель-канал', 'мини-каналы', 'напольные кабель-каналы']):
            l2 = 'Кабель-каналы'
        elif contains_any(text, ['лотк']):
            l2 = 'Проволочные лотки'
        elif contains_any(text, ['коробк']):
            l2 = 'Монтажные коробки'
        elif contains_any(text, ['гофр', 'труб']):
            l2 = 'Гофра / трубы'
        elif contains_any(text, ['креп']):
            l2 = 'Крепёж'
        return ROOTS['cable'], l2, ''

    if contains_any(text, ['освещение', 'светиль', 'ideal lux', 'massive', 'домашнее освещение', 'офисное и промышленное освещение']):
        l2 = 'Светильники'
        if contains_any(text, ['домашнее освещение']):
            l2 = 'Домашнее освещение'
        elif contains_any(text, ['офисное и промышленное освещение']):
            l2 = 'Офисное и промышленное освещение'
        return ROOTS['lighting'], l2, ''

    if contains_any(text, ['электроустановочные изделия', 'mosaic', 'valena', 'arteor', 'niloe', 'suno', 'celiane', 'plexo', 'quteo', 'forix', 'mallia']):
        l2 = 'Механизмы'
        if contains_any(text, ['рамк']):
            l2 = 'Рамки'
        elif contains_any(text, ['розетк']):
            l2 = 'Розетки'
        elif contains_any(text, ['выключател']):
            l2 = 'Выключатели'
        elif contains_any(text, ['диммер']):
            l2 = 'Диммеры'
        elif contains_any(text, ['rj45', 'tv', 'usb']):
            l2 = 'RJ45 / TV / USB'
        elif contains_any(text, ['ip 55', 'ip 66', 'plexo', 'влагозащищ']):
            l2 = 'Влагозащищённые изделия'
        return ROOTS['switches'], l2, series

    if contains_any(text, ['автоматические выключатели', 'узо', 'авдт', 'диф', 'dpx', 'drx', 'tx³', 'tx3', 'dx³', 'dx3', 'rx³', 'rx3', 'контактор', 'разъединител', 'клемм', 'перенапряж', 'щит', 'шкаф', 'practibox', 'xl³', 'xl3', 'vistop', 'geya']):
        l2 = 'Автоматические выключатели'
        if contains_any(text, ['узо', 'вдт']):
            l2 = 'УЗО'
        elif contains_any(text, ['авдт', 'диф']):
            l2 = 'Дифавтоматы'
        elif contains_any(text, ['щит', 'шкаф', 'practibox', 'xl³', 'xl3']):
            l2 = 'Щиты и боксы'
        elif contains_any(text, ['контактор']):
            l2 = 'Контакторы'
        elif contains_any(text, ['реле']):
            l2 = 'Реле'
        elif contains_any(text, ['клемм', 'шины', 'блоки']):
            l2 = 'Клеммы'
        elif contains_any(text, ['перенапряж']):
            l2 = 'Защита от перенапряжения'
        return ROOTS['electrics_panels'], l2, ''

    # fallback by brand / first token
    if 'legrand' in text or 'geya' in text or 'jsl electro' in text:
        return ROOTS['electrics_panels'], 'Автоматические выключатели', ''

    if contains_any(text, ['специальные предложения']):
        return ROOTS['promo'], 'Спецпредложения', ''

    return '', first_token[:120], ''


def main():
    if len(sys.argv) < 3:
        print('Usage: normalize_old_export.py <input.csv> <output.csv> [report.json]', file=sys.stderr)
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2]
    report_path = sys.argv[3] if len(sys.argv) > 3 else os.path.splitext(output_path)[0] + '.report.json'

    rows_out = []
    summary = Counter()
    unmapped = Counter()
    l1_counts = Counter()
    l2_counts = Counter()

    with open(input_path, newline='', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f, delimiter=';')
        for row in reader:
            name = (row.get('Имя') or '').strip()
            sku = (row.get('Reference #') or '').strip() or f"legacy-{(row.get('ID') or '').strip()}"
            brand = normalize_brand(row.get('Производитель') or row.get('Supplier') or '') or detect_brand_from_name(name)
            categories_raw = (row.get('Categories (x,y,z...)') or '').strip()
            l1, l2, l3 = infer_categories(name, brand, categories_raw)
            if not l1:
                unmapped[categories_raw or '[empty]'] += 1
                summary['unmapped'] += 1
            else:
                l1_counts[l1] += 1
                if l2:
                    l2_counts[f'{l1} > {l2}'] += 1

            candidate_prices = [
                (row.get('Price tax included') or '').strip(),
                (row.get('Price tax excluded') or '').strip(),
                (row.get('Оптовая цена') or '').strip(),
            ]
            price = next((p for p in candidate_prices if is_numberish(p)), candidate_prices[1] if len(candidate_prices) > 1 else '')
            qty = to_number(row.get('Количество') or '')
            image = pick_first_image(row.get('Image URLs (x,y,z...)') or '')
            short_desc = clean_text(row.get('Короткое описание') or '')
            desc = clean_text(row.get('Описание') or '')
            if not short_desc and desc:
                short_desc = desc[:300]

            out = {
                'sku': sku,
                'name_ru': name,
                'name_hy': '',
                'name_en': '',
                'brand': brand,
                'series': l3 if l1 == ROOTS['switches'] else detect_series(name, categories_raw),
                'category_level_1': l1,
                'category_level_2': l2,
                'category_level_3': '',
                'price_amd': to_number(price),
                'currency': 'AMD',
                'unit': 'шт',
                'stock_komitas': qty,
                'stock_araratyan': '',
                'stock_gnuni': '',
                'stock_nairi_zaryan': '',
                'stock_araratyan_90_30': '',
                'short_description_ru': short_desc,
                'description_ru': desc,
                'features_json': '',
                'image_1': image,
                'image_2': '',
                'image_3': '',
                'document_1_name': '',
                'document_1_type': '',
                'document_1_url': '',
                'document_1_language': 'ru',
                'active': 'true' if (row.get('Active (0/1)') or '').strip() == '1' else 'false',
            }
            rows_out.append(out)
            summary['rows'] += 1
            if sku.startswith('legacy-'):
                summary['generated_sku'] += 1
            if image:
                summary['with_image'] += 1
            if brand:
                summary['with_brand'] += 1
            if out['active'] == 'true':
                summary['active'] += 1

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=OUTPUT_HEADERS)
        writer.writeheader()
        writer.writerows(rows_out)

    report = {
        'input': input_path,
        'output': output_path,
        'totalRows': summary['rows'],
        'activeRows': summary['active'],
        'generatedSkuCount': summary['generated_sku'],
        'withImageCount': summary['with_image'],
        'withBrandCount': summary['with_brand'],
        'unmappedCount': summary['unmapped'],
        'topCategoryLevel1': l1_counts.most_common(20),
        'topCategoryLevel2': l2_counts.most_common(40),
        'topUnmappedSourceCategories': unmapped.most_common(80),
    }

    os.makedirs(os.path.dirname(report_path), exist_ok=True)
    with open(report_path, 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
        f.write('\n')

    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
