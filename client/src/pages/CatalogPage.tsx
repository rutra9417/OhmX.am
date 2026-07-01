import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SearchBar } from '../components/SearchBar';
import type { SearchSuggestion } from '../components/SearchBar';
import { publicCategories } from '../data/publicMenu';
import { PinnedCollection } from '../components/PinnedCollection';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import { useStore } from '../store/useStore';

const CATALOG_CONTEXT_ID = 'catalog-root';
const CATALOG_CONTEXT_TYPE = 'catalog';

const searchExamples = [
  'Legrand розетка',
  'ABB автомат',
  'кабель 3x2.5',
  'Danfoss клапан',
];

const catalogBenefits = [
  { title: 'Подбор по спецификации', to: '/contacts?intent=specification' },
  { title: 'Аналоги по бренду и SKU', to: '/contacts?intent=analog-selection' },
  { title: 'Документы и сертификаты', to: '/documentation' },
  { title: 'Работа с юрлицами', to: '/contacts?intent=b2b' },
  { title: 'Поставка под заказ', to: '/contacts?intent=order' },
  { title: 'Доставка по Армении', to: '/contacts?intent=delivery' },
];

const catalogDirectionSlugs = [
  'elektrika-i-schitovoe-oborudovanie',
  'rozetki-i-vyklyuchateli',
  'kabel-kabel-kanaly-i-montazh',
  'osveschenie',
  'elektricheskoe-otoplenie',
  'hvac-i-teplosnabzhenie',
  'truboprovodnaya-armatura-i-gidravlika',
  'avtomatika-i-upravlenie',
] as const;

type MenuNode = {
  id: number | string;
  slug: string;
  name_ru: string;
  name_en?: string;
  image_url?: string;
  children?: MenuNode[];
  childrenCount?: number;
  productsCount?: number;
};

function categoryPath(root: MenuNode, child?: MenuNode, grand?: MenuNode) {
  return `/catalog/${[root.slug, child?.slug, grand?.slug].filter(Boolean).join('/')}`;
}

function formatCategoryMeta(node: MenuNode) {
  const childrenCount = Number(node.childrenCount ?? node.children?.length ?? 0);
  const productsCount = Number(node.productsCount ?? 0);
  const parts: string[] = [];
  if (childrenCount > 0) parts.push(`${childrenCount} подкатегорий`);
  if (productsCount > 0) parts.push(`${productsCount} товаров`);
  return parts.join(' · ');
}

