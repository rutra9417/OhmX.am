import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { Bolt, Bell, Document, Pin } from '../components/Icons';
import { useStore } from '../store/useStore';
import { publicCategories, featuredBrands, contactCards } from '../data/publicMenu';
import { householdMenu } from '../config/householdMenu';
import { EngineeringHeroSlider } from '../components/home/EngineeringHeroSlider';

const trustBlocks = [
  'Подбор по SKU и бренду',
  'PDF и datasheet',
  '24/7 заявки и контакт',
];

const quickActions = [
  { title: 'Каталог', text: 'Все направления и root-категории в одном входе.', to: '/catalog', icon: Bolt },
  { title: 'Подбор', text: 'Артикул, фото или задача — начните с подбора.', to: '/tools', icon: Bell },
  { title: 'Документы', text: 'Технические PDF, инструкции, паспорта и сертификаты.', to: '/documentation', icon: Document },
  { title: 'Контакты', text: 'Наличие, цена, доставка и самовывоз.', to: '/contacts', icon: Pin },
];

const HOME_INTRO_STORAGE_KEY = 'ohmx.homeIntroTrainingSkipped.v1';

const homeIntroFeatures = [
  {
    title: 'Калькуляторы подбора',
    text: 'Быстро рассчитайте мощность, тёплый пол и комплектацию под задачу.',
    to: '/tools',
  },
  {
    title: 'Персональный ИИ-ассистент',
    text: 'Опишите помещение, бренд или SKU — ассистент задаст уточнения и подготовит подбор.',
    to: '/tools/ai-engineering-selector',
  },
  {
    title: 'Категории по желанию',
    text: 'Закрепляйте нужные направления каталога и конструируйте быстрый вход под свой сценарий.',
    to: '/catalog#catalog-directions',
  },
  {
    title: 'Документы и аналоги',
    text: 'Переходите к сертификатам, datasheet и запросу аналогов прямо из витрины.',
    to: '/documentation',
  },
];

type HomeIntroPopupProps = {
  onClose: () => void;
  onSkip: () => void;
};

