import { Router } from 'express';
import { db } from '../db.js';
import nodemailer from 'nodemailer';
import {
  DEFAULT_WARM_FLOOR_SETTINGS,
  applyVariantRoles,
  calculateCableCandidate,
  calculateMatCandidate,
  calculateWarmFloorBase,
  normalizeWarmFloorInput,
  type WarmFloorCandidate,
  type WarmFloorCatalogProduct,
  type WarmFloorSettings,
} from '../utils/warmFloorCalculator.js';
import { warmFloorProductRows } from '../utils/warmFloorProducts.js';

const router = Router();

type CalculationMode = 'cooling' | 'heating';
type AvailabilityStatus = 'in_stock' | 'low_stock' | 'preorder' | 'unavailable';
type EnergySource = 'gas' | 'electric';
type SystemType = 'gas_boiler' | 'electric_boiler' | 'heat_pump' | 'electric_convector' | 'floor_heating' | 'infrared_heating';
type HeatingType = 'water' | 'electric';

type CalculatorOption = {
  key: string;
  label: string;
  coefficient: number;
  modes: CalculationMode[];
};

const tools = [
  {
    slug: 'ai-engineering-selector',
    name: 'ИИ-инженерный подбор оборудования',
    description: 'Подбор отопления, охлаждения, тёплого пола, котлов, конвекторов и сопутствующих товаров через диалог с ИИ.',
    cta: 'Открыть ИИ-подбор',
    href: '/tools/ai-engineering-selector',
  },
  {
    slug: 'power-calculator',
    name: 'Калькулятор мощности охлаждения/отопления',
    description: 'Предварительный расчёт требуемой мощности в кВт и подбор реальных товаров OhmX.am по наличию.',
    cta: 'Открыть калькулятор',
    href: '/tools/power-calculator',
  },
  { slug: 'warm-floor', name: 'Подбор электрического тёплого пола', description: 'Wizard-flow для кабелей, матов, монтажной ленты, терморегуляторов и аксессуаров.', href: '/tools/warm-floor', cta: 'Открыть калькулятор' },
];

const calculatorOptions: CalculatorOption[] = [
  { key: 'sunny_side', label: 'Солнечная сторона / много окон', coefficient: 0.15, modes: ['cooling'] },
  { key: 'kitchen_heat', label: 'Кухня или помещение с тепловыделением', coefficient: 0.20, modes: ['cooling'] },
  { key: 'many_people', label: 'Много людей в помещении', coefficient: 0.10, modes: ['cooling'] },
  { key: 'top_floor_poor_insulation', label: 'Последний этаж / плохо утеплённое помещение', coefficient: 0.20, modes: ['cooling'] },
  { key: 'power_reserve', label: 'Нужен запас мощности', coefficient: 0.10, modes: ['cooling', 'heating'] },
  { key: 'poor_insulation', label: 'Плохо утеплённое помещение', coefficient: 0.20, modes: ['heating'] },
  { key: 'corner_room', label: 'Угловая комната', coefficient: 0.10, modes: ['heating'] },
  { key: 'first_last_floor', label: 'Первый/последний этаж', coefficient: 0.10, modes: ['heating'] },
  { key: 'large_windows', label: 'Большие окна', coefficient: 0.15, modes: ['heating'] },
];

const coolingRanges = [
  { max: 2.1, label: 'до 2.1 кВт', minKw: 0, maxKw: 2.1 },
  { max: 2.6, label: '2.1–2.6 кВт', minKw: 2.1, maxKw: 2.6 },
  { max: 3.5, label: '2.6–3.5 кВт', minKw: 2.6, maxKw: 3.5 },
  { max: 5.0, label: '3.5–5.0 кВт', minKw: 3.5, maxKw: 5.0 },
  { max: 7.0, label: '5.0–7.0 кВт', minKw: 5.0, maxKw: 7.0 },
  { max: Infinity, label: 'выше 7.0 кВт', minKw: 7.0, maxKw: null },
];

const heatingRanges = [
  { max: 1.5, label: 'до 1.5 кВт', minKw: 0, maxKw: 1.5 },
  { max: 2.0, label: '1.5–2.0 кВт', minKw: 1.5, maxKw: 2.0 },
  { max: 3.0, label: '2.0–3.0 кВт', minKw: 2.0, maxKw: 3.0 },
  { max: 5.0, label: '3.0–5.0 кВт', minKw: 3.0, maxKw: 5.0 },
  { max: 7.0, label: '5.0–7.0 кВт', minKw: 5.0, maxKw: 7.0 },
  { max: Infinity, label: 'выше 7.0 кВт', minKw: 7.0, maxKw: null },
];

