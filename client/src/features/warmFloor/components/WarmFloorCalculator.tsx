// client/src/features/warmFloor/components/WarmFloorCalculator.tsx

import { useEffect } from 'react';
import { useWarmFloorStore } from '../store/useWarmFloorStore';
import { ManagedImage } from '../../../components/ManagedImage';
import { useStore } from '../../../store/useStore';
import { Check, Info, Flame, Snowflake, ChevronRight, ArrowLeft } from '../../../components/Icons';

const ROOM_LABELS: Record<string, string> = {
  bathroom: 'Ванная комната',
  kitchen: 'Кухня',
  living_room: 'Гостиная',
  bedroom: 'Спальня',
  balcony: 'Балкон / Лоджия',
  corridor: 'Коридор / Прихожая',
  local_zone: 'Локальная зона',
  other: 'Другое',
};

const ROOM_HINTS: Record<string, string> = {
  bathroom: 'Влажная зона: защита и датчик пола обязательны.',
  kitchen: 'Исключите гарнитур и крупную технику из зоны укладки.',
  living_room: 'Комфортный режим чаще требует умеренной мощности.',
  bedroom: 'Лучше мягкий комфортный подогрев без перегрева покрытия.',
  balcony: 'Обычно нужен повышенный запас мощности и проверка утепления.',
  corridor: 'Подходит локальный комфортный подогрев проходной зоны.',
  local_zone: 'Для зоны у зеркала, рабочего места или входа.',
  other: 'Уточните пирог пола и требования к покрытию.',
};

const HEATING_LABELS: Record<string, string> = {
  comfort_floor: 'Комфортный пол',
  additional_heating: 'Дополнительный обогрев',
  main_heating: 'Основное отопление',
  local_zone: 'Локальный обогрев',
};

const HEATING_HINTS: Record<string, string> = {
  comfort_floor: 'Чтобы плитка или камень не были холодными.',
  additional_heating: 'Помогает основной системе отопления.',
  main_heating: 'Требуется отдельный расчёт теплопотерь.',
  local_zone: 'Небольшая зона с быстрым эффектом.',
};

const COVERING_LABELS: Record<string, string> = {
  tile: 'Плитка',
  porcelain: 'Керамогранит',
  stone: 'Камень',
  laminate: 'Ламинат',
  vinyl: 'Виниловая плитка (LVT)',
  engineered_wood: 'Инженерная доска',
  other: 'Другое',
};

const COVERING_HINTS: Record<string, string> = {
  tile: 'Лучший сценарий для кабелей и матов.',
  porcelain: 'Хорошая теплопередача, можно брать мат или кабель.',
  stone: 'Требует аккуратного контроля температуры.',
  laminate: 'Нужен паспорт покрытия и лимит температуры пола.',
  vinyl: 'Ограничьте мощность и температуру по паспорту LVT.',
  engineered_wood: 'Только после проверки допустимости нагрева.',
  other: 'Совместимость нужно подтвердить до покупки.',
};

const SUBSTRATE_LABELS: Record<string, string> = {
  concrete_screed: 'Бетонная стяжка',
  tile_adhesive: 'Плиточный клей',
  old_tile: 'Старая плитка',
  wood: 'Деревянный пол',
  insulation_board: 'Теплоизоляционная плита',
  other: 'Другое',
};

const SUBSTRATE_HINTS: Record<string, string> = {
  concrete_screed: 'Гибкий вариант: кабель в стяжку или мат по проекту.',
  tile_adhesive: 'Обычно выбирают тонкий нагревательный мат.',
  old_tile: 'Чаще мат в клеевой слой без поднятия пола.',
  wood: 'Нужно отдельное сухое/специальное решение.',
  insulation_board: 'Проверьте совместимость плиты и клеевого состава.',
  other: 'Нужна проверка основания перед подбором.',
};

const INSULATION_LABELS: Record<string, string> = {
  poor: 'Плохая',
  standard: 'Стандартная',
  good: 'Хорошая',
};

const INSULATION_HINTS: Record<string, string> = {
  poor: 'Старый фонд, холодное основание или балкон.',
  standard: 'Современное жильё без явных теплопотерь.',
  good: 'Энергоэффективный дом или утеплённый пирог пола.',
};

const SYSTEM_LABELS: Record<string, string> = {
  auto: 'Авто-подбор',
  mat: 'Нагревательный мат',
  cable: 'Нагревательный кабель',
};

