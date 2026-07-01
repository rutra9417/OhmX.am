import { ViewGrid, ViewList } from './Icons';

type ViewMode = 'grid' | 'list';

export function ViewModeToggle({ value, onChange }: { value: ViewMode; onChange: (value: ViewMode) => void }) {
  return (
    <div className="view-toggle" aria-label="Режим отображения товаров">
      <button
        type="button"
        className={`view-toggle__btn ${value === 'grid' ? 'active' : ''}`}
        onClick={() => onChange('grid')}
        aria-label="Сетка"
        title="Сетка"
      >
        <ViewGrid className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={`view-toggle__btn ${value === 'list' ? 'active' : ''}`}
        onClick={() => onChange('list')}
        aria-label="Список"
        title="Список"
      >
        <ViewList className="h-4 w-4" />
      </button>
    </div>
  );
}
