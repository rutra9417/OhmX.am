import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { SearchBar } from '../components/SearchBar';
import { ProductCard } from '../components/ProductCard';
import { ViewModeToggle } from '../components/ViewModeToggle';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import type { SearchSuggestion } from '../components/SearchBar';

const searchExamples = [
  '088H3122',
  'LG-RX3-63A',
  'DEVIreg Smart',
  'Danfoss клапан',
  'apc ups',
];

const SEARCH_LIMIT = 24;

type SearchPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type SearchResponse = {
  query: string;
  products: any[];
  documents: any[];
  pagination: SearchPagination;
};

function emptyPagination(page = 1): SearchPagination {
  return { page, limit: SEARCH_LIMIT, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false };
}

function emptySearchData(page = 1): SearchResponse {
  return { query: '', products: [], documents: [], pagination: emptyPagination(page) };
}

function safeSearchData(data: Partial<SearchResponse> | null | undefined, fallbackQuery: string, fallbackPage: number): SearchResponse {
  const products = Array.isArray(data?.products) ? data.products.filter(Boolean) : [];
  const documents = Array.isArray(data?.documents) ? data.documents.filter(Boolean) : [];
  const pagination = data?.pagination || emptyPagination(fallbackPage);
  return {
    query: data?.query || fallbackQuery,
    products,
    documents,
    pagination: {
      page: Number(pagination.page || fallbackPage),
      limit: Number(pagination.limit || SEARCH_LIMIT),
      total: Number(pagination.total ?? products.length),
      totalPages: Math.max(1, Number(pagination.totalPages || 1)),
      hasNextPage: Boolean(pagination.hasNextPage),
      hasPrevPage: Boolean(pagination.hasPrevPage),
    },
  };
}

