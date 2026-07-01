import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useStore } from '../store/useStore';
import { Flame, Snowflake } from '../components/Icons';
import {
  CalculatorDocumentCard,
  CalculatorInfoNote,
  CalculatorSection,
  CalculatorSummaryCard,
  CalculatorSummaryCards,
  ProductRecommendationCard,
  type RecommendationProduct,
} from '../components/calculator/CalculatorDesign';

type Mode = 'cooling' | 'heating';
type EnergySource = 'gas' | 'electric';
type SystemType = 'gas_boiler' | 'electric_boiler' | 'heat_pump' | 'electric_convector' | 'floor_heating' | 'infrared_heating';
type HeatingType = 'water' | 'electric';
type AnimationPhase = 'idle' | 'analyzing' | 'matching' | 'done';

type CalcProduct = {
  id: number;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  article: string;
  powerKw?: number | null;
  price?: number | null;
  currency?: string;
  image?: string;
  availabilityStatus: 'in_stock' | 'low_stock' | 'preorder';
  availabilityLabel: string;
  preorderNote?: string;
  equipmentType?: string;
  systemType?: string;
};

type CalcResult = {
  requiredPowerKw: number;
  recommendedRange: string;
  mainProducts: CalcProduct[];
  accessories: CalcProduct[];
  heatingType?: HeatingType;
  hasGas?: boolean;
  resolvedSystem?: string | null;
  calculationDetails: {
    mode: Mode;
    area: number;
    ceilingHeight: number;
    volumeM3: number;
    basePowerKw: number;
    coefficient: number;
    selectedOptions: { key: string; label: string; coefficient: number }[];
    disclaimer: string;
  };
};

type RecommendationResult = {
  systemType: SystemType;
  energySource: EnergySource;
  mainProducts: CalcProduct[];
  accessories: CalcProduct[];
  notes: string[];
};

const coolingOptions = [
  ['sunny_side', 'Солнечная сторона / много окон'],
  ['kitchen_heat', 'Кухня или помещение с тепловыделением'],
  ['many_people', 'Много людей в помещении'],
  ['top_floor_poor_insulation', 'Последний этаж / плохо утеплённое помещение'],
  ['power_reserve', 'Нужен запас мощности'],
];

const heatingOptions = [
  ['poor_insulation', 'Плохо утеплённое помещение'],
  ['corner_room', 'Угловая комната'],
  ['first_last_floor', 'Первый/последний этаж'],
  ['large_windows', 'Большие окна'],
  ['power_reserve', 'Нужен запас мощности'],
];

const systemLabels: Record<SystemType, string> = {
  gas_boiler: 'Газовый котёл',
  electric_boiler: 'Электрический котёл',
  heat_pump: 'Тепловой насос',
  electric_convector: 'Электрический конвектор',
  floor_heating: 'Тёплый пол / нагревательный кабель',
  infrared_heating: 'Инфракрасное отопление',
};

const electricSystems: { type: SystemType; title: string; text: string; icon: string }[] = [
  { type: 'electric_boiler', title: 'Электрический котёл', text: 'Для водяной системы отопления с радиаторами или тёплым полом.', icon: '⚡' },
  { type: 'heat_pump', title: 'Тепловой насос / Heat pump', text: 'Энергоэффективное отопление и охлаждение.', icon: '🌡️' },
  { type: 'electric_convector', title: 'Электрический конвектор', text: 'Быстрое решение для комнат без водяной системы.', icon: '▤' },
  { type: 'floor_heating', title: 'Тёплый пол / нагревательный кабель', text: 'Комфортный локальный обогрев.', icon: '≈' },
  { type: 'infrared_heating', title: 'Инфракрасное отопление', text: 'Локальный электрический обогрев.', icon: '☀' },
];

function formatPrice(value?: number | null, currency = 'AMD') {
  if (!value) return 'Цена по запросу';
  return `${new Intl.NumberFormat('ru-RU').format(value)} ${currency}`;
}

function useCountUp(value: number, active: boolean, duration = 850) {
  const [display, setDisplay] = useState(active ? value : 0);
  useEffect(() => {
    if (!active) { setDisplay(0); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased * 100) / 100);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, active, duration]);
  return display.toFixed(2).replace('.00', '');
}

const POWER_CALCULATOR_DRAFT_KEY = 'ohmx:power-calculator:draft';

type PowerCalculatorDraft = {
  mode: Mode;
  area: string;
  height: string;
  options: string[];
  includeAccessories: boolean;
  result: CalcResult | null;
  recommendations: RecommendationResult | null;
  energySource: EnergySource | '';
  systemType: SystemType | '';
  pickedProducts: CalcProduct[];
  heatingType: HeatingType | '';
  hasGas: boolean | null;
  baseSignature?: string;
};

function buildPowerCalculatorBaseSignature(input: PowerCalculatorDraftInput) {
  return JSON.stringify([
    input.mode,
    input.area,
    input.height,
    input.options.join(','),
    input.heatingType || '',
    input.hasGas === null ? 'null' : String(input.hasGas),
  ]);
}

