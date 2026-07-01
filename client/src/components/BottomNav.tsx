import { Calculator, Home, LayoutGrid, ShoppingCart, User } from './Icons';
import { NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';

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

export function BottomNav() {
  const location = useLocation();
  const cartCount = useStore((s) => s.cart.reduce((sum, item) => sum + item.quantity, 0));
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const catalogHref = getCatalogWorkspaceHref(location.pathname);
  const isCatalogSection = location.pathname.startsWith('/catalog') || location.pathname.startsWith('/category');
  const items = [
    ['/', 'Главная', Home],
    ['/catalog', 'Каталог', LayoutGrid],
    ['/tools', 'Инструменты', Calculator],
    ['/cart', 'Корзина', ShoppingCart],
    [isAuthenticated ? '/profile' : '/auth', 'Профиль', User],
  ] as const;
  return (
    <nav className="mobile-bottom-nav lg:hidden">
      <div className="mobile-bottom-nav__inner mx-auto grid max-w-3xl grid-cols-5 rounded-[28px] border border-line shadow-[0_20px_60px_rgba(2,6,23,0.45)] backdrop-blur-xl">
        {items.map(([to, label, Icon]) => {
          const resolvedTo = to === '/catalog' ? catalogHref : to;
          const isActive = to === '/catalog' ? isCatalogSection : false;
          return (
            <NavLink key={`${to}-${label}`} to={resolvedTo} className={({ isActive: navActive }) => `bottom-nav-link relative flex flex-col items-center gap-1 px-2 py-3 text-[11px] ${(navActive || isActive) ? 'active' : ''}`}>
              <Icon className="h-5 w-5" />
              <span>{label}</span>
              {label === 'Корзина' && cartCount > 0 ? <span className="header-cart-badge mobile bottom-nav-badge">{cartCount}</span> : null}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