function parsePageParam(value: string | null) {
  const page = Number(value || 1);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [value, setValue] = useState(params.get('q') || '');
  const [data, setData] = useState<SearchResponse>(() => emptySearchData(parsePageParam(params.get('page'))));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestionsFocused, setSuggestionsFocused] = useState(false);
  const suggestions = useSearchSuggestions(value);
  const [productView, setProductView] = useState<'grid' | 'list'>(() => {
    if (typeof window === 'undefined') return 'grid';
    return window.localStorage.getItem('ohmx-product-view') === 'list' ? 'list' : 'grid';
  });
  const saleMode = params.get('saleMode') || '';
  const page = parsePageParam(params.get('page'));

  useEffect(() => {
    if (typeof window !== 'undefined') window.localStorage.setItem('ohmx-product-view', productView);
  }, [productView]);

  useEffect(() => {
    const q = (params.get('q') || '').trim();
    const requestedPage = parsePageParam(params.get('page'));
    setValue(q);
    if (!q) {
      setLoading(false);
      setError('');
      setData(emptySearchData(requestedPage));
      return;
    }

    let active = true;
    const query = new URLSearchParams();
    query.set('q', q);
    query.set('page', String(requestedPage));
    query.set('limit', String(SEARCH_LIMIT));
    if (saleMode) query.set('saleMode', saleMode);

    setLoading(true);
    setError('');
    api<SearchResponse>(`/search?${query.toString()}`)
      .then((response) => {
        if (active) setData(safeSearchData(response, q, requestedPage));
      })
      .catch(() => {
        if (active) {
          setError('Не удалось выполнить поиск. Попробуйте изменить запрос или повторить позже.');
          setData(emptySearchData(requestedPage));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params, saleMode]);

  const hasQuery = useMemo(() => Boolean(params.get('q')), [params]);
  const totalFound = data.pagination.total;
  const totalPages = Math.max(1, data.pagination.totalPages || 1);
  const currentPage = Math.min(Math.max(1, data.pagination.page || page), totalPages);
  const hasProducts = data.products.length > 0;
  const hasDocuments = data.documents.length > 0;
  const showEmptyState = hasQuery && !loading && !error && totalFound === 0 && !hasDocuments;

  const setPage = (nextPage: number) => {
    const safePage = Math.max(1, nextPage);
    const next = new URLSearchParams(params);
    if (safePage > 1) next.set('page', String(safePage));
    else next.delete('page');
    setParams(next);
  };

  const submit = () => {
    const next = new URLSearchParams();
    if (value.trim()) next.set('q', value.trim());
    if (saleMode) next.set('saleMode', saleMode);
    setParams(next);
  };

  const setSaleMode = (nextMode: string) => {
    const next = new URLSearchParams(params);
    if (nextMode) next.set('saleMode', nextMode);
    else next.delete('saleMode');
    next.delete('page');
    setParams(next);
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    setValue(suggestion.value || suggestion.label);
    setSuggestionsFocused(false);
    if (suggestion.url) {
      navigate(suggestion.url);
      return;
    }
    const next = new URLSearchParams();
    next.set('q', suggestion.value || suggestion.label);
    if (saleMode) next.set('saleMode', saleMode);
    setParams(next);
  };

  return (
    <div className="page space-y-6">
      <div>
        <div className="section-caption">Поиск</div>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Поиск по SKU, бренду, названию и документам</h1>
        <p className="mt-2 max-w-3xl text-slate-600">Точный SKU получает максимальный приоритет. Поддерживаются латиница, цифры, дефисы, пробелы и частичные совпадения.</p>
      </div>

      <div onFocus={() => setSuggestionsFocused(true)} onBlur={() => window.setTimeout(() => setSuggestionsFocused(false), 120)}>
        <SearchBar
          value={value}
          onChange={setValue}
          onSubmit={submit}
          placeholder="Например: 088H3122, Danfoss, APC Back-UPS, инструкция DEVI"
          suggestions={suggestions}
          suggestionsOpen={suggestionsFocused && value.trim().length >= 2}
          onSuggestionSelect={selectSuggestion}
        />
      </div>

      <div className="flex flex-wrap gap-2 text-sm text-slate-500">
        <span className="mr-1 font-medium text-slate-600">Примеры:</span>
        {searchExamples.map((example) => (
          <button key={example} className="chip bg-card" onClick={() => { setValue(example); setParams(new URLSearchParams({ q: example })); }}>
            {example}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select className="field max-w-xs" value={saleMode} onChange={(e) => setSaleMode(e.target.value)}>
          <option value="">Любой сценарий продажи</option>
          <option value="buy_now">Можно купить онлайн</option>
          <option value="price_request">Цена по запросу</option>
          <option value="preorder">Под заказ</option>
          <option value="price_eta_request">Запрос цены и срока</option>
        </select>
        <ViewModeToggle value={productView} onChange={setProductView} />
      </div>

      {!hasQuery ? (
        <div className="text-sm text-slate-500">Начните с SKU, артикула, бренда, названия товара или документа.</div>
      ) : loading ? (
        <div className="panel p-5 text-slate-600">Ищем товары и документы…</div>
      ) : error ? (
        <div className="panel border-danger/30 bg-danger/5 p-5 text-danger">{error}</div>
      ) : (
        <div className="text-sm text-slate-500">Найдено товаров: {totalFound} · Документы: {data.documents.length} · Страница {currentPage} из {totalPages}</div>
      )}

      {hasProducts && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-950">Результаты поиска</h2>
            <span className="text-sm text-slate-500">Показано {data.products.length} из {totalFound}</span>
          </div>
          <div className={productView === 'grid' ? 'product-grid' : 'space-y-4'}>
            {data.products.map((product: any) => <ProductCard key={product.id || product.slug} product={product} view={productView} />)}
          </div>
          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button className="btn-secondary" disabled={!data.pagination.hasPrevPage || loading} onClick={() => setPage(currentPage - 1)}>Назад</button>
              <span className="text-sm text-slate-500">Страница {currentPage} из {totalPages}</span>
              <button className="btn-primary" disabled={!data.pagination.hasNextPage || loading} onClick={() => setPage(currentPage + 1)}>Вперёд</button>
            </div>
          ) : null}
        </section>
      )}

      {hasDocuments && (
        <div className="panel p-5">
          <h2 className="text-xl font-semibold text-slate-950">Документы</h2>
          <div className="mt-4 space-y-3">
            {data.documents.map((document: any) => (
              <div key={document.id} className="rounded-2xl border border-line bg-card p-4">
                <a href={document.file_url} target="_blank" rel="noreferrer" className="font-semibold text-slate-950 hover:text-primary">{document.document_name}</a>
                <div className="mt-1 text-sm text-slate-500">{document.brand_name || 'Без бренда'} · SKU {document.sku}</div>
                <div className="mt-2">
                  <Link to={`/product/${document.product_slug}`} className="text-sm font-medium text-primary">Открыть товар</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showEmptyState ? (
        <div className="panel p-5 text-slate-600">Ничего не найдено. Отправьте артикул или фото — поможем подобрать.</div>
      ) : null}
    </div>
  );
}
