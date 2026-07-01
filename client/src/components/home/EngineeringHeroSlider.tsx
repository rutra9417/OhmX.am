import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';

type HeroAction = { label: string; to: string; variant?: 'primary' | 'secondary' | 'ghost' };
type HeroSlide = {
  'eyebrow': string;
  headline: string;
  headlineWords: string[];
  description: string;
  actions: HeroAction[];
  chips: string[];
  visual: { kicker: string; title: string; metric: string; meta: string; progress: number; rows: string[]; nodes: string[] };
};

const AUTOPLAY_INTERVAL_MS = 7600;

const engineeringHeroSlides = [
  {
    eyebrow: 'OHMX.AM · ENGINEERING TEAM',
    headline: 'Инженерный подбор оборудования под вашу задачу',
    headlineWords: ['Инженерный подбор', 'оборудования', 'под вашу задачу'],
    description: 'Помогаем быстро подобрать оборудование, аналоги, документы и комплектующие для монтажа, закупки и обслуживания.',
    actions: [
      { label: 'Подобрать оборудование', to: '/contacts?intent=selection', variant: 'primary' },
      { label: 'Открыть калькуляторы', to: '/tools', variant: 'secondary' },
      { label: 'Связаться с инженером', to: '/contacts?intent=engineer', variant: 'ghost' },
    ],
    chips: ['HVAC', 'электрика', 'тёплый пол', 'щиты', 'монтаж'],
    visual: { kicker: 'Live подбор', title: 'Задача → параметры → готовый shortlist', metric: '15 мин', meta: 'до первого инженерного ответа', progress: 78, rows: ['Нагрузка и условия монтажа', 'Совместимые аналоги', 'Комплектующие и документы'], nodes: ['SKU', 'PDF', 'BOM'] },
  },
  {
    eyebrow: 'PRODUCT SOLUTIONS',
    headline: 'Каталог не по витрине, а по реальным инженерным задачам',
    headlineWords: ['Каталог', 'по инженерным задачам', 'а не по витрине'],
    description: 'Быстрый вход в ключевые направления: розетки и механизмы, щитовое оборудование, кабель, освещение и климат.',
    actions: [
      { label: 'Перейти в каталог', to: '/catalog', variant: 'primary' },
      { label: 'Розетки и выключатели', to: '/catalog/rozetki-i-vyklyuchateli', variant: 'secondary' },
      { label: 'Щитовое оборудование', to: '/catalog/elektrika-i-schitovoe-oborudovanie', variant: 'ghost' },
    ],
    chips: ['Legrand', 'Schneider', 'ABB', 'кабель', 'автоматика'],
    visual: { kicker: 'Каталог по задачам', title: 'Root-категории + быстрые инженерные сценарии', metric: '8', meta: 'ключевых направлений каталога', progress: 64, rows: ['Розетки и механизмы', 'Щитовое оборудование', 'Кабель, лотки и монтаж'], nodes: ['CAT', 'TASK', 'FILTER'] },
  },
  {
    eyebrow: 'PDF · DATASHEET · SKU',
    headline: 'Документы, паспорта и datasheet рядом с товаром',
    headlineWords: ['Документы и datasheet', 'рядом', 'с товаром'],
    description: 'Ищите по SKU, бренду, названию или документу. Быстрее находите технические данные для согласования и монтажа.',
    actions: [
      { label: 'Найти PDF', to: '/documentation', variant: 'primary' },
      { label: 'Поиск по SKU', to: '/search', variant: 'secondary' },
      { label: 'Документация', to: '/documentation', variant: 'ghost' },
    ],
    chips: ['PDF', 'datasheet', 'паспорт', 'сертификат', 'инструкция'],
    visual: { kicker: 'Документы', title: 'SKU связывается с PDF, брендом и категорией', metric: 'PDF', meta: 'быстрый доступ к техданным', progress: 86, rows: ['Datasheet и инструкции', 'Паспорта и сертификаты', 'Поиск по артикулу и бренду'], nodes: ['SKU', 'DOC', 'CERT'] },
  },
  {
    eyebrow: 'PROJECT SUPPLY',
    headline: 'Комплектация проекта от подбора до замены аналогов',
    headlineWords: ['Комплектация проекта', 'от подбора', 'до аналогов'],
    description: 'Подберём оборудование под бюджет, наличие, технические требования и совместимость с проектом.',
    actions: [
      { label: 'Отправить заявку', to: '/contacts?intent=project-supply', variant: 'primary' },
      { label: 'Подобрать аналоги', to: '/contacts?intent=analog-selection', variant: 'secondary' },
      { label: 'Открыть каталог', to: '/catalog', variant: 'ghost' },
    ],
    chips: ['аналоги', 'наличие', 'подбор', 'заявка', 'поставка'],
    visual: { kicker: 'Project supply', title: 'BOM, аналоги, сроки и совместимость в одном контуре', metric: 'BOM', meta: 'комплектация проекта под закупку', progress: 72, rows: ['Проверка совместимости', 'Подбор замен по бренду/SKU', 'Поставка и заказные позиции'], nodes: ['BOM', 'ALT', 'ORDER'] },
  },
] satisfies HeroSlide[];

