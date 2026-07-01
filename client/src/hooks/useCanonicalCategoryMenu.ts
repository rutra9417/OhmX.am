import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

export type CanonicalCategoryMenuNode = {
  id: number | string;
  slug: string;
  name_ru: string;
  name_en?: string;
  image_url?: string;
  productsCount?: number;
  childrenCount?: number;
  children: CanonicalCategoryMenuNode[];
};

type MenuState = {
  categories: CanonicalCategoryMenuNode[];
  loading: boolean;
  error: Error | null;
};

function normalizeMenuNode(value: unknown): CanonicalCategoryMenuNode | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const slug = typeof item.slug === 'string' ? item.slug.trim() : '';
  const nameRu = typeof item.name_ru === 'string' ? item.name_ru.trim() : '';
  if (!slug || !nameRu) return null;

  const children = (Array.isArray(item.children) ? item.children : [])
    .map(normalizeMenuNode)
    .filter((child): child is CanonicalCategoryMenuNode => Boolean(child));

  return {
    id: typeof item.id === 'number' || typeof item.id === 'string' ? item.id : slug,
    slug,
    name_ru: nameRu,
    name_en: typeof item.name_en === 'string' ? item.name_en : undefined,
    image_url: typeof item.image_url === 'string' ? item.image_url : undefined,
    productsCount: typeof item.productsCount === 'number' ? item.productsCount : undefined,
    childrenCount: typeof item.childrenCount === 'number' ? item.childrenCount : undefined,
    children,
  };
}

function normalizeMenuResponse(value: unknown): CanonicalCategoryMenuNode[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(normalizeMenuNode)
    .filter((item): item is CanonicalCategoryMenuNode => Boolean(item));
}

export function useCanonicalCategoryMenu() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<MenuState>({ categories: [], loading: true, error: null });

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: null }));

    api<unknown>('/categories/menu')
      .then((response) => {
        if (cancelled) return;
        setState({ categories: normalizeMenuResponse(response), loading: false, error: null });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({ categories: [], loading: false, error: error instanceof Error ? error : new Error('Failed to load category menu') });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return {
    categories: state.categories,
    loading: state.loading,
    error: state.error,
    isEmpty: !state.loading && !state.error && state.categories.length === 0,
    reload,
  };
}
