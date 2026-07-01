import { db } from '../db.js';
import { getPublicAvailabilityStatus } from './publicAvailability.js';
import type { PublicAvailabilityStatus, WarmFloorCatalogProduct, WarmFloorCovering, WarmFloorProductType, WarmFloorRoomPurpose, WarmFloorSubstrateType } from './warmFloorCalculator.js';

function cleanText(value: unknown) {
  return String(value || '').toLowerCase().replace(/ё/g, 'е');
}

function parseNumber(text: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    const raw = match?.[1] || match?.[2];
    if (raw) {
      const number = Number(String(raw).replace(',', '.'));
      if (Number.isFinite(number) && number > 0) return number;
    }
  }
  return null;
}

function parseList(value: unknown) {
  const text = String(value || '').trim();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    // fall through to CSV parsing
  }
  return text.split(/[;,|]/).map((item) => item.trim()).filter(Boolean);
}

function inferProductType(row: any): WarmFloorProductType {
  const explicit = String(row.warm_floor_product_type || '').trim();
  if (explicit) return explicit as WarmFloorProductType;
  const text = cleanText([row.name_ru, row.category_name, row.series_name, row.equipment_type, row.accessory_group, row.feature_text].join(' '));
  if (text.includes('нагревательный мат') || text.includes('devimat') || text.includes('deviheat') || text.includes('ldts')) return 'heating_mat';
  if (text.includes('нагревательный кабель') || text.includes('deviflex') || text.includes('devisnow') || text.includes('adpsv')) return 'heating_cable';
  if (text.includes('монтажная лента') || text.includes('крепежная лента')) return 'mounting_tape';
  if (text.includes('терморегулятор') || text.includes('термостат') || text.includes('devireg')) return 'thermostat';
  if (text.includes('датчик')) return 'floor_sensor';
  if (text.includes('гофра') || text.includes('гофротруб')) return 'corrugated_tube';
  if (text.includes('узо') || text.includes('дифавтомат') || text.includes('автомат')) return 'protection';
  return 'accessory';
}

function inferPowerW(row: any) {
  const explicitKw = Number(row.heating_power_kw || 0);
  if (Number.isFinite(explicitKw) && explicitKw > 0) return Math.round(explicitKw * 1000);
  const text = cleanText([row.name_ru, row.short_description_ru, row.description_ru, row.feature_text].join(' '));
  const watt = parseNumber(text, [/(\d{2,5}(?:[.,]\d+)?)\s*w\b/, /(\d{2,5}(?:[.,]\d+)?)\s*вт/]);
  if (watt && watt <= 50000) return Math.round(watt);
  const kw = parseNumber(text, [/(\d+(?:[.,]\d+)?)\s*квт/]);
  if (kw && kw <= 50) return Math.round(kw * 1000);
  return null;
}

function inferLinearPowerWm(row: any) {
  const explicit = Number(row.warm_floor_linear_power_wm || 0);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const text = cleanText([row.name_ru, row.short_description_ru, row.description_ru, row.feature_text].join(' '));
  return parseNumber(text, [/(\d{1,3}(?:[.,]\d+)?)\s*w\s*\/\s*m/, /(\d{1,3}(?:[.,]\d+)?)\s*вт\s*\/\s*м/, /(\d{1,3}(?:[.,]\d+)?)\s*вт\/м/]);
}

function inferCableLengthM(row: any, powerW: number | null, linearPowerWm: number | null) {
  const explicit = Number(row.warm_floor_cable_length_m || 0);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const text = cleanText([row.name_ru, row.short_description_ru, row.description_ru, row.feature_text].join(' '));
  const length = parseNumber(text, [/(\d{1,4}(?:[.,]\d+)?)\s*m\b/, /(\d{1,4}(?:[.,]\d+)?)\s*м\b/]);
  if (length && length <= 1000) return length;
  if (powerW && linearPowerWm) return Math.round((powerW / linearPowerWm) * 100) / 100;
  return null;
}

function inferMatAreaM2(row: any, powerW: number | null) {
  const explicit = Number(row.warm_floor_mat_area_m2 || row.recommended_area_m2 || 0);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const text = cleanText([row.name_ru, row.short_description_ru, row.description_ru, row.feature_text].join(' '));
  const area = parseNumber(text, [/(\d{1,3}(?:[.,]\d+)?)\s*m2\b/, /(\d{1,3}(?:[.,]\d+)?)\s*м²/, /(\d{1,3}(?:[.,]\d+)?)\s*м2/]);
  if (area && area <= 200) return area;
  if (powerW) return Math.round((powerW / 150) * 100) / 100;
  return null;
}

