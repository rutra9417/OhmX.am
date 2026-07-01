import { getWarmFloorConfigV3, calculateWarmFloorV3, getWarningsV3, type WarmFloorEngineInputV3 } from './warmFloorEngineV3.js';
import { warmFloorProductRows } from './warmFloorProducts.js';

function cleanText(value: unknown) {
  return String(value || '').toLowerCase().replace(/ё/g, 'е');
}

function includesOrEmpty(values: unknown[] | undefined, value: string) {
  if (!Array.isArray(values) || !values.length) return true;
  return values.map(cleanText).includes(cleanText(value));
}

function systemTypeMatches(productType: string, preference: WarmFloorEngineInputV3['systemPreference']) {
  if (!preference || preference === 'auto') return true;
  if (preference === 'mat') return productType === 'heating_mat';
  if (preference === 'cable') return productType === 'heating_cable';
  return true;
}

export function matchWarmFloorProductsV3(input: WarmFloorEngineInputV3) {
  const config = getWarmFloorConfigV3();
  const allProducts = warmFloorProductRows();
  
  // 1. Filter main products (cables/mats)
  const baseRules = config.designRules;
  const targetWm2 = (config.roomPowerProfilesWm2[input.roomType] || config.roomPowerProfilesWm2.other)[input.heatingPurpose].default;
  const requiredPowerW = input.installationAreaM2 * targetWm2;

  const preferredBrands = Array.isArray(input.preferredBrands) ? input.preferredBrands.map(cleanText).filter(Boolean) : [];
  const mainProducts = allProducts.filter(p => (p.productType === 'heating_cable' || p.productType === 'heating_mat') && systemTypeMatches(p.productType, input.systemPreference));
  
  // 2. Score and filter candidates
  const candidates = mainProducts.map(p => {
    // Basic compatibility checks
    const covering = config.floorCoverings[input.floorCovering];
    const substrate = config.substrates[input.substrateType];
    
    let isCompatible = true;
    const reasons: string[] = [];

    if (p.productType === 'heating_mat' && !covering.standardWetMatAllowed && !covering.specialDrySystemAllowed) {
      isCompatible = false;
      reasons.push('Мат не разрешен для этого покрытия');
    }
    
    if (p.productType === 'heating_cable' && !covering.standardWetCableAllowed) {
      isCompatible = false;
      reasons.push('Кабель не разрешен для этого покрытия');
    }

    if (substrate.blockStandardWetSelection && !(p as any).isSpecialDrySystem) {
      reasons.push('Для выбранного основания нужна проверка специальной сухой системы');
    }

    if (input.wetZone && p.wetZoneAllowed === false) {
      isCompatible = false;
      reasons.push('Товар явно не разрешен для влажной зоны');
    }

    // Power fit
    const productPowerW = p.powerW || 0;
    const powerDiffPercent = Math.abs(productPowerW - requiredPowerW) / requiredPowerW;
    
    // In v3 we prefer real products.
    // For cables, we check spacing.
    let spacingCm = 0;
    if (p.productType === 'heating_cable' && p.cableLengthM) {
      spacingCm = (input.installationAreaM2 * 100) / p.cableLengthM;
      if (spacingCm < config.validationRules.cableSpacingCm.hardRejectBelow) {
        isCompatible = false;
        reasons.push(`Шаг укладки слишком мал (${spacingCm.toFixed(1)} см)`);
      }
    }

    // Scoring
    let score = powerDiffPercent * 100;
    if (p.availabilityStatus === 'in_stock') score -= 50;
    if (p.availabilityStatus === 'unavailable') score += 1000;
    if (preferredBrands.length && preferredBrands.some(brand => cleanText(p.brand).includes(brand) || brand.includes(cleanText(p.brand)))) score -= 35;
    if (p.calculatorPriority) score -= Number(p.calculatorPriority || 0);
    if (!includesOrEmpty(p.roomTypes, input.roomType)) score += 25;
    if (!includesOrEmpty(p.floorCoverings, input.floorCovering)) score += 35;
    if (!includesOrEmpty(p.substrateTypes, input.substrateType)) score += 35;
    if (input.wetZone && p.wetZoneAllowed === null) score += 15;
    
    return {
      product: p,
      isCompatible,
      reasons,
      score,
      powerDiffPercent
    };
  }).filter(c => c.isCompatible && c.product.availabilityStatus !== 'unavailable');

  const sorted = candidates.sort((a, b) => a.score - b.score);
  
  // 3. Selection of roles
  const variants: any[] = [];
  const pushVariant = (candidate: any, role: string, label: string) => {
    if (!candidate) return;
    const calc = calculateWarmFloorV3(input, candidate.product);
    const warnings = getWarningsV3(input, calc, candidate.product);
    if (input.systemPreference && input.systemPreference !== 'auto') warnings.push(`Подбор ограничен режимом: ${input.systemPreference === 'mat' ? 'нагревательный мат' : 'нагревательный кабель'}.`);
    if (input.wetZone && candidate.product.wetZoneAllowed === null) warnings.push('Для влажной зоны проверьте паспорт товара и схему защиты перед покупкой.');
    if (candidate.reasons?.length) warnings.push(...candidate.reasons);
    variants.push({
      bundleType: role,
      role, // fallback
      label,
      mainProduct: candidate.product,
      calculation: calc,
      warnings,
    });
  };

  if (sorted.length > 0) {
    pushVariant(sorted[0], 'optimal', 'Оптимальный выбор');
    
    const byPrice = [...sorted].sort((a, b) => (a.product.price || 999999) - (b.product.price || 999999));
    if (byPrice[0].product.id !== sorted[0].product.id) {
      pushVariant(byPrice[0], 'economy', 'Эконом');
    }
    
    const byPremium = [...sorted].filter(c => ['devi', 'danfoss'].includes(c.product.brand.toLowerCase()));
    if (byPremium.length > 0 && byPremium[0].product.id !== sorted[0].product.id) {
        pushVariant(byPremium[0], 'premium', 'Премиум');
    }
  }

  // 4. Accessories
  const accessories: any[] = [];
  const accProducts = allProducts.filter(p => !['heating_cable', 'heating_mat'].includes(p.productType));
  
  const wantedGroups = ['thermostat', 'floor_sensor', 'corrugated_tube', 'protection', 'mounting_tape'];
  
  for (const group of wantedGroups) {
    const rules = config.accessoryRules[group === 'corrugated_tube' ? 'sensorConduit' : group];
    if (!rules) continue;
    
    const groupProducts = accProducts.filter(p => p.productType === group || (p as any).accessoryGroup === group);
    // Simple filter for now
    const best = groupProducts
      .filter(p => p.availabilityStatus !== 'unavailable')
      .sort((a, b) => (a.availabilityStatus === 'in_stock' ? 0 : 1) - (b.availabilityStatus === 'in_stock' ? 0 : 1) || (a.price || 999999) - (b.price || 999999))[0];
    
    if (best) accessories.push(best);
  }

  return {
    variants: variants.slice(0, 3),
    accessories
  };
}