const SYSTEM_HINTS: Record<string, string> = {
  auto: 'OhmX сам выберет мат или кабель по покрытию, основанию и наличию.',
  mat: 'Тонкий слой, плиточный клей, быстрый монтаж.',
  cable: 'Гибкая раскладка, стяжка, сложная форма помещения.',
};

const formatNumber = (value: unknown, digits = 1) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return number.toLocaleString('ru-RU', { maximumFractionDigits: digits });
};

const normalizeWarnings = (warnings: unknown): string[] => {
  if (!Array.isArray(warnings)) return [];
  return warnings.map((item) => (typeof item === 'string' ? item : item?.text || String(item))).filter(Boolean);
};

const availabilityClass = (status?: string) => {
  if (status === 'in_stock') return 'bg-ok/10 border-ok/20 text-ok';
  if (status === 'low_stock') return 'bg-warn/10 border-warn/20 text-warn';
  return 'bg-surface border-line text-fg-muted';
};

export function WarmFloorCalculator() {
  const {
    settings,
    isLoading,
    error,
    area,
    installationAreaM2,
    roomType,
    heatingType,
    covering,
    substrate,
    insulationLevel,
    systemType,
    selectedBrand,
    result,
    recommendedProducts,
    accessoryProducts,
    currentStepIndex,
    isGuided,
    setInput,
    calculate,
    reset,
    loadSettings,
    nextStep,
    prevStep,
    startGuided,
    selectBrand,
  } = useWarmFloorStore();

  const addToCart = useStore((s) => s.addToCart);

  useEffect(() => {
    if (!settings && !isLoading) loadSettings();
  }, [settings, isLoading, loadSettings]);

  if (isLoading && !settings) {
    return (
      <div className="flex h-64 items-center justify-center rounded-[28px] border border-line bg-surface shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <div className="text-sm text-fg-muted">Загрузка инженерных правил...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[28px] border border-primary/20 bg-primary/5 p-6 text-center shadow-sm">
        <div className="mb-2 text-lg font-black text-primary">Калькулятор не смог получить данные</div>
        <div className="mb-4 text-sm text-fg-muted">{error}</div>
        <button onClick={() => loadSettings()} className="btn-primary px-6">Попробовать снова</button>
      </div>
    );
  }

  if (!settings) return null;

  const brandOptions = settings.brandSelection?.options || [];
  const selectedBrandOption = brandOptions.find((brand) => brand.id === selectedBrand);
  const progress = Math.round(((currentStepIndex + 1) / 9) * 100);
  const usefulAreaPercent = area > 0 ? Math.round((installationAreaM2 / area) * 100) : 0;
  const resultWarnings = normalizeWarnings(result?.warnings);

  const steps = [
    {
      id: 'roomType',
      eyebrow: 'Помещение',
      title: 'Где будет тёплый пол?',
      description: 'От помещения зависит базовая мощность, влажная зона и запас по нагреву.',
      options: Object.keys(settings.powerPresetsWm2 || {}).map((key) => ({ value: key, label: ROOM_LABELS[key] || key, hint: ROOM_HINTS[key] })),
      value: roomType,
      onSelect: (value: string) => { setInput({ roomType: value as any }); nextStep(); },
    },
    {
      id: 'roomAreaM2',
      eyebrow: 'Площадь',
      title: 'Общая площадь помещения',
      description: 'Введите полную площадь комнаты. На следующем шаге исключим мебель, ванну, кухню и технику.',
      type: 'number',
      value: area,
      onChange: (value: number) => setInput({ area: value, installationAreaM2: Math.min(installationAreaM2 || value, value) }),
      onNext: () => { setInput({ installationAreaM2: installationAreaM2 > 0 ? Math.min(installationAreaM2, area) : Number((area * 0.8).toFixed(1)) }); nextStep(); },
    },
    {
      id: 'installationAreaM2',
      eyebrow: 'Зона укладки',
      title: 'Полезная площадь укладки',
      description: 'Не укладывайте кабель/мат под стационарную мебель без вентиляционного зазора.',
      type: 'number',
      value: installationAreaM2,
      helper: `${usefulAreaPercent || 0}% от общей площади. Обычно полезная зона — 65–90%.`,
      onChange: (value: number) => setInput({ installationAreaM2: Math.min(value, area) }),
      onNext: () => nextStep(),
    },
    {
      id: 'substrateType',
      eyebrow: 'Основание',
      title: 'Какой пирог пола?',
      description: 'Основание определяет, можно ли использовать мат, свободный кабель или нужен спецпроект.',
      options: Object.keys(SUBSTRATE_LABELS).map((key) => ({ value: key, label: SUBSTRATE_LABELS[key], hint: SUBSTRATE_HINTS[key] })),
      value: substrate,
      onSelect: (value: string) => { setInput({ substrate: value as any }); nextStep(); },
    },
    {
      id: 'floorCovering',
      eyebrow: 'Покрытие',
      title: 'Финишное покрытие пола',
      description: 'Для ламината, LVT и дерева особенно важен температурный лимит покрытия.',
      options: Object.keys(settings.coveringCompatibility || {}).map((key) => ({ value: key, label: COVERING_LABELS[key] || key, hint: COVERING_HINTS[key] })),
      value: covering,
      onSelect: (value: string) => { setInput({ covering: value as any }); nextStep(); },
    },
    {
      id: 'heatingPurpose',
      eyebrow: 'Режим',
      title: 'Для чего нужен нагрев?',
      description: 'Комфортный пол и основное отопление — разные сценарии по мощности и рискам.',
      options: ['comfort_floor', 'additional_heating', 'main_heating'].map((key) => ({ value: key, label: HEATING_LABELS[key], hint: HEATING_HINTS[key] })),
      value: heatingType,
      onSelect: (value: string) => { setInput({ heatingType: value as any }); nextStep(); },
    },
    {
      id: 'insulationLevel',
      eyebrow: 'Теплопотери',
      title: 'Уровень теплоизоляции',
      description: 'Это влияет на инженерную проверку и предупреждения по запасу мощности.',
      options: Object.keys(INSULATION_LABELS).map((key) => ({ value: key, label: INSULATION_LABELS[key], hint: INSULATION_HINTS[key] })),
      value: insulationLevel,
      onSelect: (value: string) => { setInput({ insulationLevel: value as any }); nextStep(); },
    },
    {
      id: 'systemType',
      eyebrow: 'Система',
      title: 'Мат, кабель или авто-подбор?',
      description: 'Если не уверены — оставьте авто-подбор: он учитывает покрытие, основание и наличие товаров.',
      options: ['auto', 'mat', 'cable'].map((key) => ({ value: key, label: SYSTEM_LABELS[key], hint: SYSTEM_HINTS[key] })),
      value: systemType,
      onSelect: (value: string) => { setInput({ systemType: value as any }); nextStep(); },
    },
    {
      id: 'brand',
      eyebrow: 'Бренд',
      title: settings.brandSelection?.question || 'Предпочтительный бренд',
      description: settings.brandSelection?.note || 'Можно оставить профессиональный авто-подбор по наличию и совместимости.',
      type: 'brand',
      onNext: () => calculate(),
    },
  ];

  const currentStep = steps[currentStepIndex];

  if (!result && !isGuided) {
    return (
      <section className="relative overflow-hidden rounded-[34px] border border-line bg-gradient-to-br from-card via-surface to-primary/5 p-6 shadow-sm md:p-10">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-warn/10 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-primary">
              <Flame className="h-4 w-4" /> Engineering calculator v3
            </div>
            <h2 className="max-w-3xl text-3xl font-black tracking-tight text-fg-strong md:text-5xl">
              Профессиональный подбор электрического тёплого пола
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-fg-soft">
              Рассчитывает полезную площадь, мощность, шаг кабеля, метраж монтажной ленты, терморегулятор и аксессуары. Учитывает основание, покрытие, влажную зону, бренд и реальные товары каталога.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                ['🔥', 'Кабель / мат', 'авто-выбор системы'],
                ['🧱', 'Пирог пола', 'основание + покрытие'],
                ['✅', 'Комплект', 'регулятор + защита'],
              ].map(([icon, title, text]) => (
                <div key={title} className="rounded-3xl border border-line bg-surface/70 p-4">
                  <div className="text-2xl">{icon}</div>
                  <div className="mt-2 text-sm font-black text-fg-strong">{title}</div>
                  <div className="mt-1 text-xs text-fg-muted">{text}</div>
                </div>
              ))}
            </div>
            <button onClick={startGuided} className="btn-primary mt-8 w-full rounded-3xl py-5 text-lg font-black shadow-xl shadow-primary/25 sm:w-auto sm:px-10">
              Начать профессиональный расчёт
            </button>
          </div>

          <div className="rounded-[32px] border border-line bg-card/80 p-5 shadow-sm backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-fg-faint">Что будет на выходе</div>
                <div className="mt-1 text-xl font-black text-fg-strong">Готовый инженерный чек-лист</div>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Snowflake className="h-6 w-6" />
              </div>
            </div>
            <div className="space-y-3">
              {['Расчётная и фактическая мощность, Вт/м²', 'Шаг укладки кабеля или площадь мата', 'Монтажная лента с запасом', 'Терморегулятор, датчик, гофра, защита', 'Предупреждения перед покупкой и монтажом'].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-line bg-surface/60 p-3 text-sm text-fg-soft">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (isGuided && currentStep) {
    return (
      <div className="mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-8 duration-500">
        <div className="mb-5 flex items-center justify-between gap-4 px-1 text-xs font-black uppercase tracking-widest text-fg-faint">
          <span>Шаг {currentStepIndex + 1} из {steps.length} · {progress}%</span>
          <button onClick={reset} className="rounded-full px-3 py-2 hover:bg-surface hover:text-primary">Сбросить</button>
        </div>
        <div className="mb-8 h-2 w-full overflow-hidden rounded-full bg-surface ring-1 ring-line">
          <div className="h-full rounded-full bg-gradient-to-r from-primary to-warn transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        <section className="grid gap-5 lg:grid-cols-[0.72fr_0.28fr]">
          <div className="rounded-[32px] border border-line bg-card p-5 shadow-sm md:p-8">
            <div className="mb-8 flex items-start gap-4">
              {currentStepIndex > 0 && (
                <button onClick={prevStep} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface hover:border-primary hover:text-primary">
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
              <div>
                <div className="section-caption !mb-2">{currentStep.eyebrow}</div>
                <h2 className="text-2xl font-black tracking-tight text-fg-strong md:text-4xl">{currentStep.title}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-fg-muted">{currentStep.description}</p>
              </div>
            </div>

            {currentStep.options && (
              <div className="grid gap-3 md:grid-cols-2">
                {currentStep.options.map((opt) => {
                  const active = currentStep.value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => currentStep.onSelect?.(opt.value)}
                      className={`group flex min-h-[112px] items-start justify-between gap-4 rounded-3xl border-2 p-5 text-left transition-all ${active ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10' : 'border-line bg-surface/50 hover:border-primary/50 hover:bg-surface'}`}
                    >
                      <span>
                        <span className={`block text-base font-black ${active ? 'text-primary' : 'text-fg-strong'}`}>{opt.label}</span>
                        {opt.hint && <span className="mt-2 block text-xs leading-5 text-fg-muted">{opt.hint}</span>}
                      </span>
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${active ? 'border-primary bg-primary' : 'border-line group-hover:border-primary/60'}`}>
                        {active && <Check className="h-4 w-4 text-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentStep.type === 'number' && (
              <div className="space-y-5">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max={currentStep.id === 'installationAreaM2' ? area : undefined}
                    step="0.1"
                    value={currentStep.value}
                    onChange={(event) => currentStep.onChange?.(parseFloat(event.target.value) || 0)}
                    className="field w-full rounded-[28px] bg-surface px-6 py-7 text-center text-4xl font-black ring-2 ring-line focus:border-primary focus:ring-primary"
                    autoFocus
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-xl font-black text-fg-faint">м²</div>
                </div>
                {currentStep.helper && <div className="rounded-2xl border border-line bg-surface/60 p-4 text-sm text-fg-muted">{currentStep.helper}</div>}
                <button
                  onClick={currentStep.onNext}
                  disabled={Number(currentStep.value) <= 0 || (currentStep.id === 'installationAreaM2' && Number(currentStep.value) > area)}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-3xl py-5 text-lg font-black shadow-lg shadow-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Продолжить <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}

            {currentStep.type === 'brand' && (
              <div className="space-y-6">
                <div className="grid gap-3 md:grid-cols-2">
                  <button
                    onClick={() => selectBrand(null as any)}
                    className={`rounded-3xl border-2 p-5 text-left transition-all ${!selectedBrand ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10' : 'border-line bg-surface/50 hover:border-primary/50'}`}
                  >
                    <div className="text-base font-black text-fg-strong">Профессиональный авто-подбор</div>
                    <div className="mt-2 text-xs leading-5 text-fg-muted">Сортировка по совместимости, наличию, цене и мощности без жёсткой привязки к бренду.</div>
                  </button>
                  {brandOptions.map((brand) => {
                    const active = selectedBrand === brand.id;
                    return (
                      <button
                        key={brand.id}
                        onClick={() => selectBrand(brand.id as any)}
                        className={`rounded-3xl border-2 p-5 text-left transition-all ${active ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10' : 'border-line bg-surface/50 hover:border-primary/50'}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className={`text-base font-black ${active ? 'text-primary' : 'text-fg-strong'}`}>{brand.name}</div>
                          {active && <Check className="h-5 w-5 text-primary" />}
                        </div>
                        <div className="mt-2 text-xs leading-5 text-fg-muted">{brand.strengths}</div>
                        <div className="mt-3 text-[11px] font-bold text-fg-faint">{brand.note}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-3xl border border-line bg-surface/60 p-5">
                  <div className="mb-4 text-xs font-black uppercase tracking-widest text-fg-faint">Проверьте параметры</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      ['Помещение', ROOM_LABELS[roomType]],
                      ['Общая площадь', `${formatNumber(area)} м²`],
                      ['Площадь укладки', `${formatNumber(installationAreaM2)} м²`],
                      ['Основание', SUBSTRATE_LABELS[substrate]],
                      ['Покрытие', COVERING_LABELS[covering]],
                      ['Режим', HEATING_LABELS[heatingType]],
                      ['Изоляция', INSULATION_LABELS[insulationLevel]],
                      ['Система', SYSTEM_LABELS[systemType]],
                      ['Бренд', selectedBrandOption?.shortName || 'Авто'],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl border border-line/40 bg-card/60 p-4">
                        <div className="text-[10px] font-black uppercase tracking-widest text-fg-faint">{label}</div>
                        <div className="mt-1 text-sm font-black text-fg-strong">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={currentStep.onNext}
                  disabled={isLoading}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-3xl py-5 text-xl font-black shadow-xl shadow-primary/25 disabled:opacity-60"
                >
                  {isLoading ? 'Выполняем расчёт...' : 'Получить инженерный результат'}
                </button>
              </div>
            )}
          </div>

          <aside className="rounded-[32px] border border-line bg-surface/70 p-5 shadow-sm">
            <div className="section-caption !mb-3">Живой бриф</div>
            <div className="space-y-3 text-sm">
              {[
                ['Помещение', ROOM_LABELS[roomType]],
                ['Укладка', `${formatNumber(installationAreaM2)} из ${formatNumber(area)} м²`],
                ['Покрытие', COVERING_LABELS[covering]],
                ['Основание', SUBSTRATE_LABELS[substrate]],
                ['Система', SYSTEM_LABELS[systemType]],
                ['Бренд', selectedBrandOption?.shortName || 'Авто'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 border-b border-line/40 pb-3 last:border-0">
                  <span className="text-fg-muted">{label}</span>
                  <span className="text-right font-black text-fg-strong">{value}</span>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-32">
      {result && (
        <div className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700">
          <section className="rounded-[34px] border border-primary/20 bg-gradient-to-br from-card via-surface to-primary/5 p-5 shadow-sm md:p-8">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="section-caption !mb-2">Инженерный отчёт</div>
                <h2 className="text-3xl font-black tracking-tight text-fg-strong md:text-4xl">Расчёт тёплого пола готов</h2>
                <p className="mt-2 max-w-2xl text-sm text-fg-muted">Проверьте мощность, шаг укладки, аксессуары и предупреждения перед покупкой.</p>
              </div>
              <button onClick={reset} className="btn-secondary rounded-2xl px-5 py-3 text-sm font-black">Изменить параметры</button>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: 'Требуется', val: result.requiredTotalPowerW, fallback: (result as any).requiredPowerW, unit: 'Вт', hint: 'по площади и режиму' },
                { label: 'Выбрано', val: result.selectedProductTotalPowerW, fallback: (result as any).selectedPowerW, unit: 'Вт', hint: 'товар каталога' },
                { label: 'Факт. мощность', val: result.actualInstalledPowerWm2, fallback: (result as any).actualPowerWm2, unit: 'Вт/м²', hint: 'по полезной зоне' },
                { label: 'Ток', val: result.actualCurrentA, unit: 'А', hint: 'для защиты' },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-line bg-card/70 p-5 text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-fg-faint">{item.label}</div>
                  <div className="mt-3 text-3xl font-black leading-none text-fg-strong">{formatNumber(item.val ?? item.fallback)}</div>
                  <div className="mt-1 text-xs font-black text-primary">{item.unit}</div>
                  <div className="mt-3 text-[10px] uppercase tracking-widest text-fg-faint">{item.hint}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-primary/10 bg-primary/5 p-5">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Info className="h-5 w-5" /></div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-fg-strong">Монтажные параметры</h3>
                </div>
                <div className="space-y-4">
                  {[
                    ['Шаг укладки кабеля', result.spacingCm, 'см', 'Для свободного кабеля'],
                    ['Монтажная лента', result.mountingTapeLengthM ?? (result as any).mountingTapeM, 'м', 'С учётом запаса'],
                    ['Площадь мата', result.totalMatAreaM2 ?? (result as any).coveredAreaM2, 'м²', 'Фактическое покрытие'],
                    ['Покрытие матом', result.coveragePercent, '%', 'От полезной зоны'],
                    ['Температурный лимит', result.floorTemperatureLimitC, '°C', 'По покрытию'],
                  ].filter(([, value]) => value !== undefined && value !== null).map(([label, value, unit, hint]) => (
                    <div key={label} className="flex items-center justify-between gap-4 border-b border-line/30 pb-4 last:border-0">
                      <div>
                        <div className="text-xs font-black uppercase tracking-widest text-fg-faint">{label}</div>
                        <div className="mt-1 text-sm text-fg-muted">{hint}</div>
                      </div>
                      <div className="text-right text-2xl font-black text-primary">{formatNumber(value)} <span className="text-xs">{unit}</span></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-warn/20 bg-warn/5 p-5">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-warn/10 text-warn"><Info className="h-5 w-5" /></div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-fg-strong">Проверьте перед покупкой</h3>
                </div>
                <ul className="space-y-3">
                  {(resultWarnings.length ? resultWarnings : ['Нагревательный кабель нельзя укорачивать.', 'Не укладывайте под стационарную мебель без вентиляции.', 'Подключение выполняет квалифицированный электрик.']).map((warning) => (
                    <li key={warning} className="flex gap-3 text-sm leading-6 text-fg-soft">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex flex-col gap-3 px-1 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="section-caption !mb-1">Комплекты из каталога</div>
                <h2 className="text-3xl font-black tracking-tight text-fg-strong">Рекомендуемые решения</h2>
              </div>
              <div className="text-sm text-fg-muted">Бренд: <span className="font-black text-fg-strong">{selectedBrandOption?.shortName || 'авто-подбор'}</span></div>
            </div>

            {recommendedProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {recommendedProducts.map((variant: any) => {
                  const product = variant.mainProduct || variant.product || variant;
                  if (!product?.id) return null;
                  const isOptimal = variant.bundleType === 'optimal' || variant.role === 'optimal';
                  const calc = variant.calculation || {};
                  return (
                    <div key={`${variant.bundleType || variant.role || 'variant'}-${product.id}`} className={`group relative flex h-full flex-col overflow-hidden rounded-[30px] border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 ${isOptimal ? 'border-primary ring-2 ring-primary/20' : 'border-line hover:border-primary/40'}`}>
                      {isOptimal && <div className="absolute right-0 top-0 rounded-bl-2xl bg-primary px-4 py-1.5 text-[9px] font-black uppercase tracking-widest text-white">Оптимально</div>}
                      <div className="mb-5 flex gap-4">
                        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-inner">
                          <ManagedImage src={product.image} alt={product.name} variant="product" placeholderTitle={product.name} placeholderSubtitle={product.brand} className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-105" />
                        </div>
                        <div className="min-w-0 flex-1 pt-1">
                          <div className={`mb-2 text-[10px] font-black uppercase tracking-widest ${isOptimal ? 'text-primary' : 'text-fg-faint'}`}>{variant.label || 'Вариант'}</div>
                          <div className="line-clamp-3 text-base font-black leading-tight text-fg-strong">{product.name}</div>
                          <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-fg-faint">{product.brand}{product.article ? ` · ${product.article}` : ''}</div>
                        </div>
                      </div>

                      <div className="mb-5 grid grid-cols-2 gap-2 text-xs">
                        {[
                          ['Мощность', `${formatNumber(calc.selectedProductTotalPowerW ?? calc.selectedPowerW ?? product.powerW ?? (product.powerKw ? product.powerKw * 1000 : null), 0)} Вт`],
                          ['Плотность', `${formatNumber(calc.actualInstalledPowerWm2 ?? calc.actualPowerWm2)} Вт/м²`],
                          ['Шаг/площадь', calc.spacingCm ? `${formatNumber(calc.spacingCm)} см` : calc.totalMatAreaM2 || calc.coveredAreaM2 ? `${formatNumber(calc.totalMatAreaM2 ?? calc.coveredAreaM2)} м²` : '—'],
                          ['Наличие', product.availabilityLabel || (product.availabilityStatus === 'in_stock' ? 'В наличии' : 'Под заказ')],
                        ].map(([label, value]) => (
                          <div key={label} className="rounded-2xl border border-line bg-surface/60 p-3">
                            <div className="text-[9px] font-black uppercase tracking-widest text-fg-faint">{label}</div>
                            <div className="mt-1 font-black text-fg-strong">{value}</div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto border-t border-line/40 pt-5">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-[9px] font-black uppercase tracking-widest text-fg-faint">Стоимость товара</div>
                            <div className="mt-1 text-2xl font-black tracking-tight text-fg-strong">{product.price ? `${product.price.toLocaleString('ru-RU')} ${product.currency || 'AMD'}` : 'По запросу'}</div>
                          </div>
                          <button onClick={() => addToCart({ productId: product.id, slug: product.slug, sku: product.sku, name: product.name, price: product.price || 0, image: product.image })} className={isOptimal ? 'btn-primary rounded-2xl p-4' : 'btn-secondary rounded-2xl p-4'} title="В корзину">
                            <Check className="h-5 w-5" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {product.powerKw && <span className="rounded-full border border-line bg-surface px-3 py-1 text-[10px] font-black text-fg-muted">{product.powerKw} кВт</span>}
                          <span className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase ${availabilityClass(product.availabilityStatus)}`}>{product.availabilityStatus === 'in_stock' ? 'В наличии' : product.availabilityStatus === 'low_stock' ? 'Мало' : 'Под заказ'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[30px] border-2 border-dashed border-line bg-card/40 p-10 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-line bg-surface text-fg-faint"><Info className="h-8 w-8" /></div>
                <div className="mb-2 text-lg font-black text-fg-strong">Автоматический подбор не дал результатов</div>
                <p className="mx-auto max-w-lg text-sm leading-6 text-fg-muted">Параметры могут требовать ручной проверки: измените площадь, систему или бренд, либо запросите инженерный подбор.</p>
              </div>
            )}
          </section>

          {accessoryProducts.length > 0 && (
            <section className="space-y-5">
              <div className="flex items-center gap-3 px-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><Check className="h-4 w-4" /></div>
                <div>
                  <div className="section-caption !mb-0">Аксессуары</div>
                  <h3 className="text-xl font-black text-fg-strong">Необходимые компоненты системы</h3>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {accessoryProducts.map((acc) => (
                  <div key={acc.id} className="group flex flex-col rounded-3xl border border-line bg-surface/60 p-4 transition-all hover:border-primary/40 hover:bg-surface">
                    <div className="mb-4 flex items-center gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-card p-1.5 shadow-sm">
                        <ManagedImage src={acc.image} alt={acc.name} variant="product" placeholderTitle={acc.name} placeholderSubtitle={acc.brand} className="h-full w-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-fg-faint">{acc.brand}</div>
                        <div className="line-clamp-2 text-sm font-black text-fg-strong group-hover:text-primary">{acc.name}</div>
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/30 pt-3">
                      <div className="text-sm font-black text-fg-strong">{acc.price ? `${acc.price.toLocaleString('ru-RU')} ${acc.currency || 'AMD'}` : 'По запросу'}</div>
                      <button onClick={() => addToCart({ productId: acc.id, slug: acc.slug, sku: acc.sku, name: acc.name, price: acc.price || 0, image: acc.image })} className="flex h-9 w-9 items-center justify-center rounded-xl border border-line hover:border-primary hover:bg-primary hover:text-white">
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