function hasMeaningfulPowerCalculatorDraft(input: PowerCalculatorDraftInput, result: CalcResult | null, recommendations: RecommendationResult | null, pickedProducts: CalcProduct[]) {
  return Boolean(
    result
    || recommendations
    || pickedProducts.length
    || input.mode !== 'cooling'
    || input.area !== '20'
    || input.height !== '2.7'
    || input.options.length
    || !input.includeAccessories
    || input.energySource
    || input.systemType
    || input.heatingType
    || input.hasGas !== null
  );
}

function buildPowerCalculatorDraftPayload(input: PowerCalculatorDraftInput, result: CalcResult | null, recommendations: RecommendationResult | null, pickedProducts: CalcProduct[], baseSignature: string): PowerCalculatorDraft {
  return {
    ...input,
    result,
    recommendations,
    pickedProducts,
    baseSignature,
  };
}

function readPowerCalculatorDraft(): Partial<PowerCalculatorDraft> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(POWER_CALCULATOR_DRAFT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writePowerCalculatorDraft(draft: PowerCalculatorDraft) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(POWER_CALCULATOR_DRAFT_KEY, JSON.stringify(draft));
}

function clearPowerCalculatorDraft() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(POWER_CALCULATOR_DRAFT_KEY);
}

type PowerCalculatorDraftInput = Pick<
  PowerCalculatorDraft,
  'mode' | 'area' | 'height' | 'options' | 'includeAccessories' | 'energySource' | 'systemType' | 'heatingType' | 'hasGas'
>;

function buildPowerCalculatorSignature(input: PowerCalculatorDraftInput) {
  return JSON.stringify([
    input.mode,
    input.area,
    input.height,
    input.options.join(','),
    input.includeAccessories ? '1' : '0',
    input.energySource || '',
    input.systemType || '',
    input.heatingType || '',
    input.hasGas === null ? 'null' : String(input.hasGas),
  ]);
}

function ProductRow({ product, accessory = false, onAdd, onPick }: { product: CalcProduct; accessory?: boolean; onAdd: (product: CalcProduct) => void; onPick: (product: CalcProduct) => void }) {
  const badges = [
    product.powerKw ? `${product.powerKw} кВт` : null,
  ].filter(Boolean) as string[];

  return (
    <ProductRecommendationCard
      product={product as RecommendationProduct}
      accessory={accessory}
      badges={badges}
      onAdd={(item) => onAdd(item as CalcProduct)}
      onPick={(item) => onPick(item as CalcProduct)}
    />
  );
}

function SystemCard({ active, title, text, icon, onClick }: { active?: boolean; title: string; text: string; icon: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`group rounded-3xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${active ? 'border-primary bg-primary/10 shadow-sm' : 'border-line bg-card'}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${active ? 'bg-primary text-white' : 'bg-card text-fg-soft'}`}>{icon}</span>
        <span>
          <span className="block text-base font-bold text-fg-strong">{title}</span>
          <span className="mt-1 block text-sm leading-5 text-fg-muted">{text}</span>
        </span>
      </div>
    </button>
  );
}

/** Large animated selection card for heating type (Water / Electric) */
function HeatingTypeCard({
  type,
  active,
  icon,
  title,
  text,
  onClick,
}: {
  type: HeatingType;
  active: boolean;
  icon: React.ReactNode;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex flex-col items-center gap-3 rounded-3xl border-2 p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        active
          ? 'border-primary bg-primary/10 shadow-md ring-2 ring-primary/20'
          : 'border-line bg-card hover:border-line/80'
      }`}
    >
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl transition-all duration-300 ${
          active
            ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110'
            : 'bg-card text-fg-muted'
        }`}
      >
        {icon}
      </div>
      <div>
        <div className="text-xl font-bold text-fg-strong">{title}</div>
        <div className="mt-1 text-sm leading-5 text-fg-muted">{text}</div>
      </div>
    </button>
  );
}