function cleanText(value: unknown) {
  return String(value || '').toLowerCase().replace(/ё/g, 'е');
}

function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function standardRange(mode: CalculationMode, requiredPowerKw: number) {
  const ranges = mode === 'cooling' ? coolingRanges : heatingRanges;
  return ranges.find((range) => requiredPowerKw <= range.max) || ranges[ranges.length - 1];
}

function normalizeAvailability(rawStatus: unknown, availableQuantity: number): AvailabilityStatus {
  const raw = cleanText(rawStatus).replace(/[-\s]+/g, '_');
  if (['in_stock', 'low_stock', 'preorder', 'unavailable'].includes(raw)) return raw as AvailabilityStatus;
  if (raw.includes('заказ') || raw.includes('preorder')) return 'preorder';
  if (raw.includes('нет') || raw.includes('unavailable')) return 'unavailable';
  if (availableQuantity > 2) return 'in_stock';
  if (availableQuantity > 0) return 'low_stock';
  return 'preorder';
}

function availabilityRank(status: AvailabilityStatus) {
  if (status === 'in_stock') return 0;
  if (status === 'low_stock') return 1;
  if (status === 'preorder') return 2;
  return 99;
}

function parsePowerKw(row: any, mode: CalculationMode): number | null {
  const explicit = Number(mode === 'cooling' ? row.cooling_power_kw : row.heating_power_kw);
  if (Number.isFinite(explicit) && explicit > 0) return round2(explicit);
  const text = cleanText([row.name_ru, row.short_description_ru, row.description_ru, row.feature_text, row.series_name].join(' '));
  const modeSpecific = mode === 'cooling'
    ? text.match(/(?:охл\\.?|охлажд\w*)[^\d]{0,12}(\d+(?:[.,]\d+)?)\s*квт/)
    : text.match(/(?:нагр\\.?|отопл\w*)[^\d]{0,12}(\d+(?:[.,]\d+)?)\s*квт/);
  if (modeSpecific) return round2(Number(modeSpecific[1].replace(',', '.')));
  const kw = text.match(/(\d+(?:[.,]\d+)?)\s*квт/);
  if (kw) return round2(Number(kw[1].replace(',', '.')));
  const watt = text.match(/(\d{3,5})\s*w\b|(?<!\d)(\d{3,5})\s*вт/);
  const watts = Number(watt?.[1] || watt?.[2] || 0);
  if (watts > 0 && watts <= 30000) return round2(watts / 1000);
  return null;
}

function matchesCoolingMain(row: any) {
  const text = cleanText([row.name_ru, row.category_name, row.series_name, row.equipment_type].join(' '));
  if (Number(row.suitable_for_cooling || 0) === 1) return true;
  return ['кондиционер', 'фанкойл', 'тепловой насос', 'чиллер', 'охлажд'].some((needle) => text.includes(needle));
}

function matchesHeatingMain(row: any) {
  const text = cleanText([row.name_ru, row.category_name, row.series_name, row.equipment_type].join(' '));
  if (Number(row.suitable_for_heating || 0) === 1) return true;
  return ['конвектор', 'радиатор', 'тепловой насос', 'водонагреватель', 'котел', 'нагревательный мат', 'нагревательный кабель', 'теплый пол', 'отопл'].some((needle) => text.includes(needle));
}

function accessoryKeywords(mode: CalculationMode) {
  return mode === 'cooling'
    ? ['кронштейн', 'медн', 'дренаж', 'кабель', 'автомат', 'вилка', 'розетк', 'монтажн']
    : ['термостат', 'кабель', 'автомат', 'креплен', 'кронштейн', 'фитинг', 'кран', 'арматур', 'монтажн', 'защит'];
}