function inferVoltage(row: any) {
  const explicit = Number(row.warm_floor_voltage_v || 0);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const text = cleanText([row.name_ru, row.short_description_ru, row.description_ru, row.feature_text].join(' '));
  return parseNumber(text, [/(220|230|240|380|400)\s*v\b/, /(220|230|240|380|400)\s*в\b/]) || 230;
}

function availabilityFromRow(row: any): PublicAvailabilityStatus {
  const publicStatus = getPublicAvailabilityStatus(Number(row.available_quantity || 0), Number(row.price_amd || 0));
  if (publicStatus === 'available_to_order') return Number(row.available_quantity || 0) > 2 ? 'in_stock' : 'low_stock';
  if (publicStatus === 'preorder' || publicStatus === 'request_price_and_eta' || publicStatus === 'price_on_request') return 'preorder';
  return 'unavailable';
}

function availabilityLabel(status: PublicAvailabilityStatus) {
  if (status === 'in_stock') return 'В наличии';
  if (status === 'low_stock') return 'Мало';
  if (status === 'preorder') return 'Под заказ';
  return 'Недоступно';
}

export function warmFloorProductRows() {
  const rows = db.prepare(`
    SELECT
      p.id, p.sku, p.name_ru, p.slug, p.short_description_ru, p.description_ru,
      p.price_amd, p.currency, p.show_price, p.availability_status,
      p.heating_power_kw, p.recommended_area_m2, p.equipment_type,
      p.accessory_group, p.energy_source, p.system_type, p.calculator_priority,
      p.warm_floor_product_type, p.warm_floor_linear_power_wm,
      p.warm_floor_cable_length_m, p.warm_floor_mat_area_m2,
      p.warm_floor_voltage_v, p.warm_floor_room_types,
      p.warm_floor_floor_coverings, p.warm_floor_substrate_types,
      p.warm_floor_wet_zone_allowed,
      b.name as brand_name, c.name_ru as category_name, s.name as series_name,
      (SELECT image_url FROM product_images i WHERE i.product_id = p.id ORDER BY i.is_cover DESC, i.sort_order, i.id LIMIT 1) AS cover_image,
      COALESCE((SELECT SUM(st.available_quantity) FROM stock st WHERE st.product_id = p.id), 0) AS available_quantity,
      COALESCE((SELECT GROUP_CONCAT(feature_name || ' ' || feature_value || ' ' || COALESCE(feature_unit, ''), ' ') FROM product_features pf WHERE pf.product_id = p.id), '') AS feature_text
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = COALESCE(p.primary_category_id, p.category_id)
    LEFT JOIN series s ON s.id = p.series_id
    WHERE p.is_active = 1
  `).all() as any[];

  return rows.map((row) => {
    const productType = inferProductType(row);
    const powerW = inferPowerW(row);
    const linearPowerWm = inferLinearPowerWm(row);
    const cableLengthM = productType === 'heating_cable' ? inferCableLengthM(row, powerW, linearPowerWm) : null;
    const matAreaM2 = productType === 'heating_mat' ? inferMatAreaM2(row, powerW) : null;
    const availabilityStatus = availabilityFromRow(row);
    return {
      id: Number(row.id),
      slug: row.slug,
      sku: row.sku,
      name: row.name_ru,
      brand: row.brand_name || '',
      article: row.supplier_reference || row.sku,
      price: Number(row.show_price ?? 1) === 1 && Number(row.price_amd || 0) > 0 ? Number(row.price_amd) : null,
      currency: row.currency || 'AMD',
      image: row.cover_image || '',
      availabilityStatus,
      availabilityLabel: availabilityLabel(availabilityStatus),
      productType,
      powerW,
      powerKw: powerW ? Math.round((powerW / 1000) * 100) / 100 : null,
      linearPowerWm,
      cableLengthM,
      matAreaM2,
      voltageV: inferVoltage(row),
      roomTypes: parseList(row.warm_floor_room_types) as WarmFloorRoomPurpose[],
      floorCoverings: parseList(row.warm_floor_floor_coverings) as WarmFloorCovering[],
      substrateTypes: parseList(row.warm_floor_substrate_types) as WarmFloorSubstrateType[],
      wetZoneAllowed: row.warm_floor_wet_zone_allowed === null || row.warm_floor_wet_zone_allowed === undefined ? null : Boolean(row.warm_floor_wet_zone_allowed),
      calculatorPriority: Number(row.calculator_priority || 0),
    } satisfies WarmFloorCatalogProduct;
  });
}