export function PowerCalculatorPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const addToCart = useStore((s) => s.addToCart);
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const currentUser = useStore((s) => s.currentUser);
  const draft = useMemo(() => readPowerCalculatorDraft(), []);
  const hasQueryParams = useMemo(() => Array.from(params.keys()).length > 0, [params]);
  const [mode, setMode] = useState<Mode>((params.get('mode') as Mode) || draft.mode || 'cooling');
  const [area, setArea] = useState(params.get('area') || draft.area || '20');
  const [height, setHeight] = useState(params.get('height') || draft.height || '2.7');
  const [options, setOptions] = useState<string[]>(params.get('options')?.split(',').filter(Boolean) || draft.options || []);
  const [includeAccessories, setIncludeAccessories] = useState(params.get('accessories') ? params.get('accessories') !== '0' : draft.includeAccessories ?? true);
  const [result, setResult] = useState<CalcResult | null>(hasQueryParams ? null : draft.result || null);
  const [recommendations, setRecommendations] = useState<RecommendationResult | null>(hasQueryParams ? null : draft.recommendations || null);
  const [energySource, setEnergySource] = useState<EnergySource | ''>((params.get('energy') as EnergySource) || draft.energySource || '');
  const [systemType, setSystemType] = useState<SystemType | ''>((params.get('system') as SystemType) || draft.systemType || '');
  const [pickedProducts, setPickedProducts] = useState<CalcProduct[]>(hasQueryParams ? [] : draft.pickedProducts || []);
  const [loading, setLoading] = useState(false);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [phase, setPhase] = useState<AnimationPhase>((hasQueryParams ? null : draft.result) ? 'done' : 'idle');
  const [error, setError] = useState('');

  // NEW: heating-specific state
  const [heatingType, setHeatingType] = useState<HeatingType | ''>((params.get('heatingType') as HeatingType) || draft.heatingType || '');
  const [hasGas, setHasGas] = useState<boolean | null>(params.get('hasGas') === 'true' ? true : params.get('hasGas') === 'false' ? false : draft.hasGas ?? null);

  const resultRef = useRef<HTMLDivElement | null>(null);
  const optionList = mode === 'cooling' ? coolingOptions : heatingOptions;
  const countPower = useCountUp(result?.requiredPowerKw || 0, phase === 'done' && !!result);

  const selectionUrl = useMemo(() => {
    const query = new URLSearchParams({ mode, area, height, accessories: includeAccessories ? '1' : '0' });
    if (options.length) query.set('options', options.join(','));
    if (heatingType) query.set('heatingType', heatingType);
    if (hasGas !== null) query.set('hasGas', hasGas ? 'true' : 'false');
    if (energySource) query.set('energy', energySource);
    if (systemType) query.set('system', systemType);
    return `/tools/power-calculator?${query.toString()}`;
  }, [mode, area, height, includeAccessories, options, heatingType, hasGas, energySource, systemType]);

  const currentDraftInput = useMemo<PowerCalculatorDraftInput>(() => ({
    mode,
    area,
    height,
    options,
    includeAccessories,
    energySource,
    systemType,
    heatingType,
    hasGas,
  }), [mode, area, height, options, includeAccessories, energySource, systemType, heatingType, hasGas]);
  const currentBaseSignature = useMemo(() => buildPowerCalculatorBaseSignature(currentDraftInput), [currentDraftInput]);
  const isResultStale = Boolean(result && draft.baseSignature && draft.baseSignature !== currentBaseSignature);
  const visibleResult = isResultStale ? null : result;
  const visibleRecommendations = isResultStale ? null : recommendations;
  const visiblePickedProducts = isResultStale ? [] : pickedProducts;

  useEffect(() => {
    if (isResultStale) {
      setResult(null);
      setRecommendations(null);
      setPickedProducts([]);
      setPhase('idle');
    }
  }, [isResultStale]);

  const resetPowerCalculator = () => {
    clearPowerCalculatorDraft();
    setMode('cooling');
    setArea('20');
    setHeight('2.7');
    setOptions([]);
    setIncludeAccessories(true);
    setResult(null);
    setRecommendations(null);
    setEnergySource('');
    setSystemType('');
    setPickedProducts([]);
    setHeatingType('');
    setHasGas(null);
    setPhase('idle');
    setError('');
    setLoading(false);
    setRecommendationLoading(false);
    setEmailSending(false);
  };

  useEffect(() => {
    if (!hasMeaningfulPowerCalculatorDraft(currentDraftInput, result, recommendations, pickedProducts)) {
      clearPowerCalculatorDraft();
      return;
    }
    writePowerCalculatorDraft(buildPowerCalculatorDraftPayload(currentDraftInput, result, recommendations, pickedProducts, currentBaseSignature));
  }, [currentBaseSignature, currentDraftInput, result, recommendations, pickedProducts]);

  const calculate = async (animate = true) => {
    // Auth guard — stop calculation if not registered
    if (!isAuthenticated) {
      navigate('/auth?redirect=/tools/power-calculator');
      return;
    }

    setLoading(true);
    setError('');
    setRecommendations(null);
    if (animate) {
      setPhase('analyzing');
      setTimeout(() => setPhase('matching'), 650);
    }
    try {
      const body: any = { mode, area: Number(area), ceilingHeight: Number(height), options, includeAccessories };
      // Pass heating-specific params if in heating mode and type selected
      if (mode === 'heating' && heatingType) {
        body.heatingType = heatingType;
        body.hasGas = hasGas === true;
      }
      const [data] = await Promise.all([
        api<CalcResult>('/tools/power-calculator', { method: 'POST', body: JSON.stringify(body) }),
        animate ? new Promise((resolve) => setTimeout(resolve, 1250)) : Promise.resolve(),
      ]);
      setResult(data);
      setPhase('done');
      window.history.replaceState(null, '', selectionUrl);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    } catch (err: any) {
      setError(err?.message || 'Не удалось выполнить расчёт');
      setPhase('idle');
    } finally {
      setLoading(false);
    }
  };

  const requestRecommendations = async (source: EnergySource, nextSystem: SystemType) => {
    if (!result) return;
    setEnergySource(source);
    setSystemType(nextSystem);
    setRecommendationLoading(true);
    setError('');
    try {
      const data = await api<RecommendationResult>('/tools/power-calculator/recommendations', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          area: Number(area),
          ceilingHeight: Number(height),
          requiredPowerKw: result.requiredPowerKw,
          energySource: source,
          systemType: nextSystem,
          includeAccessories,
        }),
      });
      setRecommendations(data);
      window.history.replaceState(null, '', `/tools/power-calculator?${new URLSearchParams({ mode, area, height, accessories: includeAccessories ? '1' : '0', ...(options.length ? { options: options.join(',') } : {}), ...(heatingType ? { heatingType } : {}), ...(hasGas !== null ? { hasGas: hasGas ? 'true' : 'false' } : {}), energy: source, system: nextSystem }).toString()}`);
    } catch (err: any) {
      setError(err?.message || 'Не удалось подобрать оборудование');
    } finally {
      setRecommendationLoading(false);
    }
  };

  useEffect(() => {
    if (result && !hasQueryParams) return;
    calculate(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (result && energySource && systemType) requestRecommendations(energySource, systemType);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeAccessories]);

  const toggleOption = (key: string) => setOptions((prev) => prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]);
  const addProductToCart = (product: CalcProduct) => addToCart({ productId: product.id, slug: product.slug, sku: product.sku, name: product.name, price: product.price || 0, image: product.image });
  const pickProduct = (product: CalcProduct) => setPickedProducts((prev) => prev.some((item) => item.id === product.id) ? prev : [...prev, product]);
  const currentMainProducts = recommendations?.mainProducts || result?.mainProducts || [];
  const currentAccessories = includeAccessories ? (recommendations?.accessories || result?.accessories || []) : [];
  const addSelectionToCart = () => {
    if (!result) return;
    const products = pickedProducts.length ? pickedProducts : [...currentMainProducts.slice(0, 1), ...currentAccessories];
    products.forEach(addProductToCart);
    navigate('/cart');
  };
  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${selectionUrl}`);
    alert('Ссылка на подбор скопирована');
  };
  const managerRequest = () => {
    const systemText = systemType ? `, система: ${systemType}` : '';
    const intent = result ? `Подбор ${mode === 'cooling' ? 'охлаждения' : 'отопления'}: ${area} м², ${height} м, ${result.requiredPowerKw} кВт, диапазон ${result.recommendedRange}${systemText}` : 'Подбор по калькулятору мощности';
    navigate(`/contacts?intent=${encodeURIComponent(intent)}`);
  };
  const sendEmail = async () => {
    if (!currentUser?.email) {
      alert('Для отправки на e-mail необходимо зарегистрироваться и указать email.');
      return;
    }
    const systemText = systemType ? `Система: ${systemLabels[(systemType as SystemType)] || systemType}` : 'Система: ещё не выбрана';
    const modeText = mode === 'cooling' ? 'охлаждения' : 'отопления';
    const productLinesHtml = currentMainProducts.map((p) =>
      `<tr style="border-bottom:1px solid #e5e7eb"><td style="padding:8px 4px">${p.image ? `<img src="${p.image}" width="48" height="48" style="object-fit:contain;border-radius:6px" />` : ''}</td><td style="padding:8px 4px"><b>${p.name}</b><br/><span style="color:#6b7280;font-size:12px">${p.brand} · арт. ${p.article || p.sku}</span></td><td style="padding:8px 4px;text-align:right;white-space:nowrap">${p.powerKw ? p.powerKw + ' кВт' : ''}</td><td style="padding:8px 4px;text-align:right;font-weight:600;white-space:nowrap">${formatPrice(p.price, p.currency)}</td></tr>`
    ).join('\n');
    const accessoryLinesHtml = includeAccessories && currentAccessories.length
      ? `<h3 style="margin-top:20px;font-size:14px;color:#6b7280">Сопутствующие товары</h3><table style="width:100%;border-collapse:collapse;font-size:13px">${currentAccessories.map((p) =>
          `<tr style="border-bottom:1px solid #f3f4f6"><td style="padding:6px 4px">${p.image ? `<img src="${p.image}" width="40" height="40" style="object-fit:contain;border-radius:4px" />` : ''}</td><td style="padding:6px 4px"><b>${p.name}</b><br/><span style="color:#9ca3af;font-size:11px">${p.brand}</span></td><td style="padding:6px 4px;text-align:right;font-weight:600;white-space:nowrap">${formatPrice(p.price, p.currency)}</td></tr>`
        ).join('\n')}</table>`
      : '';
    const htmlBody = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Inter,system-ui,sans-serif;max-width:640px;margin:0 auto;padding:24px;color:#1f2937">
      <div style="text-align:center;padding:24px 0;border-bottom:2px solid #d63a3b;margin-bottom:24px">
        <h1 style="font-size:20px;margin:0;color:#111827">OhmX.am</h1>
        <p style="margin:4px 0 0;color:#6b7280;font-size:13px">ENGINEERING EQUIPMENT</p>
      </div>
      <h2 style="font-size:18px;margin:0 0 16px">Подбор ${modeText}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px">
        <tr><td style="padding:4px 0;color:#6b7280">Площадь / высота</td><td style="padding:4px 0;text-align:right;font-weight:600">${area} м² · ${height} м</td></tr>
        <tr><td style="padding:4px 0;color:#6b7280">Расчётная мощность</td><td style="padding:4px 0;text-align:right;font-weight:600">${result?.requiredPowerKw || '?'} кВт</td></tr>
        <tr><td style="padding:4px 0;color:#6b7280">Диапазон</td><td style="padding:4px 0;text-align:right;font-weight:600">${result?.recommendedRange || '?'}</td></tr>
        <tr><td style="padding:4px 0;color:#6b7280">${systemText.split(':')[0]}</td><td style="padding:4px 0;text-align:right;font-weight:600">${systemText.split(':')[1] || systemText}</td></tr>
      </table>
      <h3 style="font-size:14px;color:#6b7280;margin-bottom:8px">Оборудование</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px">${productLinesHtml}</table>
      ${accessoryLinesHtml}
      <p style="margin-top:24px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af">
        <a href="${window.location.origin}${selectionUrl}" style="color:#d63a3b">Открыть подбор на сайте</a><br/>
        OhmX.am — инженерное оборудование
      </p>
    </body></html>`;
    const textBody = `Подбор ${modeText}\n\nПлощадь: ${area} м²\nВысота: ${height} м\nМощность: ${result?.requiredPowerKw || '?'} кВт\nДиапазон: ${result?.recommendedRange || '?'}\n${systemText}\n\nСсылка: ${window.location.origin}${selectionUrl}`;
    try {
      setEmailSending(true);
      const resp = await api('/tools/power-calculator/email', {
        method: 'POST',
        body: JSON.stringify({ email: currentUser.email, subject: `Подбор ${modeText} — OhmX.am`, htmlBody, textBody }),
      });
      if ((resp as any)?.ok) {
        alert('Подбор отправлен на ваш e-mail');
      } else {
        alert('Ошибка отправки: ' + ((resp as any)?.error || 'SMTP не настроен'));
      }
    } catch (err: any) {
      alert('Ошибка отправки: ' + (err?.message || 'сетевая ошибка'));
    } finally {
      setEmailSending(false);
    }
  };

  const handleHeatingTypeSelect = (type: HeatingType) => {
    setHeatingType(type);
    setHasGas(null); // reset gas choice when switching
    setSystemType('');
    setEnergySource('');
    setRecommendations(null);
  };

  return (
    <div className="page space-y-6" style={{ paddingBottom: '8rem' }}>
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Инструменты', to: '/tools' }, { label: 'Калькулятор мощности' }]} />
      <section className="rounded-[28px] bg-surface p-5 shadow-sm ring-1 ring-line md:p-8">
        <div className="section-caption">Инструменты OhmX.am</div>
        <h1 className="mt-2 text-3xl font-bold text-fg-strong md:text-4xl">Калькулятор мощности охлаждения/отопления</h1>
        <p className="mt-3 max-w-3xl text-fg-muted">Предварительно рассчитайте требуемую мощность оборудования в кВт. Выберите тип системы и получите реальные товары из базы сайта.</p>
      </section>

      {!isAuthenticated ? (
        <section className="panel overflow-hidden p-0">
          <div className="bg-gradient-to-r from-primary/10 to-transparent p-8 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/20 text-4xl">🔒</div>
            <h2 className="text-2xl font-bold text-fg-strong">Для расчёта необходима регистрация</h2>
            <p className="mt-3 mx-auto max-w-lg text-fg-muted">Зарегистрируйтесь или войдите в аккаунт, чтобы использовать калькулятор мощности и получать персональные подборки оборудования.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/auth?redirect=/tools/power-calculator" className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-base">
                Зарегистрироваться
              </Link>
              <Link to="/auth?redirect=/tools/power-calculator" className="btn-secondary inline-flex items-center gap-2 px-8 py-4 text-base">
                Войти
              </Link>
            </div>
          </div>
        </section>
      ) : (currentUser && !currentUser.email) ? (
        <section className="panel p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warn/20 text-2xl">✉️</div>
            <div>
              <h3 className="font-bold text-fg-strong">Укажите email в профиле</h3>
              <p className="mt-1 text-sm text-fg-muted">Для отправки результатов расчёта на e-mail добавьте email в настройках профиля.</p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <section className="panel h-fit p-5">
          <h2 className="text-xl font-bold text-fg-strong">Данные помещения</h2>

          {/* Mode Toggle */}
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-card p-1">
            <button
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                mode === 'cooling' ? 'bg-surface text-primary shadow' : 'text-fg-muted'
              }`}
              onClick={() => { setMode('cooling'); setHeatingType(''); setHasGas(null); setOptions([]); setEnergySource(''); setSystemType(''); setResult(null); setPhase('idle'); setRecommendations(null); }}
            >
              <Snowflake className={`h-5 w-5 ${mode === 'cooling' ? 'text-primary' : 'text-fg-muted'}`} />
              Охлаждение
            </button>
            <button
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                mode === 'heating' ? 'bg-surface text-primary shadow' : 'text-fg-muted'
              }`}
              onClick={() => { setMode('heating'); setOptions([]); setEnergySource(''); setSystemType(''); setResult(null); setPhase('idle'); setRecommendations(null); }}
            >
              <Flame className={`h-5 w-5 ${mode === 'heating' ? 'text-primary' : 'text-fg-muted'}`} />
              Отопление
            </button>
          </div>

          {/* NEW: Inline heating type selection — appears magically when heating is selected */}
          {mode === 'heating' && (
            <div className="mt-4 animate-[fadeSlideUp_0.4s_ease-out]">
              <div className="section-caption mb-3">Тип отопления</div>
              <div className="grid grid-cols-2 gap-3">
                <HeatingTypeCard
                  type="water"
                  active={heatingType === 'water'}
                  icon={<span>🔥</span>}
                  title="Водяное"
                  text="Котёл + радиаторы / тёплый пол"
                  onClick={() => handleHeatingTypeSelect('water')}
                />
                <HeatingTypeCard
                  type="electric"
                  active={heatingType === 'electric'}
                  icon={<span>⚡</span>}
                  title="Электрическое"
                  text="Конвектор / насос / кабель"
                  onClick={() => handleHeatingTypeSelect('electric')}
                />
              </div>

              {/* Gas availability — mandatory for water heating */}
              {heatingType === 'water' && (
                <div className="mt-3 animate-[fadeSlideUp_0.3s_ease-out]">
                  <div className="section-caption mb-2">Наличие газа *</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setHasGas(true)}
                      className={`flex-1 rounded-2xl border-2 p-4 text-center font-semibold transition-all duration-200 ${
                        hasGas === true
                          ? 'border-primary bg-primary/10 text-primary shadow-sm'
                          : 'border-line bg-card text-fg-muted hover:border-line/80'
                      }`}
                    >
                      <div className="text-2xl">🔥</div>
                      <div className="mt-1">Есть газ</div>
                    </button>
                    <button
                      onClick={() => setHasGas(false)}
                      className={`flex-1 rounded-2xl border-2 p-4 text-center font-semibold transition-all duration-200 ${
                        hasGas === false
                          ? 'border-primary bg-primary/10 text-primary shadow-sm'
                          : 'border-line bg-card text-fg-muted hover:border-line/80'
                      }`}
                    >
                      <div className="text-2xl">⚡</div>
                      <div className="mt-1">Нет газа</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Electric sub-types — show when electric heating selected */}
              {heatingType === 'electric' && (
                <div className="mt-3 animate-[fadeSlideUp_0.3s_ease-out] space-y-2">
                  <div className="section-caption mb-2">Тип системы</div>
                  {electricSystems.map((item) => (
                    <SystemCard
                      key={item.type}
                      active={systemType === item.type}
                      title={item.title}
                      text={item.text}
                      icon={item.icon}
                      onClick={async () => {
                        setSystemType(item.type);
                        setEnergySource('electric');
                        // If we already have a result, re-calculate with this system type
                        if (result) {
                          setRecommendationLoading(true);
                          try {
                            const data = await api<RecommendationResult>('/tools/power-calculator/recommendations', {
                              method: 'POST',
                              body: JSON.stringify({
                                mode,
                                area: Number(area),
                                ceilingHeight: Number(height),
                                requiredPowerKw: result.requiredPowerKw,
                                energySource: 'electric',
                                systemType: item.type,
                                includeAccessories,
                              }),
                            });
                            setRecommendations(data);
                          } catch (err: any) {
                            setError(err?.message || 'Не удалось подобрать оборудование');
                          } finally {
                            setRecommendationLoading(false);
                          }
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Area & Height fields */}
          <label className="mt-4 block text-sm font-semibold text-fg-soft">Площадь помещения, м²</label>
          <input className="field mt-2" type="number" min="1" value={area} onChange={(e) => setArea(e.target.value)} required />
          <label className="mt-4 block text-sm font-semibold text-fg-soft">Высота потолка, м</label>
          <input className="field mt-2" type="number" min="1" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)} required />

          {/* Additional options */}
          <details className="mt-4 rounded-2xl border border-line bg-card p-4">
            <summary className="cursor-pointer font-semibold text-fg">Дополнительно</summary>
            <div className="mt-3 space-y-2">
              {optionList.map(([key, label]) => (
                <label key={key} className="flex items-start gap-3 rounded-xl bg-surface p-3 text-sm text-fg-soft">
                  <input type="checkbox" className="mt-1" checked={options.includes(key)} onChange={() => toggleOption(key)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </details>

          {/* Accessories checkbox */}
          <label className="mt-4 flex items-center gap-3 rounded-2xl border border-line p-4 text-sm font-semibold text-fg">
            <input type="checkbox" checked={includeAccessories} onChange={(e) => setIncludeAccessories(e.target.checked)} />
            Добавить сопутствующие товары
          </label>

          {/* Calculate button */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              className="btn-primary w-full justify-center py-4 text-base"
              onClick={() => calculate(true)}
              disabled={loading}
            >
              {loading ? 'Считаем…' : 'Рассчитать'}
            </button>
            <button
              className="btn-secondary w-full justify-center py-4 text-base"
              onClick={resetPowerCalculator}
            >
              Сбросить
            </button>
          </div>
          {error ? <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
        </section>

        {/* Results section */}
        <section ref={resultRef} className="space-y-5 scroll-mt-24">
          {phase === 'analyzing' || phase === 'matching' ? (
            <div className="overflow-hidden rounded-[28px] border border-primary/20 bg-surface p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-3xl text-primary">
                  <span className="animate-pulse text-4xl">{phase === 'analyzing' ? '🔍' : '⚡'}</span>
                  <span className="absolute inset-0 rounded-3xl border-2 border-primary/30 animate-ping" />
                </div>
                <div>
                  <div className="section-caption">Engineering analysis</div>
                  <div className="mt-1 text-2xl font-bold text-fg-strong">{phase === 'analyzing' ? 'Анализируем помещение…' : 'Подбираем оборудование…'}</div>
                  <div className="mt-3 h-2 w-56 overflow-hidden rounded-full bg-card"><div className="h-full w-2/3 rounded-full bg-primary transition-all animate-pulse" /></div>
                </div>
              </div>
            </div>
          ) : null}

          {visibleResult && phase === 'done' ? (
            <>
              {/* BIG animated result cards */}
              <CalculatorSummaryCards>
                <CalculatorSummaryCard label="Мощность" accent value={<>{countPower} <span className="text-3xl sm:text-4xl">кВт</span></>} />
                <CalculatorSummaryCard label="Диапазон" delayClassName="ohmx-result-card--delay-1" value={<span className="text-3xl">{visibleResult?.recommendedRange || ''}</span>} />
                <CalculatorSummaryCard label="Объём × коэфф." delayClassName="ohmx-result-card--delay-2" value={<span className="text-3xl">{visibleResult ? `${visibleResult.calculationDetails.volumeM3} м³ · ×${visibleResult.calculationDetails.coefficient}` : ''}</span>} />
              </CalculatorSummaryCards>

              {/* Inline system info for heating */}
              {mode === 'heating' && visibleResult!.heatingType && (
                <CalculatorInfoNote>
                  <strong>Тип отопления:</strong> {visibleResult!.heatingType === 'water' ? 'Водяное' : 'Электрическое'}
                  {visibleResult!.hasGas !== undefined ? <span>, <strong>Газ:</strong> {visibleResult!.hasGas ? 'Есть' : 'Нет'}</span> : null}
                  {visibleResult!.resolvedSystem ? <span>, <strong>Система:</strong> {visibleResult!.resolvedSystem === 'gas_boiler' ? 'Газовый котёл' : visibleResult!.resolvedSystem === 'electric_boiler' ? 'Электрический котёл' : visibleResult!.resolvedSystem}</span> : null}
                </CalculatorInfoNote>
              )}

              <CalculatorInfoNote>
                Расчёт выполнен по площади, высоте потолка и выбранным условиям. {visibleResult!.calculationDetails.disclaimer}
              </CalculatorInfoNote>

              {/* Next step — only show if electric mode without sub-type selected or cooling */}
              {mode === 'cooling' && (
                <div className="panel p-5">
                  <div className="section-caption">Следующий шаг</div>
                  <h2 className="mt-1 text-2xl font-bold text-fg-strong">Выберите тип системы</h2>
                  <p className="mt-2 text-sm text-fg-muted">После расчёта мощности выбираем подход: газовый котёл или электрическое решение.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <SystemCard active={energySource === 'gas'} title="Есть газ" text="Подберём газовый котёл и логически связанные товары котельной." icon="🔥" onClick={() => requestRecommendations('gas', 'gas_boiler')} />
                    <SystemCard active={energySource === 'electric'} title="Только электричество" text="Выберите электрический котёл, heat pump, конвектор или тёплый пол." icon="⚡" onClick={() => { setEnergySource('electric'); setSystemType(''); setRecommendations(null); }} />
                  </div>
                  {energySource === 'electric' ? (
                    <div className="mt-5 grid gap-3 md:grid-cols-2">
                      {electricSystems.map((item) => <SystemCard key={item.type} active={systemType === item.type} title={item.title} text={item.text} icon={item.icon} onClick={() => requestRecommendations('electric', item.type)} />)}
                    </div>
                  ) : null}
                  {recommendationLoading ? <div className="mt-4 rounded-2xl bg-card p-4 text-sm font-semibold text-fg-muted">Подбираем товары по выбранной системе…</div> : null}
                  {/* Email button next to system options */}
                  {currentUser?.email && (
                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-card p-3">
                      <span className="text-sm text-fg-muted">✉️ Получить подбор на e-mail</span>
                      <button className="btn-primary px-4 py-2 text-sm" onClick={sendEmail} disabled={emailSending}>
                        {emailSending ? 'Отправка…' : `Отправить на ${currentUser.email}`}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Selection document */}
              <CalculatorDocumentCard
                id="power-selection-document"
                title="Подбор оборудования"
                actions={<>
                  <button className="btn-secondary" onClick={() => window.print()}>Скачать PDF</button>
                  <button className="btn-secondary" onClick={copyLink}>Скопировать ссылку</button>
                  <button className="btn-secondary" onClick={managerRequest}>Заявка менеджеру</button>
                  {currentUser?.email ? <button className="btn-secondary" onClick={sendEmail} disabled={emailSending}>{emailSending ? 'Отправка…' : '✉️ На e-mail'}</button> : null}
                  <button className="btn-primary" onClick={addSelectionToCart}>В корзину</button>
                </>}
              >
                <div>Тип расчёта: <b>{mode === 'cooling' ? 'Охлаждение' : 'Отопление'}</b></div>
                <div>Площадь / высота: <b>{area} м² · {height} м</b></div>
                <div>Мощность: <b>{visibleResult.requiredPowerKw} кВт</b></div>
                <div>Диапазон: <b>{visibleResult.recommendedRange}</b></div>
                <div>Система: <b>{systemType || (visibleResult.resolvedSystem || 'ещё не выбрана')}</b></div>
                <div>В подборе: <b>{visiblePickedProducts.length ? `${visiblePickedProducts.length} товар(ов)` : 'автоматический комплект'}</b></div>
                <div className="sm:col-span-2">Доп. параметры: <b>{visibleResult.calculationDetails.selectedOptions.map((item) => item.label).join(', ') || 'не выбраны'}</b></div>
                {mode === 'heating' && visibleResult.heatingType ? <>
                  <div>Тип отопления: <b>{visibleResult.heatingType === 'water' ? 'Водяное' : 'Электрическое'}</b></div>
                  {visibleResult.hasGas !== undefined ? <div>Газ: <b>{visibleResult.hasGas ? 'Есть' : 'Нет'}</b></div> : null}
                </> : null}
                {visibleRecommendations?.notes?.length ? <div className="space-y-1 text-sm text-fg-muted sm:col-span-2">{visibleRecommendations.notes.map((note) => <div key={note}>• {note}</div>)}</div> : null}
              </CalculatorDocumentCard>

              {/* Send to email */}
              {currentUser?.email && (
                <div className="panel p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-xl">✉️</div>
                      <div>
                        <div className="font-semibold text-fg-strong">Отправить на e-mail</div>
                        <div className="text-sm text-fg-muted">{currentUser.email}</div>
                      </div>
                    </div>
                    <button className="btn-primary px-6 py-3" onClick={sendEmail} disabled={emailSending}>
                      {emailSending ? 'Отправка…' : 'Отправить'}
                    </button>
                  </div>
                </div>
              )}

              {/* Products */}
              <CalculatorSection title={recommendations ? 'Рекомендуемое оборудование' : 'Основное оборудование'}>
                {currentMainProducts.length ? currentMainProducts.map((product) => <ProductRow key={product.id} product={product} onAdd={addProductToCart} onPick={pickProduct} />) : <div className="panel p-5 text-fg-muted">Подходящие товары не найдены. Отправьте заявку менеджеру для ручного подбора.</div>}
              </CalculatorSection>
              {includeAccessories ? (
                <CalculatorSection title="Сопутствующие товары" action={<button className="btn-secondary" onClick={() => setIncludeAccessories(false)}>Убрать аксессуары</button>}>
                  {currentAccessories.length ? currentAccessories.map((product) => <ProductRow key={product.id} product={product} accessory onAdd={addProductToCart} onPick={pickProduct} />) : <div className="panel p-5 text-fg-muted">Сопутствующие товары не найдены.</div>}
                </CalculatorSection>
              ) : null}
            </>
          ) : phase === 'idle' && isAuthenticated ? (
            <div className="panel p-8 text-fg-muted">
              {mode === 'heating' && !heatingType
                ? 'Выберите тип отопления, заполните данные помещения и нажмите «Рассчитать».'
                : 'Заполните форму и нажмите «Рассчитать».'}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}