function accessoryScore(row: any, mode: CalculationMode) {
  const text = cleanText([row.name_ru, row.category_name, row.series_name, row.accessory_group].join(' '));
  if (Number(row.accessory_default_enabled ?? 1) === 0) return -1;
  if (mode === 'cooling' && ['нагрев', 'теплый пол', 'тёплый пол', 'devisnow', 'eftcc', 'радиатор', 'конвектор'].some((needle) => text.includes(needle))) return -1;
  if (mode === 'heating' && ['охлажд', 'чиллер'].some((needle) => text.includes(needle))) return -1;
  const preferred = mode === 'cooling'
    ? ['кронштейн', 'медн', 'дренаж', 'монтажн', 'автомат', 'розетк', 'вилка', 'кабель']
    : ['термостат', 'креплен', 'кронштейн', 'фитинг', 'кран', 'арматур', 'защит', 'автомат', 'кабель', 'монтажн'];
  const index = preferred.findIndex((needle) => text.includes(needle));
  if (index >= 0) return index;
  if (Number(row.is_calculator_accessory || 0) === 1) return 20;
  return -1;
}

function matchesAccessory(row: any, mode: CalculationMode) {
  return accessoryScore(row, mode) >= 0;
}

function productDto(row: any, mode: CalculationMode, kind: 'main' | 'accessory') {
  const availableQuantity = Number(row.available_quantity || 0);
  const availabilityStatus = normalizeAvailability(row.availability_status, availableQuantity);
  const powerKw = kind === 'main' ? parsePowerKw(row, mode) : null;
  return {
    id: Number(row.id),
    slug: row.slug,
    sku: row.sku,
    name: row.name_ru,
    brand: row.brand_name || '',
    article: row.supplier_reference || row.sku,
    powerKw,
    price: Number(row.show_price ?? 1) === 1 && Number(row.price_amd || 0) > 0 ? Number(row.price_amd) : null,
    currency: row.currency || 'AMD',
    image: row.cover_image || '',
    availabilityStatus,
    availabilityLabel: availabilityStatus === 'in_stock' ? 'В наличии' : availabilityStatus === 'low_stock' ? 'Мало' : availabilityStatus === 'preorder' ? 'Под заказ' : 'Недоступно',
    preorderNote: availabilityStatus === 'preorder' ? 'Поставка под заказ, срок уточняется' : '',
    equipmentType: row.equipment_type || '',
    energySource: row.energy_source || '',
    systemType: row.system_type || '',
  };
}

function productRows() {
  return db.prepare(`
    SELECT
      p.id, p.sku, p.name_ru, p.slug, p.short_description_ru, p.description_ru,
      p.price_amd, p.currency, p.show_price, p.availability_status,
      p.cooling_power_kw, p.heating_power_kw, p.recommended_area_m2,
      p.equipment_type, p.suitable_for_cooling, p.suitable_for_heating,
      p.is_calculator_accessory, p.accessory_group, p.accessory_default_enabled,
      p.energy_source, p.system_type, p.calculator_priority,
      p.warm_floor_product_type, p.warm_floor_linear_power_wm,
      p.warm_floor_cable_length_m, p.warm_floor_mat_area_m2,
      p.warm_floor_voltage_v, p.warm_floor_room_types,
      p.warm_floor_floor_coverings, p.warm_floor_substrate_types,
      p.warm_floor_wet_zone_allowed,
      b.name as brand_name, b.slug as brand_slug, c.name_ru as category_name, c.slug as category_slug, s.name as series_name,
      (SELECT image_url FROM product_images i WHERE i.product_id = p.id ORDER BY i.is_cover DESC, i.sort_order, i.id LIMIT 1) AS cover_image,
      COALESCE((SELECT SUM(st.available_quantity) FROM stock st WHERE st.product_id = p.id), 0) AS available_quantity,
      COALESCE((SELECT GROUP_CONCAT(feature_name || ' ' || feature_value || ' ' || COALESCE(feature_unit, ''), ' ') FROM product_features pf WHERE pf.product_id = p.id), '') AS feature_text
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = COALESCE(p.primary_category_id, p.category_id)
    LEFT JOIN series s ON s.id = p.series_id
    WHERE p.is_active = 1
  `).all() as any[];
}