function nextIndex(index: number, step: 1 | -1) {
  return (index + step + engineeringHeroSlides.length) % engineeringHeroSlides.length;
}

function actionClassName(action: HeroAction) {
  if (action.variant === 'primary') return 'btn-primary engineering-hero-slider__action';
  if (action.variant === 'ghost') return 'btn-secondary engineering-hero-slider__action engineering-hero-slider__action--ghost';
  return 'btn-secondary engineering-hero-slider__action';
}

export function EngineeringHeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const activeSlide = engineeringHeroSlides[activeIndex];
  const liveRegionMode = isPaused || reducedMotion ? 'polite' : 'off';

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mediaQuery.matches);
    update();
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', update);
      return () => mediaQuery.removeEventListener('change', update);
    }
    mediaQuery.addListener?.(update);
    return () => mediaQuery.removeListener?.(update);
  }, []);

  useEffect(() => {
    if (isPaused || reducedMotion) return undefined;
    const timer = window.setInterval(() => setActiveIndex((current) => nextIndex(current, 1)), AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, reducedMotion]);

  const selectSlide = useCallback((index: number) => {
    setActiveIndex(index);
    setIsPaused(true);
  }, []);

  const goToSlide = useCallback((step: 1 | -1) => {
    setActiveIndex((current) => nextIndex(current, step));
    setIsPaused(true);
  }, []);

  return (
    <section
      className="engineering-hero-slider"
      aria-label="Инженерный центр управления OhmX.am"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="engineering-hero-slider__glow" aria-hidden="true" />
      <div className="engineering-hero-slider__content" aria-live={liveRegionMode}>
        <div className="engineering-hero-slider__eyebrow">{activeSlide.eyebrow}</div>
        <h1 key={`hero-title-${activeIndex}`} className="engineering-hero-slider__title" aria-label={activeSlide.headline}>
          {activeSlide.headlineWords.map((word, index) => (
            <span
              key={`${activeSlide.eyebrow}-${word}`}
              className="engineering-hero-slider__title-word"
              style={{ '--word-index': index } as CSSProperties}
              aria-hidden="true"
            >
              {word}
            </span>
          ))}
        </h1>
        <p className="engineering-hero-slider__description">{activeSlide.description}</p>
        <div className="engineering-hero-slider__actions" aria-label="Быстрые действия">
          {activeSlide.actions.map((action) => (
            <Link key={`${activeSlide.eyebrow}-${action.label}`} to={action.to} className={actionClassName(action)}>{action.label}</Link>
          ))}
        </div>
        <div className="engineering-hero-slider__chips" aria-label="Популярные задачи и категории">
          {activeSlide.chips.map((chip) => <span key={`${activeSlide.eyebrow}-${chip}`} className="engineering-hero-slider__chip">{chip}</span>)}
        </div>
        <div className="engineering-hero-slider__tabs" role="tablist" aria-label="Слайды инженерного hero">
          {engineeringHeroSlides.map((slide, index) => (
            <button
              key={slide.eyebrow}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Показать слайд: ${slide.headline}`}
              className={`engineering-hero-slider__tab ${index === activeIndex ? 'is-active' : ''}`}
              onClick={() => selectSlide(index)}
            >
              <span className="engineering-hero-slider__tab-index">0{index + 1}</span>
              <span className="engineering-hero-slider__tab-label">{slide.eyebrow.split(' · ')[0]}</span>
              <span className="engineering-hero-slider__tab-progress" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className="engineering-hero-slider__visual" aria-hidden="true">
        <div className="engineering-hero-slider__visual-card">
          <div className="engineering-hero-slider__visual-topline"><span>{activeSlide.visual.kicker}</span><span className="engineering-hero-slider__pulse">●</span></div>
          <div className="engineering-hero-slider__metric-row">
            <div><div className="engineering-hero-slider__metric">{activeSlide.visual.metric}</div><div className="engineering-hero-slider__meta">{activeSlide.visual.meta}</div></div>
            <div className="engineering-hero-slider__radar">{activeSlide.visual.nodes.map((node) => <span key={node}>{node}</span>)}</div>
          </div>
          <h2 className="engineering-hero-slider__visual-title">{activeSlide.visual.title}</h2>
          <div className="engineering-hero-slider__progress" style={{ '--hero-progress': `${activeSlide.visual.progress}%` } as CSSProperties}><span /></div>
          <div className="engineering-hero-slider__visual-list">
            {activeSlide.visual.rows.map((row, index) => <div key={row} className="engineering-hero-slider__visual-row"><span>0{index + 1}</span><strong>{row}</strong></div>)}
          </div>
        </div>
      </div>
      <div className="engineering-hero-slider__controls" aria-label="Управление слайдером">
        <button type="button" className="engineering-hero-slider__control" onClick={() => goToSlide(-1)} aria-label="Предыдущий слайд">←</button>
        <button type="button" className="engineering-hero-slider__control" onClick={() => goToSlide(1)} aria-label="Следующий слайд">→</button>
      </div>
    </section>
  );
}
