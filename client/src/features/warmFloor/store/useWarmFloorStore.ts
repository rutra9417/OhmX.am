import { create } from 'zustand';
import type { WarmFloorSettingsV2 } from '../types/warmFloorSettings';
import type { 
  WarmFloorCalculatorState, 
  RoomType, 
  HeatingType, 
  CoveringType, 
  SubstrateType, 
  SystemType,
  CalculationResult 
} from '../types/calculatorState';
import type { RecommendedAccessories } from '../services/accessoryRecommender';
import type { BrandId } from '../types/brand';
import type { Product } from '../types/product';
import { loadWarmFloorSettingsV2 } from '../services/warmFloorSettingsService';
import { calculateWarmFloor } from '../services/calculationEngine';
import { getRecommendedAccessories } from '../services/accessoryRecommender';
import { refineRecommendationsByBrand } from '../services/brandRefiner';
import { api } from '../../../api/client';

interface WarmFloorStore extends WarmFloorCalculatorState {
  recommendedAccessories: RecommendedAccessories | null;
  recommendedProducts: Product[];
  accessoryProducts: Product[];
  
  // Guided flow state
  currentStepIndex: number;
  isGuided: boolean;

  loadSettings: () => Promise<void>;
  setInput: (partial: Partial<WarmFloorCalculatorState>) => void;
  setStep: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  startGuided: () => void;
  calculate: () => Promise<void>;
  selectBrand: (brandId: BrandId | null) => void;
  reset: () => void;
}

const initialState: Omit<WarmFloorCalculatorState, 'settings' | 'isLoading' | 'error'> = {
  area: 10,
  installationAreaM2: 8,
  roomType: 'bathroom',
  heatingType: 'comfort_floor',
  covering: 'tile',
  substrate: 'concrete_screed',
  insulationLevel: 'standard',
  systemType: 'auto',
  linearPower: 15,
  result: null,
  selectedBrand: null,
  showBrandSelection: false,
};

const WARM_FLOOR_DRAFT_KEY = 'ohmx:warm-floor-calculator:draft';

type WarmFloorDraft = Partial<Omit<WarmFloorStore, 'settings' | 'isLoading' | 'error' | 'loadSettings' | 'setInput' | 'setStep' | 'nextStep' | 'prevStep' | 'startGuided' | 'calculate' | 'selectBrand' | 'reset'>>;

const readWarmFloorDraft = (): WarmFloorDraft => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(WARM_FLOOR_DRAFT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const persistWarmFloorDraft = (state: Partial<WarmFloorStore>) => {
  if (typeof window === 'undefined') return;
  const draft: WarmFloorDraft = {
    area: state.area,
    installationAreaM2: state.installationAreaM2,
    roomType: state.roomType,
    heatingType: state.heatingType,
    covering: state.covering,
    substrate: state.substrate,
    insulationLevel: state.insulationLevel,
    systemType: state.systemType,
    linearPower: state.linearPower,
    result: state.result,
    selectedBrand: state.selectedBrand,
    showBrandSelection: state.showBrandSelection,
    recommendedAccessories: state.recommendedAccessories,
    recommendedProducts: state.recommendedProducts,
    accessoryProducts: state.accessoryProducts,
    currentStepIndex: state.currentStepIndex,
    isGuided: state.isGuided,
  };
  window.localStorage.setItem(WARM_FLOOR_DRAFT_KEY, JSON.stringify(draft));
};

const clearWarmFloorDraft = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(WARM_FLOOR_DRAFT_KEY);
};

const persistedWarmFloorDraft = readWarmFloorDraft();

