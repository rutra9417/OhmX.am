import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { publicHeaderItems, contactCards } from '../data/publicMenu';
import { OhmxLogo } from './OhmxLogo';
import { ThemeToggle } from './ThemeToggle';
import { SearchBar } from './SearchBar';
import { Globe, Search, ShoppingCart } from './Icons';
import { useStore } from '../store/useStore';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import { useCanonicalCategoryMenu } from '../hooks/useCanonicalCategoryMenu';
import { householdMenu } from '../config/householdMenu';
import type { SearchSuggestion } from './SearchBar';

const LANGUAGE_STORAGE_KEY = 'ohmx-language';
const LANGUAGES = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
  { code: 'hy', label: 'Հայերեն' },
] as const;

const CATALOG_WORKSPACE_STORAGE_KEY = 'ohmx:catalog:last-workspace';
const CATALOG_WORKSPACE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getCatalogWorkspaceHref(currentPathname: string) {
  if (currentPathname.startsWith('/catalog') || currentPathname.startsWith('/category')) return '/catalog';
  if (typeof window === 'undefined') return '/catalog';
  try {
    const raw = window.localStorage.getItem(CATALOG_WORKSPACE_STORAGE_KEY);
    if (!raw) return '/catalog';
    const snapshot = JSON.parse(raw) as { pathname?: unknown; search?: unknown; updatedAt?: unknown } | null;
    if (!snapshot || typeof snapshot.pathname !== 'string' || typeof snapshot.search !== 'string' || typeof snapshot.updatedAt !== 'number') return '/catalog';
    if (!snapshot.pathname.startsWith('/catalog') && !snapshot.pathname.startsWith('/category')) return '/catalog';
    if (Date.now() - snapshot.updatedAt > CATALOG_WORKSPACE_TTL_MS) return '/catalog';
    return `${snapshot.pathname}${snapshot.search}`;
  } catch {
    return '/catalog';
  }
}