export function CatalogPage() {
  const navigate = useNavigate();
  const [cards, setCards] = useState(publicCategories);
  const [tree, setTree] = useState<MenuNode[]>([]);
  const [searchValue, setSearchValue] = useState('');
  const [suggestionsFocused, setSuggestionsFocused] = useState(false);
  const [expandedTreeKeys, setExpandedTreeKeys] = useState<string[]>([]);
  const searchSuggestions = useSearchSuggestions(searchValue, 10, true);
  const pinnedItems = useStore((s) => s.pinnedItems);
  const togglePinnedItem = useStore((s) => s.togglePinnedItem);
  const reorderPinnedItems = useStore((s) => s.reorderPinnedItems);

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

    api<MenuNode[]>('/categories/menu')
      .then(setTree)
      .catch(() => setTree([]));
  }, []);

  const directionCards = useMemo(() => {
    const cardsBySlug = new Map(cards.map((item) => [item.slug, item]));
    const fallbackBySlug = new Map(publicCategories.map((item) => [item.slug, item]));
    return catalogDirectionSlugs.map((slug) => {
      const fallback = fallbackBySlug.get(slug)!;
      const current = cardsBySlug.get(slug);
      return {
        ...fallback,
        ...current,
        slug: fallback.slug,
        to: fallback.to,
        title: current?.title || fallback.title,
        description: current?.description || fallback.description,
        imageUrl: current?.imageUrl || fallback.imageUrl,
        accent: current?.accent || fallback.accent,
      };
    });
  }, [cards]);

  const allTreeAccordionKeys = useMemo(() => tree.flatMap((root) => [
    root.slug,
    ...(root.children || [])
      .filter((child) => (child.children || []).length > 0)
      .map((child) => `${root.slug}/${child.slug}`),
  ]), [tree]);

  const expandedTreeSet = useMemo(() => new Set(expandedTreeKeys), [expandedTreeKeys]);

  const categoryPins = useMemo(() => pinnedItems
    .filter((item) => item.type === 'category' && item.contextId === CATALOG_CONTEXT_ID && item.contextType === CATALOG_CONTEXT_TYPE)
    .sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)), [pinnedItems]);

  const pinnedIds = categoryPins.map((item) => item.id);

  const submitSearch = () => {
    const query = searchValue.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  };

  const openExampleSearch = (example: string) => {
    setSearchValue(example);
    navigate(`/search?q=${encodeURIComponent(example)}`);
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    const value = suggestion.value || suggestion.label;
    setSearchValue(value);
    setSuggestionsFocused(false);
    if (suggestion.url) {
      navigate(suggestion.url);
      return;
    }
    navigate(`/search?q=${encodeURIComponent(value)}`);
  };

  const toggleTreeKey = (key: string) => {
    setExpandedTreeKeys((current) => current.includes(key)
      ? current.filter((item) => item !== key)
      : [...current, key]);
  };

  const expandAllTree = () => setExpandedTreeKeys(allTreeAccordionKeys);
  const collapseAllTree = () => setExpandedTreeKeys([]);

  return (
    <div className="page space-y-7">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Каталог' }]} />

      <section className="panel overflow-visible p-5 sm:p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
          <div className="min-w-0">
            <div className="section-caption">Каталог OhmX.am</div>
            <h1 className="mt-3 max-w-4xl text-3xl font-bold text-fg-strong sm:text-4xl lg:text-5xl">
              Подберём инженерное оборудование по SKU, бренду, аналогу или спецификации
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-fg-muted sm:text-lg">
              Найдите товар в каталоге, отправьте спецификацию или получите быстрый подбор аналогов. Поможем с брендами, документами, наличием и поставкой под заказ по Армении.
            </p>

            <div className="relative z-50 mt-6" onFocus={() => setSuggestionsFocused(true)} onBlur={() => window.setTimeout(() => setSuggestionsFocused(false), 120)}>
              <SearchBar
                value={searchValue}
                onChange={setSearchValue}
                onSubmit={submitSearch}
                placeholder="Поиск по SKU, бренду, названию или документу"
                suggestions={searchSuggestions}
                suggestionsOpen={suggestionsFocused && searchValue.trim().length >= 2}
                onSuggestionSelect={selectSuggestion}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-sm text-fg-muted">
              <span className="mr-1 font-medium text-fg-soft">Примеры:</span>
              {searchExamples.map((example) => (
                <button key={example} type="button" className="chip bg-card" onClick={() => openExampleSearch(example)}>
                  {example}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/contacts?intent=specification" className="btn-primary">Отправить спецификацию</Link>
              <Link to="/contacts?intent=analog-selection" className="btn-secondary">Подобрать аналоги</Link>
              <Link to="/contacts?intent=whatsapp" className="btn-secondary">Связаться в WhatsApp</Link>
              <a href="#full-catalog-tree" className="btn-secondary bg-transparent">Открыть каталог</a>
            </div>
          </div>

          <div className="rounded-[28px] border border-line bg-card/70 p-4 sm:p-5">
            <div className="section-caption">Почему удобно</div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {catalogBenefits.map((benefit) => (
                <Link
                  key={benefit.title}
                  to={benefit.to}
                  className="group flex min-h-[3.25rem] items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-left text-sm font-medium text-fg-soft transition hover:border-primary/50 hover:bg-card hover:text-fg-strong focus-visible:border-primary focus-visible:outline-none"
                >
                  <span>{benefit.title}</span>
                  <span className="shrink-0 text-primary transition group-hover:translate-x-0.5" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="catalog-directions" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="section-caption">Основные направления</div>
            <h2 className="mt-2 text-2xl font-bold text-fg-strong">Популярные разделы каталога</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-fg-muted">
              Компактный вход в проверенные root-категории. Если знаете SKU, бренд или модель — используйте поиск выше.
            </p>
          </div>
          <a href="#full-catalog-tree" className="text-sm font-semibold text-primary">Полное дерево ниже</a>
        </div>

        <PinnedCollection
          items={directionCards}
          pinnedIds={pinnedIds}
          getId={(item) => item.slug}
          onReorder={(orderedIds) => reorderPinnedItems({ type: 'category', contextId: CATALOG_CONTEXT_ID, contextType: CATALOG_CONTEXT_TYPE, orderedIds })}
          listClassName="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          pinnedTitle="Закрепленные направления"
          allTitle="Все направления"
          renderItem={(item, meta) => (
            <div key={item.slug} className="catalog-direction-card-wrap">
              {meta.dragHandle ? <div className="catalog-direction-card__drag">{meta.dragHandle}</div> : null}
              <Link
                to={item.to}
                className={`catalog-direction-card group ${meta.isPinned ? 'is-pinned' : ''}`}
              >
                <div className="catalog-direction-card__media">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className="catalog-direction-card__image" loading="lazy" />
                  ) : (
                    <div className="catalog-direction-card__placeholder">
                      {item.title.slice(0, 1)}
                    </div>
                  )}
                </div>
                <div className="catalog-direction-card__copy">
                  <h3 className="catalog-direction-card__title">{item.title}</h3>
                  <p className="catalog-direction-card__description">{item.description}</p>
                </div>
                <span className="catalog-direction-card__cta">
                  Открыть раздел →
                </span>
              </Link>
              <button
                type="button"
                className="catalog-direction-card__favorite"
                onClick={() => togglePinnedItem({
                  id: item.slug,
                  type: 'category',
                  title: item.title,
                  imageUrl: item.imageUrl,
                  url: item.to,
                  contextId: CATALOG_CONTEXT_ID,
                  contextType: CATALOG_CONTEXT_TYPE,
                  subtitle: item.description,
                })}
                aria-label={meta.isPinned ? 'Открепить категорию' : 'Закрепить категорию'}
                title={meta.isPinned ? 'Открепить' : 'Закрепить'}
              >
                {meta.isPinned ? '★' : '☆'}
              </button>
            </div>
          )}
        />
      </section>

      {tree.length ? (
        <section id="full-catalog-tree" className="space-y-4 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="section-caption">Полное дерево</div>
              <h2 className="mt-2 text-2xl font-bold text-fg-strong">Все категории и подкатегории</h2>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-fg-muted">
                Полная структура каталога свернута по умолчанию. Раскройте нужный раздел или используйте поиск по SKU, бренду и названию.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={expandAllTree}>Раскрыть все</button>
              <button type="button" className="btn-secondary bg-transparent" onClick={collapseAllTree}>Свернуть все</button>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {tree.map((root) => {
              const rootMeta = formatCategoryMeta(root);
              const rootOpen = expandedTreeSet.has(root.slug);
              const rootChildren = root.children || [];
              return (
                <div key={root.slug} className={`panel overflow-hidden p-0 transition ${rootOpen ? 'border-primary/40' : ''}`}>
                  <div className={`flex items-start gap-3 px-4 py-4 transition ${rootOpen ? 'bg-card/80' : 'bg-surface'}`}>
                    <button
                      type="button"
                      className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-card text-sm text-fg-soft transition hover:border-primary/50 hover:text-primary"
                      onClick={() => toggleTreeKey(root.slug)}
                      aria-expanded={rootOpen}
                      aria-controls={`catalog-root-${root.slug}`}
                      title={rootOpen ? 'Свернуть раздел' : 'Раскрыть раздел'}
                    >
                      {rootOpen ? '⌄' : '›'}
                    </button>
                    <div className="min-w-0 flex-1">
                      <Link to={categoryPath(root)} className="block text-lg font-semibold leading-tight text-fg-strong hover:text-primary">
                        {root.name_ru}
                      </Link>
                      {rootMeta ? <div className="mt-1 text-xs text-fg-muted">{rootMeta}</div> : null}
                    </div>
                  </div>

                  {rootOpen ? (
                    <div id={`catalog-root-${root.slug}`} className="space-y-2 border-t border-line bg-card/40 p-3">
                      {rootChildren.map((child) => {
                        const childMeta = formatCategoryMeta(child);
                        const childChildren = child.children || [];
                        const childKey = `${root.slug}/${child.slug}`;
                        const childOpen = expandedTreeSet.has(childKey);

                        if (!childChildren.length) {
                          return (
                            <Link
                              key={child.slug}
                              to={categoryPath(root, child)}
                              className="block rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-medium text-fg-soft transition hover:border-primary hover:text-primary"
                            >
                              <span>{child.name_ru}</span>
                              {childMeta ? <span className="ml-2 text-xs font-normal text-fg-muted">{childMeta}</span> : null}
                            </Link>
                          );
                        }

                        return (
                          <div key={child.slug} className={`rounded-2xl border border-line bg-surface transition ${childOpen ? 'border-primary/30' : ''}`}>
                            <div className="flex items-start gap-2 px-3 py-3">
                              <button
                                type="button"
                                className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-card text-xs text-fg-soft transition hover:border-primary/50 hover:text-primary"
                                onClick={() => toggleTreeKey(childKey)}
                                aria-expanded={childOpen}
                                aria-controls={`catalog-child-${root.slug}-${child.slug}`}
                                title={childOpen ? 'Свернуть подкатегорию' : 'Раскрыть подкатегорию'}
                              >
                                {childOpen ? '⌄' : '›'}
                              </button>
                              <div className="min-w-0 flex-1">
                                <Link to={categoryPath(root, child)} className="font-medium text-fg-soft hover:text-primary">
                                  {child.name_ru}
                                </Link>
                                {childMeta ? <div className="mt-1 text-xs text-fg-muted">{childMeta}</div> : null}
                              </div>
                            </div>

                            {childOpen ? (
                              <div id={`catalog-child-${root.slug}-${child.slug}`} className="grid gap-2 border-t border-line p-3 sm:grid-cols-2">
                                {childChildren.map((grand) => (
                                  <Link
                                    key={grand.slug}
                                    to={categoryPath(root, child, grand)}
                                    className="rounded-xl border border-line bg-card px-3 py-2 text-sm text-fg-soft transition hover:border-primary hover:text-primary"
                                  >
                                    <span className="block font-medium">{grand.name_ru}</span>
                                    {grand.productsCount ? <span className="text-xs text-fg-muted">{grand.productsCount} товаров</span> : null}
                                  </Link>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
