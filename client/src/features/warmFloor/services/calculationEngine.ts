// client/src/features/warmFloor/services/calculationEngine.ts

import type { 
  WarmFloorSettingsV2, 
  CalculationRules 
} from '../types/warmFloorSettings';
import type { 
  CalculationResult, 
  RoomType, 
  HeatingType, 
  CoveringType, 
  SubstrateType, 
  SystemType 
} from '../types/calculatorState';

interface CalculationParams {
  area: number;
  roomType: RoomType;
  heatingType: HeatingType;
  covering: CoveringType;
  substrate: SubstrateType;
  systemType: SystemType;
  linearPower: number;
  settings: WarmFloorSettingsV2;
}

export function calculateWarmFloor(params: CalculationParams): CalculationResult {
  const { 
    area, 
    roomType, 
    heatingType, 
    covering, 
    linearPower, 
    settings 
  } = params;

  // 1. Удельная мощность (Вт/м²) из пресетов
  const targetPowerWm2 = settings.powerPresetsWm2[roomType][heatingType];

  // 2. Общая требуемая мощность (с коэффициентом запаса)
  const totalPowerW = Math.round(area * targetPowerWm2 * settings.safetyFactor);

  // 3. Расчётный ток (А)
  const currentA = parseFloat((totalPowerW / settings.voltage).toFixed(2));

  // 4. Длина кабеля (ориентировочно для поиска)
  const totalCableLength = parseFloat((totalPowerW / linearPower).toFixed(1));

  // 5. Шаг укладки (см)
  let layingStepCm = (linearPower * 100) / targetPowerWm2;

  // Округление шага до ближайшего разрешённого (если включено)
  if (settings.calculationRules.roundSpacingToAllowed) {
    layingStepCm = settings.allowedCableSpacingCm.reduce((prev, curr) => 
      Math.abs(curr - layingStepCm) < Math.abs(prev - layingStepCm) ? curr : prev
    );
  }
  layingStepCm = parseFloat(layingStepCm.toFixed(1));

  // 6. Количество контуров
  const { maxPowerPerCircuitW, maxLengthPerCircuitM, default: defaultCircuits } = settings.calculationRules.numberOfCircuits;
  let numberOfCircuits = defaultCircuits;

  if (totalPowerW > maxPowerPerCircuitW || totalCableLength > maxLengthPerCircuitM) {
    const powerCircuits = Math.ceil(totalPowerW / maxPowerPerCircuitW);
    const lengthCircuits = Math.ceil(totalCableLength / maxLengthPerCircuitM);
    numberOfCircuits = Math.max(powerCircuits, lengthCircuits, defaultCircuits);
  }

  // 7. Проверки и предупреждения
  const warnings: string[] = [];
  const coveringLimit = settings.coveringCompatibility[covering];

  if (targetPowerWm2 > coveringLimit.maxPowerWm2) {
    warnings.push(
      settings.warningTexts.COVERING_LIMIT.replace('{{maxFloorTemp}}', coveringLimit.maxFloorTempC.toString())
    );
  }

  if (heatingType === 'main_heating') {
    warnings.push(settings.warningTexts.MAIN_HEATING_CALC_NEEDED);
  }

  if (currentA > settings.accessoryRules.contactor.requiredWhenCurrentOverA) {
    warnings.push(settings.warningTexts.HIGH_LOAD_CONTACTOR);
  }

  warnings.push(settings.warningTexts.NO_SHORTEN_CABLE);
  warnings.push(settings.warningTexts.SENSOR_PLACEMENT);

  // 8. Поисковые запросы для термостатов (первые 4 из списка)
  const recommendedThermostatQueries = settings.accessoryRules.thermostat.query.slice(0, 4);

  return {
    roomAreaM2: area,
    installationAreaM2: area,
    heatingPurpose: heatingType,
    targetInstalledPowerWm2: targetPowerWm2,
    requiredTotalPowerW: totalPowerW,
    selectedProductTotalPowerW: totalPowerW,
    actualInstalledPowerWm2: targetPowerWm2,
    actualCurrentA: currentA,
    floorTemperatureLimitC: coveringLimit.maxFloorTempC,
    linearPowerWm: linearPower,
    cableLengthM: totalCableLength,
    spacingCm: layingStepCm,
    numberOfCircuits,
    recommendedThermostatQueries,
    recommendedAccessories: [],
    warnings,
  };
}