function getWarmFloorSettings(): WarmFloorSettings {
  const row = db.prepare('SELECT value_json FROM app_settings WHERE key = ?').get('warm_floor_calculator') as { value_json?: string } | undefined;
  if (!row?.value_json) return DEFAULT_WARM_FLOOR_SETTINGS;
  try {
    const saved = JSON.parse(row.value_json);
    return {
      ...DEFAULT_WARM_FLOOR_SETTINGS,
      ...saved,
      powerPresetsWm2: { ...DEFAULT_WARM_FLOOR_SETTINGS.powerPresetsWm2, ...(saved.powerPresetsWm2 || {}) },
      coveringCompatibility: { ...DEFAULT_WARM_FLOOR_SETTINGS.coveringCompatibility, ...(saved.coveringCompatibility || {}) },
      substrateCompatibility: { ...DEFAULT_WARM_FLOOR_SETTINGS.substrateCompatibility, ...(saved.substrateCompatibility || {}) },
      mountingTape: { ...DEFAULT_WARM_FLOOR_SETTINGS.mountingTape, ...(saved.mountingTape || {}) },
      accessoryRules: { ...DEFAULT_WARM_FLOOR_SETTINGS.accessoryRules, ...(saved.accessoryRules || {}) },
      warningTexts: { ...DEFAULT_WARM_FLOOR_SETTINGS.warningTexts, ...(saved.warningTexts || {}) },
    };
  } catch {
    return DEFAULT_WARM_FLOOR_SETTINGS;
  }
}

function textMatches(product: WarmFloorCatalogProduct, queries: string[]) {
  const text = cleanText([product.name, product.brand, product.sku, product.article].join(' '));
  return queries.some((query) => text.includes(cleanText(query)));
}

function compatibleWarmFloorProduct(product: WarmFloorCatalogProduct, input: ReturnType<typeof normalizeWarmFloorInput>) {
  if (product.availabilityStatus === 'unavailable') return false;
  if (input.wetZone && product.wetZoneAllowed === false) return false;
  if (product.roomTypes?.length && !product.roomTypes.includes(input.roomPurpose)) return false;
  if (product.floorCoverings?.length && !product.floorCoverings.includes(input.floorCovering)) return false;
  if (product.substrateTypes?.length && !product.substrateTypes.includes(input.substrateType)) return false;
  if (input.preferredBrands?.length && !input.preferredBrands.some((brand) => cleanText(product.brand).includes(cleanText(brand)))) return false;
  return true;
}

function selectWarmFloorAccessories(products: WarmFloorCatalogProduct[], settings: WarmFloorSettings, systemType: 'heating_cable' | 'heating_mat') {
  const wanted = [
    settings.accessoryRules.thermostat.query,
    settings.accessoryRules.floorSensor.query,
    settings.accessoryRules.corrugatedTube.query,
    settings.accessoryRules.protection.query,
  ];
  if (systemType === 'heating_cable' && settings.accessoryRules.mountingTape.requiredForCable) wanted.push(settings.accessoryRules.mountingTape.query);
  const accessories: WarmFloorCatalogProduct[] = [];
  for (const queries of wanted) {
    const found = products
      .filter((product) => !['heating_cable', 'heating_mat'].includes(product.productType))
      .filter((product) => product.availabilityStatus !== 'unavailable')
      .filter((product) => textMatches(product, queries))
      .sort((a, b) => (a.availabilityStatus === 'in_stock' ? 0 : 1) - (b.availabilityStatus === 'in_stock' ? 0 : 1) || Number(a.price || 999999999) - Number(b.price || 999999999))[0];
    if (found && !accessories.some((item) => item.id === found.id)) accessories.push(found);
  }
  return accessories.slice(0, 8);
}

function selectMainProducts(mode: CalculationMode, requiredPowerKw: number) {
  const rows = productRows();
  const matches = rows
    .filter((row) => Number(row.is_calculator_accessory || 0) !== 1)
    .filter((row) => mode === 'cooling' ? matchesCoolingMain(row) : matchesHeatingMain(row))
    .map((row) => ({ row, powerKw: parsePowerKw(row, mode), status: normalizeAvailability(row.availability_status, Number(row.available_quantity || 0)) }))
    .filter((item) => item.status !== 'unavailable')
    .map((item) => {
      const power = item.powerKw || 0;
      const powerDistance = power > 0 ? Math.abs(Math.max(requiredPowerKw, 0.1) - power) : 20;
      const underPenalty = power > 0 && power < requiredPowerKw ? 12 : 0;
      return { ...item, score: availabilityRank(item.status) * 100 + underPenalty + powerDistance };
    })
    .sort((a, b) => a.score - b.score || Number(b.row.price_amd || 0) - Number(a.row.price_amd || 0))
    .slice(0, 8)
    .map((item) => productDto(item.row, mode, 'main'));
  return matches;
}