function HomeIntroPopup({ onClose, onSkip }: HomeIntroPopupProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeButtonRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="home-intro-modal" role="presentation" onClick={onClose}>
      <div
        className="home-intro-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-intro-title"
        aria-describedby="home-intro-description"
        onClick={(event) => event.stopPropagation()}
      >
        <button ref={closeButtonRef} type="button" className="home-intro-modal__close" onClick={onClose} aria-label="Закрыть обучение">
          ×
        </button>
        <div className="section-caption">Быстрое обучение</div>
        <h2 id="home-intro-title" className="home-intro-modal__title">Как пользоваться OhmX.am быстрее</h2>
        <p id="home-intro-description" className="home-intro-modal__lead">
          За минуту покажем полезные функции сайта: калькуляторы подбора, персональный ИИ-ассистент,
          конструирование категорий по желанию пользователя, документы, аналоги и быстрые заявки.
        </p>
        <div className="home-intro-modal__grid">
          {homeIntroFeatures.map((feature, index) => (
            <Link key={feature.title} to={feature.to} className="home-intro-modal__feature" onClick={onSkip}>
              <span className="home-intro-modal__step">{index + 1}</span>
              <span>
                <span className="home-intro-modal__feature-title">{feature.title}</span>
                <span className="home-intro-modal__feature-text">{feature.text}</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="home-intro-modal__actions">
          <button type="button" className="home-intro-modal__skip" onClick={onSkip}>Пропустить обучение</button>
          <button type="button" className="btn-primary" onClick={onSkip}>Понятно, начать</button>
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const [cards, setCards] = useState(publicCategories);
  const [products, setProducts] = useState<any[]>([]);
  const [showIntro, setShowIntro] = useState(false);
  const recent = useStore((s) => s.recent);
  const favorites = useStore((s) => s.favorites);

  const closeHomeIntro = useCallback((rememberChoice = false) => {
    if (rememberChoice && typeof window !== 'undefined') {
      window.localStorage.setItem(HOME_INTRO_STORAGE_KEY, 'skipped');
    }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.localStorage.getItem(HOME_INTRO_STORAGE_KEY)) return undefined;

    const introTimer = window.setTimeout(() => setShowIntro(true), 1200);
    return () => window.clearTimeout(introTimer);
  }, []);

  useEffect(() => {
    if (!showIntro) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeHomeIntro(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeHomeIntro, showIntro]);

  useEffect(() => {
    api<any[]>('/categories/public-cards')
      .then((rows) => {
        const fallbackBySlug = new Map(publicCategories.map((item) => [item.slug, item]));
        setCards(rows.map((row) => {
          const fallback = fallbackBySlug.get(row.slug);
          return {
            title: row.name_ru || fallback?.title || row.slug,
            slug: row.slug,
            to: `/catalog/${row.slug}`,
            description: row.short_description_ru || fallback?.description || '',
            imageUrl: row.image_url || fallback?.imageUrl,
            accent: fallback?.accent || 'from-slate-700/90 to-white/10',
            childrenCount: row.childrenCount,
            productsCount: row.productsCount,
          };
        }));
      })
      .catch(() => setCards(publicCategories));

    api<any[]>('/products?limit=12').then(setProducts).catch(() => setProducts([]));
  }, []);

  const featuredProducts = useMemo(() => products.slice(0, 4), [products]);
  const recentProducts = useMemo(() => recent.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean).slice(0, 3), [recent, products]);
  const favoriteProducts = useMemo(() => products.filter((product) => favorites.includes(product.id)).slice(0, 3), [favorites, products]);
  const homeCategoryCards = useMemo(() => {
    const cardsBySlug = new Map(cards.map((item) => [item.slug, item]));
    return publicCategories.map((category) => {
      const current = cardsBySlug.get(category.slug);
      return {
        ...category,
        ...current,
        slug: category.slug,
        to: category.to,
        title: current?.title || category.title,
        description: current?.description || category.description,
        imageUrl: current?.imageUrl || category.imageUrl,
      };
    });
  }, [cards]);

  return (
    <div className="page space-y-8">
      {showIntro ? <HomeIntroPopup onClose={() => closeHomeIntro(false)} onSkip={() => closeHomeIntro(true)} /> : null}
      <EngineeringHeroSlider />

      <section className="space-y-4 w-full max-w-full container mx-auto">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="section-caption">Основные направления</div>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">Категории каталога</h2>
            <p className="mt-2 max-w-3xl text-slate-600">Коммерчески понятные направления без перегруза внутренней структурой.</p>
          </div>
          <Link to="/catalog" className="hidden text-sm font-semibold text-primary sm:inline-flex">Открыть весь каталог</Link>
        </div>
        <div className="grid w-full gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {homeCategoryCards.map((category) => {
            const section = householdMenu.find((group) =>
              group.cards?.some((card) => (card.slugs || []).includes(category.slug)),
            );
            const matchedCard = section?.cards?.find((card) => (card.slugs || []).includes(category.slug)) || null;
            const relatedSlugs = matchedCard?.slugs?.filter((slug) => slug !== category.slug).slice(0, 3) || [];
            const relatedLabels = relatedSlugs.map((slug) => {
              const found = publicCategories.find((item) => item.slug === slug);
              return found ? found.title : slug.replace(/-/g, ' ');
            });
            const groupLabel = section?.title || 'Каталог';
            const actionLabel = relatedSlugs.length ? 'Смотреть категорию' : 'Открыть раздел';

            return (
              <Link key={category.slug} to={category.to} className="catalog-home-card group">
                <div className="catalog-home-card__media">
                  {category.imageUrl ? <img src={category.imageUrl} alt="" className="catalog-home-card__image" loading="lazy" /> : <div className="catalog-home-card__fallback">{section?.icon || '▣'}</div>}
                </div>
                <div className="catalog-home-card__copy">
                  <div className="catalog-home-card__eyebrow">{groupLabel}</div>
                  <h3 className="catalog-home-card__title">{category.title}</h3>
                  {category.description ? <p className="catalog-home-card__description">{category.description}</p> : null}
                  {relatedLabels.length ? (
                    <div className="catalog-home-card__chips">
                      {relatedLabels.map((label) => (
                        <span key={label} className="catalog-home-card__chip">{label}</span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <span className="catalog-home-card__cta">{actionLabel} →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="panel p-6">
          <div className="section-caption">Почему OhmX.am</div>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">Публичная витрина для инженерных продаж</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {trustBlocks.map((item) => (
              <div key={item} className="trust-tile">{item}</div>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
          {quickActions.map((item) => (
            <Link key={item.title} to={item.to} className="panel p-5 transition hover:border-primary/40">
              <item.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-3 text-lg font-semibold text-slate-950">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="section-caption">Бренды</div>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">Ключевые производители</h2>
          </div>
          <Link to="/brands" className="text-sm font-semibold text-primary">Открыть все бренды</Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {featuredBrands.slice(0, 18).map((brand) => (
            <Link key={brand} to={`/search?q=${encodeURIComponent(brand)}`} className="chip bg-card">
              {brand}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-6 lg:col-span-2">
          <div className="section-caption">Сервис и подбор</div>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">Не нашли нужный товар?</h2>
          <p className="mt-3 max-w-2xl text-slate-600">Отправьте артикул, фото, название или задачу — поможем подобрать аналог, подтвердим цену, наличие и срок поставки.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/contacts?intent=specification" className="btn-primary">Запросить подбор</Link>
            <Link to="/search" className="btn-secondary">Поиск по SKU</Link>
          </div>
        </div>
        <div className="panel p-6">
          <div className="section-caption">Документация</div>
          <h2 className="mt-2 text-xl font-bold text-slate-950">PDF и datasheet</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">Инструкции, технические паспорта, сертификаты и документы по товарам.</p>
          <Link to="/documentation" className="btn-secondary mt-5">Открыть документы</Link>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {contactCards.map((item) => (
          <div key={item.title} className="panel p-5">
            <div className="section-caption">{item.title}</div>
            <div className="mt-2 text-lg font-semibold text-slate-950">{item.value}</div>
            <div className="mt-2 text-sm leading-6 text-slate-600">{item.hint}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="panel p-5">
          <h3 className="text-lg font-semibold text-slate-950">Популярные позиции</h3>
          {featuredProducts.length ? (
            <div className="mt-4 space-y-3">
              {featuredProducts.map((item: any) => <Link key={item.slug} to={`/product/${item.slug}`} className="catalog-mini-link">{item.name_ru}</Link>)}
            </div>
          ) : <div className="catalog-empty-state">Пока не выбрано популярных товаров.</div>}
        </div>
        <div className="panel p-5">
          <h3 className="text-lg font-semibold text-slate-950">Последние</h3>
          {recentProducts.length ? (
            <div className="mt-4 space-y-3">
              {recentProducts.map((item: any) => item ? <Link key={item.slug} to={`/product/${item.slug}`} className="catalog-mini-link">{item.name_ru}</Link> : null)}
            </div>
          ) : <div className="catalog-empty-state">История просмотра появится после визитов в каталог.</div>}
        </div>
        <div className="panel p-5">
          <h3 className="text-lg font-semibold text-slate-950">Избранное</h3>
          {favoriteProducts.length ? (
            <div className="mt-4 space-y-3">
              {favoriteProducts.map((item: any) => item ? <Link key={item.slug} to={`/product/${item.slug}`} className="catalog-mini-link">{item.name_ru}</Link> : null)}
            </div>
          ) : <div className="catalog-empty-state">Добавьте товары в избранное, чтобы видеть их здесь.</div>}
        </div>
      </section>

    </div>
  );
}
