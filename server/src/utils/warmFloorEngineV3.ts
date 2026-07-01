import fs from 'node:fs';
import path from 'node:path';
import { serverSrcRoot } from '../paths.js';

const CONFIG_PATH = path.join(serverSrcRoot, 'data', 'warmFloorConfigV3.json');

let configV3: any = null;

export function getWarmFloorConfigV3() {
  if (!configV3) {
    configV3 = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  }
  return configV3;
}

export interface WarmFloorEngineInputV3 {
  roomType: string;
  roomAreaM2: number;
  installationAreaM2: number;
  substrateType: string;
  floorCovering: string;
  heatingPurpose: 'comfort_floor' | 'additional_heating' | 'main_heating';
  insulationLevel: 'poor' | 'standard' | 'good';
  budgetLevel?: 'economy' | 'optimal' | 'premium';
  includeAccessories?: boolean;
  heatLossW?: number; // Optional, required for block check in main_heating
  systemPreference?: 'auto' | 'mat' | 'cable';
  wetZone?: boolean;
  preferredBrands?: string[];
}

export interface CalculationResultV3 {
  roomAreaM2: number;
  installationAreaM2: number;
  heatingPurpose: string;
  targetInstalledPowerWm2: number;
  requiredTotalPowerW: number;
  selectedProductTotalPowerW: number;
  actualInstalledPowerWm2: number;
  actualCurrentA: number;
  floorTemperatureLimitC: number;
  cableLengthM?: number;
  linearPowerWm?: number;
  spacingCm?: number;
  mountingTapeLengthM?: number;
  totalMatAreaM2?: number;
  coveragePercent?: number;
}

export function calculateWarmFloorV3(input: WarmFloorEngineInputV3, product: any): CalculationResultV3 {
  const config = getWarmFloorConfigV3();
  const { nominalVoltageV } = config.electricalSystem;
  
  // 1. Get room preset
  const roomProfile = config.roomPowerProfilesWm2[input.roomType] || config.roomPowerProfilesWm2.other;
  const purposeConfig = roomProfile[input.heatingPurpose];
  const targetWm2 = purposeConfig.default;
  
  // 2. Covering limits
  const covering = config.floorCoverings[input.floorCovering] || config.floorCoverings.other;
  const floorTempLimit = covering.defaultFloorTemperatureLimitC;
  
  // 3. Required total power
  let requiredPowerW = input.installationAreaM2 * targetWm2;
  if (input.heatingPurpose === 'main_heating' && input.heatLossW) {
    const margin = config.designRules.heatingPurpose.main_heating.designMarginRange[1]; // Using max margin for safety
    requiredPowerW = Math.max(requiredPowerW, input.heatLossW * margin);
  }
  
  // 4. Actual data from selected product
  const actualPowerW = product.powerW || (product.powerKw ? product.powerKw * 1000 : 0);
  const actualCurrentA = parseFloat((actualPowerW / nominalVoltageV).toFixed(config.electricalSystem.currentCalculation.displayDecimals));
  const actualWm2 = parseFloat((actualPowerW / input.installationAreaM2).toFixed(1));
  
  const result: CalculationResultV3 = {
    roomAreaM2: input.roomAreaM2,
    installationAreaM2: input.installationAreaM2,
    heatingPurpose: input.heatingPurpose,
    targetInstalledPowerWm2: targetWm2,
    requiredTotalPowerW: Math.round(requiredPowerW),
    selectedProductTotalPowerW: actualPowerW,
    actualInstalledPowerWm2: actualWm2,
    actualCurrentA,
    floorTemperatureLimitC: floorTempLimit,
  };

  // 5. System specific calculations
  if (product.productType === 'heating_cable') {
    const cableLength = product.cableLengthM;
    result.cableLengthM = cableLength;
    result.linearPowerWm = product.linearPowerWm || (cableLength ? actualPowerW / cableLength : 0);
    if (cableLength) {
      result.spacingCm = parseFloat((input.installationAreaM2 * 100 / cableLength).toFixed(1));
    }
    
    // Mounting tape
    const tapeConfig = config.mountingTape;
    const tapeEstimate = Math.max(tapeConfig.minimumLengthM, input.installationAreaM2 / tapeConfig.rowSpacingM * tapeConfig.wasteFactor);
    result.mountingTapeLengthM = Math.ceil(tapeEstimate);
  } else if (product.productType === 'heating_mat') {
    const matArea = product.matAreaM2;
    result.totalMatAreaM2 = matArea;
    if (input.installationAreaM2 > 0) {
      result.coveragePercent = parseFloat((matArea / input.installationAreaM2 * 100).toFixed(1));
    }
  }

  return result;
}

export function getWarningsV3(input: WarmFloorEngineInputV3, result: CalculationResultV3, product: any): string[] {
  const config = getWarmFloorConfigV3();
  const warnings: string[] = [];
  
  // Basic warnings
  warnings.push(config.warnings.NO_SHORTEN_HEATING_ELEMENT);
  warnings.push(config.warnings.NO_FIXED_FURNITURE);
  warnings.push(config.warnings.NO_CROSSING);
  warnings.push(config.warnings.RCD_REQUIRED);
  warnings.push(config.warnings.QUALIFIED_ELECTRICIAN_REQUIRED);
  warnings.push(config.warnings.SENSOR_REQUIRED);

  // Business logic warnings
  if (input.heatingPurpose === 'main_heating' && !input.heatLossW) {
    warnings.push(config.warnings.HEAT_LOSS_REQUIRED);
  }

  const covering = config.floorCoverings[input.floorCovering];
  if (covering?.maxInstalledPowerWm2 && result.actualInstalledPowerWm2 > covering.maxInstalledPowerWm2) {
    warnings.push(config.warnings.COVERING_LIMIT);
  }

  // Substrate warnings
  const substrate = config.substrates[input.substrateType];
  if (substrate && substrate.blockStandardWetSelection && !product.isSpecialDrySystem) {
    warnings.push(config.warnings.SPECIAL_DRY_SYSTEM_REQUIRED);
  }

  // Spacing warnings
  if (result.spacingCm) {
    const spacingRules = config.validationRules.cableSpacingCm;
    if (result.spacingCm < spacingRules.hardRejectBelow) {
      warnings.push(config.warnings.CABLE_SPACING_OUT_OF_RANGE + ` (Минимум ${spacingRules.hardRejectBelow} см)`);
    } else if (result.spacingCm < spacingRules.warnBelow) {
      warnings.push(`Предупреждение: малый шаг укладки (${result.spacingCm} см). Проверьте допустимый радиус изгиба.`);
    }
  }

  return warnings;
}
