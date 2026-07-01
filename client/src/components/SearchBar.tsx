import { Search } from './Icons';

export type SearchSuggestion = {
  id: string;
  type: 'product' | 'category' | 'brand' | 'document';
  label: string;
  detail?: string;
  value?: string;
  url?: string;
  imageUrl?: string;
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  compact?: boolean;
  suggestions?: SearchSuggestion[];
  suggestionsOpen?: boolean;
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
};

const suggestionTypeLabel: Record<SearchSuggestion['type'], string> = {
  product: 'Товар',
  category: 'Категория',
  brand: 'Бренд',
  document: 'Документ',
};

export function SearchBar({
  value,
  onChange,
  placeholder = 'Поиск по SKU, бренду или названию',
  onSubmit,
  compact = false,
  suggestions = [],
  suggestionsOpen = false,
  onSuggestionSelect,
}: Props) {
  return (
    <div className="search-combobox">
      <label className={`search-shell ${compact ? 'search-shell--compact' : ''}`}>
        <Search className="h-5 w-5 text-slate-400 sm:h-6 sm:w-6" />
        <input
          className="search-shell__input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSubmit?.();
          }}
          placeholder={placeholder}
          autoComplete="off"
        />
        {onSubmit ? (
          <button type="button" className={`btn-primary ${compact ? 'hidden sm:inline-flex' : 'inline-flex'}`} onClick={onSubmit}>
            Найти
          </button>
        ) : null}
      </label>

      {suggestionsOpen && suggestions.length ? (
        <div className="search-suggestions" role="listbox">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              type="button"
              className="search-suggestions__item"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSuggestionSelect?.(suggestion)}
            >
              {suggestion.type === 'product' ? (
                <span className="search-suggestions__thumb" aria-hidden="true">
                  {suggestion.imageUrl ? (
                    <img src={suggestion.imageUrl} alt="" className="search-suggestions__thumb-image" loading="lazy" />
                  ) : (
                    <span className="search-suggestions__thumb-fallback">Товар</span>
                  )}
                </span>
              ) : (
                <span className="search-suggestions__badge">{suggestionTypeLabel[suggestion.type] || 'Поиск'}</span>
              )}
              <span className="search-suggestions__copy">
                <span className="search-suggestions__label">{suggestion.label}</span>
                {suggestion.detail ? <span className="search-suggestions__detail">{suggestion.detail}</span> : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