function selectAccessories(mode: CalculationMode) {
  return productRows()
    .filter((row) => matchesAccessory(row, mode))
    .map((row) => ({ row, status: normalizeAvailability(row.availability_status, Number(row.available_quantity || 0)) }))
    .filter((item) => item.status !== 'unavailable')
    .sort((a, b) => availabilityRank(a.status) - availabilityRank(b.status) || accessoryScore(a.row, mode) - accessoryScore(b.row, mode) || Number(b.row.price_amd || 0) - Number(a.row.price_amd || 0))
    .slice(0, 8)
    .map((item) => productDto(item.row, mode, 'accessory'));
}

const systemLabels: Record<SystemType, string> = {
  gas_boiler: 'Газовый котёл',
  electric_boiler: 'Электрический котёл',
  heat_pump: 'Тепловой насос',
  electric_convector: 'Электрический конвектор',
  floor_heating: 'Тёплый пол / нагревательный кабель',
  infrared_heating: 'Инфракрасное отопление',
};

function systemMainScore(row: any, systemType: SystemType) {
  const text = cleanText([row.name_ru, row.category_name, row.series_name, row.equipment_type, row.system_type, row.energy_source].join(' '));
  if (row.system_type === systemType) return 0;
  if (systemType === 'gas_boiler') {
    if (['электр', 'конвектор', 'тепловой насос', 'фанкойл', 'нагревательный кабель', 'теплый пол', 'инфракрас'].some((needle) => text.includes(needle))) return -1;
    if (text.includes('газ') && (text.includes('котел') || text.includes('котёл') || text.includes('boiler'))) return 1;
    if ((text.includes('котел') || text.includes('котёл')) && ['beretta', 'riello', 'baltur'].some((needle) => text.includes(needle))) return 2;
  }
  if (systemType === 'electric_boiler') {
    if (['газ', 'конвектор', 'тепловой насос', 'фанкойл', 'нагревательный кабель', 'теплый пол'].some((needle) => text.includes(needle))) return -1;
    if (text.includes('электр') && (text.includes('котел') || text.includes('котёл'))) return 1;
    if ((text.includes('котел') || text.includes('котёл')) && text.includes('квт')) return 4;
  }
  if (systemType === 'heat_pump') {
    if (['тепловой насос', 'heat pump'].some((needle) => text.includes(needle))) return 1;
  }
  if (systemType === 'electric_convector') {
    if (text.includes('конвектор') && !text.includes('водян')) return 1;
    if (text.includes('электр') && text.includes('обогрев')) return 3;
  }
  if (systemType === 'floor_heating') {
    if (['нагревательный мат', 'нагревательный кабель', 'теплый пол', 'тёплый пол', 'devimat', 'deviflex'].some((needle) => text.includes(needle))) return 1;
  }
  if (systemType === 'infrared_heating') {
    if (['инфракрас', 'ик-', 'ir heater'].some((needle) => text.includes(needle))) return 1;
  }
  return -1;
}

function systemAccessoryScore(row: any, systemType: SystemType) {
  const text = cleanText([row.name_ru, row.category_name, row.series_name, row.equipment_type, row.accessory_group, row.system_type, row.energy_source].join(' '));
  if (Number(row.accessory_default_enabled ?? 1) === 0) return -1;
  if (row.system_type === 'accessory' || Number(row.is_calculator_accessory || 0) === 1) {
    const group = cleanText(row.accessory_group);
    if (group && (group.includes(systemType) || group.includes('universal'))) return 0;
  }
  const lists: Record<SystemType, string[]> = {
    gas_boiler: ['дымоход', 'коаксиал', 'насос', 'расширительный бак', 'группа безопасности', 'фильтр', 'кран', 'термостат', 'стабилизатор', 'ups', 'радиатор', 'коллектор', 'труб'],
    electric_boiler: ['автомат', 'дифавтомат', 'узо', 'кабель', 'термостат', 'насос', 'расширительный бак', 'группа безопасности', 'фитинг', 'кран'],
    heat_pump: ['кронштейн', 'автомат', 'кабель', 'дренаж', 'гидромодуль', 'буфер', 'термостат', 'монтажн'],
    electric_convector: ['термостат', 'розетк', 'вилка', 'автомат', 'кабель', 'креплен', 'кронштейн'],
    floor_heating: ['терморегулятор', 'термостат', 'датчик', 'монтажная лента', 'гофра', 'автомат', 'узо', 'дифавтомат'],
    infrared_heating: ['термостат', 'розетк', 'вилка', 'автомат', 'кабель', 'креплен', 'кронштейн'],
  };
  if (systemType === 'gas_boiler' && ['нагревательный кабель', 'devimat', 'deviflex', 'конвектор'].some((needle) => text.includes(needle))) return -1;
  if (systemType !== 'floor_heating' && ['devimat', 'deviflex', 'нагревательный мат', 'нагревательный кабель'].some((needle) => text.includes(needle))) return -1;
  const index = lists[systemType].findIndex((needle) => text.includes(needle));
  return index >= 0 ? index + 1 : -1;
}