export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [language, setLanguage] = useState<string>(() => (typeof window !== 'undefined' ? window.localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'ru' : 'ru'));
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [desktopCatalogOpen, setDesktopCatalogOpen] = useState(false);
  const { categories: catalogRoots, loading: catalogLoading, error: catalogError, isEmpty: catalogEmpty } = useCanonicalCategoryMenu();
  const searchSuggestions = useSearchSuggestions(search);
  const cartCount = useStore((s) => s.cart.reduce((sum, item) => sum + item.quantity, 0));
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const currentUser = useStore((s) => s.currentUser);

  const catalogFallbackLabel = catalogLoading ? 'Категории загружаются' : 'Открыть каталог';
  const householdCatalogItems = useMemo(() => householdMenu
    .slice()
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
    .map((group) => {
      const card = (group.cards || []).slice().sort((a, b) => Number(a.order || 0) - Number(b.order || 0))[0];
      const primarySlug = card?.slugs?.[0] || '';
      const title = group.icon && group.title.startsWith(`${group.icon} `)
        ? group.title.slice(`${group.icon} `.length)
        : group.title;
      return {
        id: group.id || title,
        title,
        description: card?.description || group.description || '',
        primarySlug,
      };
    })
    .filter((item) => item.primarySlug), []);
  const showCatalogFallback = householdCatalogItems.length === 0 && (catalogLoading || catalogEmpty || Boolean(catalogError));

  useEffect(() => {
    setMenuOpen(false);
    setCatalogOpen(false);
    setLanguageOpen(false);
    setDesktopCatalogOpen(false);
  }, [location.pathname]);


  const currentSearch = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('q') || '';
  }, [location.search]);

  useEffect(() => {
    setSearch(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  if (location.pathname.startsWith('/admin')) return null;

  const submitSearch = () => {
    const q = search.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const openSearch = () => {
    const q = search.trim() || currentSearch.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const selectSearchSuggestion = (suggestion: SearchSuggestion) => {
    setSearch(suggestion.value || suggestion.label);
    setSearchFocused(false);
    navigate(suggestion.url || `/search?q=${encodeURIComponent(suggestion.value || suggestion.label)}`);
  };

  const accountHref = isAuthenticated ? '/profile' : '/auth';
  const accountLabel = 'Профиль';
  const accountTitle = currentUser?.name ? `Личный кабинет · ${currentUser.name}` : 'Личный кабинет';
  const accountActive = location.pathname.startsWith('/profile') || location.pathname.startsWith('/auth') || location.pathname.startsWith('/register');
  const isCatalogSection = location.pathname.startsWith('/catalog') || location.pathname.startsWith('/category');
  const catalogHref = getCatalogWorkspaceHref(location.pathname);

  return (
    <>
      <header className="site-header z-40 border-b border-line backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-3 md:px-6 lg:py-4">
          <div className="hidden lg:grid lg:grid-cols-[220px_minmax(280px,1fr)_auto] lg:items-center lg:gap-5 xl:grid-cols-[240px_minmax(380px,1fr)_auto]">
            <Link to="/" className="min-w-0">
              <OhmxLogo className="inline-flex" />
            </Link>

            <div className="min-w-0">
              <div onFocus={() => setSearchFocused(true)} onBlur={() => window.setTimeout(() => setSearchFocused(false), 120)}>
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  onSubmit={submitSearch}
                  compact
                  placeholder="Поиск по SKU, бренду, названию или документу"
                  suggestions={searchSuggestions}
                  suggestionsOpen={searchFocused && search.trim().length >= 2}
                  onSuggestionSelect={selectSearchSuggestion}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 xl:gap-3">
              <div className="header-contact-stack hidden 2xl:block text-right text-xs leading-5 text-slate-500">
                <div className="font-semibold text-slate-800">+374 (00) 00-00-00</div>
                <div>Telegram / WhatsApp</div>
                <div>@ohmxam</div>
              </div>
              <Link to="/contacts" className="btn-secondary whitespace-nowrap">Связаться</Link>
              <Link to="/cart" className="header-cart-link whitespace-nowrap">
                <ShoppingCart className="h-5 w-5" />
                <span>Корзина</span>
                {cartCount > 0 ? <span className="header-cart-badge">{cartCount}</span> : null}
              </Link>
              <ThemeToggle />
            </div>
          </div>

          <div className="hidden lg:flex lg:items-center lg:justify-between lg:gap-4 lg:pt-4 relative">
            <nav className="desktop-nav-scroll flex min-w-0 flex-1 items-center gap-1 xl:gap-2">
              {publicHeaderItems.map((item) => {
                const to = item.to === '/catalog' ? catalogHref : item.to;
                const active = item.to === '/catalog' ? isCatalogSection : location.pathname === item.to;
                return (
                  <Link key={item.to} to={to} className={`desktop-nav-link ${active ? 'active' : ''}`}>
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                className={`desktop-nav-link ${desktopCatalogOpen ? 'active' : ''}`}
                onClick={() => setDesktopCatalogOpen((value) => !value)}
                aria-expanded={desktopCatalogOpen}
              >
                Категории
              </button>
              <Link to={accountHref} title={accountTitle} className={`desktop-nav-link ${accountActive ? 'active' : ''}`}>
                {accountLabel}
              </Link>
            </nav>
            {desktopCatalogOpen ? (
              <div className="absolute left-0 right-0 top-full z-40 mt-3 max-h-[calc(100vh-220px)] overflow-y-auto rounded-[28px] border border-line bg-surface p-4 shadow-2xl overscroll-contain">
                <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
                  {showCatalogFallback ? (
                    <Link to={catalogHref} className="rounded-2xl border border-line bg-card p-4 text-base font-semibold text-fg-strong hover:text-primary">
                      {catalogFallbackLabel}
                    </Link>
                  ) : householdCatalogItems.map((item) => (
                    <Link
                      key={item.id}
                      to={item.primarySlug ? `/catalog/${item.primarySlug}` : catalogHref}
                      className="rounded-2xl border border-line bg-card p-4 text-base font-semibold leading-tight text-fg-strong hover:text-primary"
                    >
                      <span>{item.title}</span>
                      {item.description ? <span className="mt-2 block text-sm font-normal leading-5 text-fg-muted">{item.description}</span> : null}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mobile-header-bar flex items-center gap-3 lg:hidden rounded-[24px] border px-3 py-2 shadow-[0_16px_40px_rgba(2,6,23,0.24)]">
            <Link to="/" className="min-w-0 flex-1">
              <OhmxLogo className="inline-flex" />
            </Link>
            <div className="mobile-header-actions ml-auto flex items-center gap-2">
              <div className="mobile-header-lang">
                <button
                  type="button"
                  onClick={() => setLanguageOpen((v) => !v)}
                  className="icon-btn-sm"
                  aria-label="Сменить язык"
                  title="Сменить язык"
                >
                  <Globe className="h-5 w-5" />
                </button>
                {languageOpen ? (
                  <div className="mobile-header-popover">
                    {LANGUAGES.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        className={`mobile-header-popover__item ${language === item.code ? 'active' : ''}`}
                        onClick={() => {
                          setLanguage(item.code);
                          setLanguageOpen(false);
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button onClick={openSearch} className="icon-btn-sm" aria-label="Открыть поиск">
                <Search className="h-5 w-5" />
              </button>
              <ThemeToggle compact />
              <button onClick={() => setMenuOpen((v) => !v)} className="icon-btn-sm" aria-label="Открыть меню">
                <span className="space-y-1.5">
                  <span className="block h-0.5 w-5 bg-current" />
                  <span className="block h-0.5 w-5 bg-current" />
                  <span className="block h-0.5 w-5 bg-current" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-black/35" onClick={() => setMenuOpen(false)} aria-label="Закрыть меню" />
          <div className="absolute right-0 top-0 h-full w-[88%] max-w-sm overflow-y-auto border-l border-line bg-surface p-5 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <OhmxLogo className="inline-flex" />
              <div className="flex items-center gap-2">
                <ThemeToggle compact />
                <button onClick={() => setMenuOpen(false)} className="rounded-xl border border-line px-3 py-2 text-sm text-slate-300">Закрыть</button>
              </div>
            </div>

            <div className="mobile-menu-grid">
              {publicHeaderItems.map((item) => (
                <Link key={item.to} to={item.to} className="mobile-menu-link">
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-2 space-y-2">
              <button onClick={() => setCatalogOpen((v) => !v)} className="mobile-menu-link flex w-full items-center justify-between text-left">
                <span>Категории каталога</span>
                <span>{catalogOpen ? '−' : '+'}</span>
              </button>

              {catalogOpen ? (
                <div className="space-y-2 pl-2">
                  {showCatalogFallback ? (
                    <Link to={catalogHref} className="mobile-menu-link block">
                      {catalogFallbackLabel}
                    </Link>
                  ) : householdCatalogItems.map((item) => (
                    <Link
                      key={item.id}
                      to={item.primarySlug ? `/catalog/${item.primarySlug}` : catalogHref}
                      className="mobile-menu-link block rounded-2xl border border-line bg-card text-sm font-medium leading-tight text-fg-strong"
                    >
                      <span>{item.title}</span>
                      {item.description ? <span className="mt-1 block text-xs font-normal leading-5 text-fg-muted">{item.description}</span> : null}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <Link to={accountHref} title={accountTitle} className="mobile-menu-link mt-2 flex items-center justify-between">
              <span>{accountLabel}</span>
              <span className="text-xs text-fg-muted">{isAuthenticated ? 'Профиль и ИИ-память' : 'Регистрация'}</span>
            </Link>

            <div className="mt-6 grid gap-3">
              {contactCards.map((item) => (
                <div key={item.title} className="rounded-2xl border border-line bg-card px-4 py-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.title}</div>
                  <div className="mt-2 font-semibold text-slate-950">{item.value}</div>
                  <div className="mt-1 text-sm text-slate-500">{item.hint}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