export const useWarmFloorStore = create<WarmFloorStore>((set, get) => ({
  settings: null,
  isLoading: false,
  error: null,
  recommendedAccessories: null,
  recommendedProducts: [],
  accessoryProducts: persistedWarmFloorDraft.accessoryProducts || [],
  currentStepIndex: persistedWarmFloorDraft.currentStepIndex ?? 0,
  isGuided: persistedWarmFloorDraft.isGuided ?? false,
  ...initialState,
  ...persistedWarmFloorDraft,

  loadSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      const settings = await loadWarmFloorSettingsV2();
      set({ settings, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  setInput: (partial) => {
    const nextState = { ...get(), ...partial };
    set(partial);
    persistWarmFloorDraft(nextState);
  },

  setStep: (index) => {
    const nextState = { ...get(), currentStepIndex: index };
    set({ currentStepIndex: index });
    persistWarmFloorDraft(nextState);
  },
  
  nextStep: () => set((state) => {
    const nextState = { ...state, currentStepIndex: state.currentStepIndex + 1 };
    persistWarmFloorDraft(nextState);
    return { currentStepIndex: nextState.currentStepIndex };
  }),
  
  prevStep: () => set((state) => {
    const nextState = { ...state, currentStepIndex: Math.max(0, state.currentStepIndex - 1) };
    persistWarmFloorDraft(nextState);
    return { currentStepIndex: nextState.currentStepIndex };
  }),
  
  startGuided: () => {
    const nextState = { ...get(), isGuided: true, currentStepIndex: 0 };
    set({ isGuided: true, currentStepIndex: 0 });
    persistWarmFloorDraft(nextState);
  },

  calculate: async () => {
    const state = get();
    if (!state.settings) return;

    set({ isLoading: true, error: null });

    try {
      // 1. Perform local engineering calculation (Legacy v2 for now, or just trust backend)
      const localResult = calculateWarmFloor({
        area: state.installationAreaM2,
        roomType: state.roomType,
        heatingType: state.heatingType,
        covering: state.covering,
        substrate: state.substrate,
        systemType: state.systemType,
        linearPower: state.linearPower,
        settings: state.settings,
      });

      const accessories = getRecommendedAccessories(localResult, state.settings);

      // 2. Fetch actual products from catalog based on V3 rules (Backend)
      const recommendations = await api<any>('/tools/warm-floor/recommendations', {
        method: 'POST',
        body: JSON.stringify({
          totalAreaM2: state.area,
          heatedAreaM2: state.installationAreaM2,
          roomPurpose: state.roomType,
          heatingGoal: state.heatingType,
          floorCovering: state.covering,
          substrateType: state.substrate,
          insulationLevel: state.insulationLevel,
          systemPreference: state.systemType,
          wetZone: state.roomType === 'bathroom',
          preferredBrands: state.selectedBrand ? [state.selectedBrand] : [],
        }),
      });

      // Use the calculation from the first variant if available, it's more accurate (V3)
      const bestVariant = recommendations.variants?.[0];
      const finalResult = bestVariant?.calculation || { ...localResult, warnings: [] };
      const nextState = {
        ...get(),
        result: finalResult,
        recommendedAccessories: accessories,
        recommendedProducts: recommendations.variants || [],
        accessoryProducts: recommendations.accessories || [],
        showBrandSelection: true,
        selectedBrand: null,
        isLoading: false,
        isGuided: false,
      };

      set({
        result: finalResult,
        recommendedAccessories: accessories,
        recommendedProducts: recommendations.variants || [],
        accessoryProducts: recommendations.accessories || [],
        showBrandSelection: true,
        selectedBrand: null,
        isLoading: false,
        isGuided: false, // Exit guided mode to show results
      });
      persistWarmFloorDraft(nextState);
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  selectBrand: (brandId) => {
    const state = get();
    if (!state.settings || !state.recommendedAccessories) {
      const nextState = { ...state, selectedBrand: brandId };
      set({ selectedBrand: brandId });
      persistWarmFloorDraft(nextState);
      return;
    }

    const refined = brandId
      ? refineRecommendationsByBrand(
        state.recommendedAccessories,
        brandId,
        state.settings
      )
      : state.recommendedAccessories;

    const nextState = {
      ...get(),
      selectedBrand: brandId,
      recommendedAccessories: refined,
    };

    set({
      selectedBrand: brandId,
      recommendedAccessories: refined,
    });
    persistWarmFloorDraft(nextState);
  },

  reset: () => {
    clearWarmFloorDraft();
    set({
      ...initialState,
      settings: get().settings,
      recommendedAccessories: null,
      recommendedProducts: [],
      accessoryProducts: [],
      isLoading: false,
      error: null,
    });
  },
}));