function selectSystemMainProducts(mode: CalculationMode, systemType: SystemType, requiredPowerKw: number) {
  return productRows()
    .filter((row) => Number(row.is_calculator_accessory || 0) !== 1)
    .map((row) => ({ row, systemScore: systemMainScore(row, systemType), powerKw: parsePowerKw(row, mode), status: normalizeAvailability(row.availability_status, Number(row.available_quantity || 0)) }))
    .filter((item) => item.systemScore >= 0 && item.status !== 'unavailable')
    .map((item) => {
      const power = item.powerKw || 0;
      const powerDistance = power > 0 ? Math.abs(requiredPowerKw - power) : 12;
      const underPenalty = power > 0 && power < requiredPowerKw ? 8 : 0;
      const priority = Number(item.row.calculator_priority || 0);
      return { ...item, score: availabilityRank(item.status) * 100 + item.systemScore * 10 + underPenalty + powerDistance - priority };
    })
    .sort((a, b) => a.score - b.score || Number(b.row.price_amd || 0) - Number(a.row.price_amd || 0))
    .slice(0, 8)
    .map((item) => productDto(item.row, mode, 'main'));
}

function selectSystemAccessories(mode: CalculationMode, systemType: SystemType) {
  return productRows()
    .map((row) => ({ row, accessoryScore: systemAccessoryScore(row, systemType), status: normalizeAvailability(row.availability_status, Number(row.available_quantity || 0)) }))
    .filter((item) => item.accessoryScore >= 0 && item.status !== 'unavailable')
    .sort((a, b) => availabilityRank(a.status) - availabilityRank(b.status) || a.accessoryScore - b.accessoryScore || Number(b.row.price_amd || 0) - Number(a.row.price_amd || 0))
    .slice(0, 8)
    .map((item) => productDto(item.row, mode, 'accessory'));
}

/**
 * Resolve system type from heating type + gas availability.
 * For water heating with gas → gas_boiler
 * For water heating without gas → electric_boiler
 * For electric heating → returns null (user picks sub-type on frontend)
 */
function resolveHeatingSystem(heatingType: HeatingType, hasGas: boolean): SystemType | null {
  if (heatingType === 'water') return hasGas ? 'gas_boiler' : 'electric_boiler';
  return null; // electric — give generic products, user picks sub-type
}

function calculatePower(mode: CalculationMode, area: number, ceilingHeight: number, optionKeys: string[]) {
  const volumeM3 = round2(area * ceilingHeight);
  const baseRate = mode === 'cooling' ? 0.04 : 0.045;
  const basePowerKw = round2(volumeM3 * baseRate);
  const allowedOptions = calculatorOptions.filter((option) => option.modes.includes(mode));
  const selectedOptions = allowedOptions.filter((option) => optionKeys.includes(option.key));
  const coefficient = round2(1 + selectedOptions.reduce((sum, option) => sum + option.coefficient, 0));
  const requiredPowerKw = round2(basePowerKw * coefficient);
  const range = standardRange(mode, requiredPowerKw);
  return { volumeM3, baseRate, basePowerKw, coefficient, requiredPowerKw, range, selectedOptions };
}

router.get('/', (_req, res) => res.json(tools));

router.get('/power-calculator/options', (_req, res) => {
  res.json({ options: calculatorOptions, coolingRanges, heatingRanges });
});

router.get('/warm-floor/settings', (_req, res) => {
  res.json(getWarmFloorSettings());
});

import { matchWarmFloorProductsV3 } from '../utils/warmFloorMatcherV3.js';

function warmFloorSystemPreference(value: unknown) {
  const text = String(value || 'auto');
  return text === 'mat' || text === 'cable' || text === 'auto' ? text : 'auto';
}

function warmFloorPreferredBrands(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map(String).map((item) => item.trim()).filter(Boolean).slice(0, 5);
}

router.post('/warm-floor/recommendations', (req, res) => {
  const input = {
    roomType: req.body.roomPurpose || 'other',
    roomAreaM2: Number(req.body.totalAreaM2 || 10),
    installationAreaM2: Number(req.body.heatedAreaM2 || req.body.totalAreaM2 || 8),
    substrateType: req.body.substrateType || 'concrete_screed',
    floorCovering: req.body.floorCovering || 'tile',
    heatingPurpose: req.body.heatingGoal || 'comfort_floor',
    insulationLevel: req.body.insulationLevel || 'standard',
    budgetLevel: req.body.budgetLevel || 'optimal',
    includeAccessories: req.body.includeAccessories !== false,
    systemPreference: warmFloorSystemPreference(req.body.systemPreference),
    wetZone: Boolean(req.body.wetZone),
    preferredBrands: warmFloorPreferredBrands(req.body.preferredBrands),
  };

  try {
    const result = matchWarmFloorProductsV3(input as any);
    res.json({
      ...result,
      input,
    });
  } catch (err: any) {
    console.error('Warm floor recommendations error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/power-calculator', (req, res) => {
  const mode = String(req.body?.mode || '') as CalculationMode;
  const area = Number(req.body?.area);
  const ceilingHeight = Number(req.body?.ceilingHeight ?? 2.7);
  const optionKeys = Array.isArray(req.body?.options) ? req.body.options.map(String) : [];
  const includeAccessories = req.body?.includeAccessories !== false;
  // New: heating-specific params
  const heatingType = String(req.body?.heatingType || '') as HeatingType | '';
  const hasGas = req.body?.hasGas === true;

  if (!['cooling', 'heating'].includes(mode)) return res.status(400).json({ error: 'mode must be cooling or heating' });
  if (!Number.isFinite(area) || area <= 0 || area > 10000) return res.status(400).json({ error: 'area must be a positive number' });
  if (!Number.isFinite(ceilingHeight) || ceilingHeight <= 0 || ceilingHeight > 20) return res.status(400).json({ error: 'ceilingHeight must be a positive number' });

  const calculation = calculatePower(mode, area, ceilingHeight, optionKeys);

  // If heating mode with explicit heatingType → use system-specific filtering directly
  if (mode === 'heating' && (heatingType === 'water' || heatingType === 'electric')) {
    const resolvedSystem = resolveHeatingSystem(heatingType, hasGas);
    if (resolvedSystem) {
      // Water heating resolved to a specific system type
      const mainProducts = selectSystemMainProducts(mode, resolvedSystem, calculation.requiredPowerKw);
      const accessories = includeAccessories ? selectSystemAccessories(mode, resolvedSystem) : [];
      return res.json({
        requiredPowerKw: calculation.requiredPowerKw,
        recommendedRange: calculation.range.label,
        mainProducts,
        accessories,
        heatingType,
        hasGas,
        resolvedSystem,
        calculationDetails: {
          mode,
          area,
          ceilingHeight,
          volumeM3: calculation.volumeM3,
          baseRate: calculation.baseRate,
          basePowerKw: calculation.basePowerKw,
          coefficient: calculation.coefficient,
          selectedOptions: calculation.selectedOptions.map((option) => ({ key: option.key, label: option.label, coefficient: option.coefficient })),
          range: { label: calculation.range.label, minKw: calculation.range.minKw, maxKw: calculation.range.maxKw },
          disclaimer: 'Предварительный расчёт. Для точного подбора рекомендуется консультация специалиста.',
        },
      });
    } else {
      // Electric heating — give generic heating products, sub-type selection comes separately
      const mainProducts = selectMainProducts(mode, calculation.requiredPowerKw);
      const accessories = includeAccessories ? selectAccessories(mode) : [];
      return res.json({
        requiredPowerKw: calculation.requiredPowerKw,
        recommendedRange: calculation.range.label,
        mainProducts,
        accessories,
        heatingType,
        hasGas,
        resolvedSystem: null,
        calculationDetails: {
          mode,
          area,
          ceilingHeight,
          volumeM3: calculation.volumeM3,
          baseRate: calculation.baseRate,
          basePowerKw: calculation.basePowerKw,
          coefficient: calculation.coefficient,
          selectedOptions: calculation.selectedOptions.map((option) => ({ key: option.key, label: option.label, coefficient: option.coefficient })),
          range: { label: calculation.range.label, minKw: calculation.range.minKw, maxKw: calculation.range.maxKw },
          disclaimer: 'Предварительный расчёт. Для точного подбора рекомендуется консультация специалиста.',
        },
      });
    }
  }

  // Default flow (cooling or heating without inline selection)
  const mainProducts = selectMainProducts(mode, calculation.requiredPowerKw);
  const accessories = includeAccessories ? selectAccessories(mode) : [];

  res.json({
    requiredPowerKw: calculation.requiredPowerKw,
    recommendedRange: calculation.range.label,
    mainProducts,
    accessories,
    calculationDetails: {
      mode,
      area,
      ceilingHeight,
      volumeM3: calculation.volumeM3,
      baseRate: calculation.baseRate,
      basePowerKw: calculation.basePowerKw,
      coefficient: calculation.coefficient,
      selectedOptions: calculation.selectedOptions.map((option) => ({ key: option.key, label: option.label, coefficient: option.coefficient })),
      range: { label: calculation.range.label, minKw: calculation.range.minKw, maxKw: calculation.range.maxKw },
      disclaimer: 'Предварительный расчёт. Для точного подбора рекомендуется консультация специалиста.',
    },
  });
});

router.post('/power-calculator/recommendations', (req, res) => {
  const mode = String(req.body?.mode || 'heating') as CalculationMode;
  const energySource = String(req.body?.energySource || '') as EnergySource;
  const systemType = String(req.body?.systemType || '') as SystemType;
  const requiredPowerKw = Number(req.body?.requiredPowerKw);
  const includeAccessories = req.body?.includeAccessories !== false;
  const allowedSystems: SystemType[] = ['gas_boiler', 'electric_boiler', 'heat_pump', 'electric_convector', 'floor_heating', 'infrared_heating'];

  if (!['cooling', 'heating'].includes(mode)) return res.status(400).json({ error: 'mode must be cooling or heating' });
  if (!['gas', 'electric'].includes(energySource)) return res.status(400).json({ error: 'energySource must be gas or electric' });
  if (!allowedSystems.includes(systemType)) return res.status(400).json({ error: 'invalid systemType' });
  if (energySource === 'gas' && systemType !== 'gas_boiler') return res.status(400).json({ error: 'gas energySource supports only gas_boiler' });
  if (energySource === 'electric' && systemType === 'gas_boiler') return res.status(400).json({ error: 'electric energySource cannot use gas_boiler' });
  if (!Number.isFinite(requiredPowerKw) || requiredPowerKw <= 0 || requiredPowerKw > 200) return res.status(400).json({ error: 'requiredPowerKw must be a positive number' });

  const mainProducts = selectSystemMainProducts(mode, systemType, requiredPowerKw);
  const accessories = includeAccessories ? selectSystemAccessories(mode, systemType) : [];
  const notes = [
    `${systemLabels[systemType]} подобран как следующий шаг после расчёта мощности ${round2(requiredPowerKw)} кВт.`,
    'Предварительный подбор. Для точного проекта и совместимости аксессуаров рекомендуется консультация специалиста.',
  ];
  if (!mainProducts.length) notes.push('В базе не найдено подходящее основное оборудование — отправьте расчёт менеджеру для ручного подбора.');
  res.json({ systemType, energySource, mainProducts, accessories, notes });
});

router.post('/power-calculator/email', async (req, res) => {
  const { email, subject, htmlBody, textBody } = req.body || {};

  if (!email || !htmlBody) {
    return res.status(400).json({ error: 'email и htmlBody обязательны' });
  }

  // Build SMTP transporter from env
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const fromName = process.env.SMTP_FROM_NAME || 'OhmX.am';
  const fromEmail = process.env.SMTP_FROM || 'noreply@ohmx.am';

  if (!smtpHost || !smtpUser || !smtpPass) {
    return res.status(501).json({ error: 'SMTP не настроен. Укажите SMTP_HOST, SMTP_USER, SMTP_PASS в .env' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: email,
      subject: subject || 'Подбор оборудования OhmX.am',
      text: textBody || '',
      html: htmlBody,
    });

    res.json({ ok: true, message: 'Письмо отправлено' });
  } catch (err: any) {
    console.error('Email send error:', err?.message);
    res.status(500).json({ error: 'Ошибка отправки письма: ' + (err?.message || 'неизвестная ошибка') });
  }
});

export default router;