import { Link } from 'react-router-dom';
import type { PublicCategory } from '../data/publicMenu';
import { ManagedImage } from './ManagedImage';
import { PinButton } from './PinButton';

type Props = {
  item: PublicCategory & { productsCount?: number; childrenCount?: number };
  pinned?: boolean;
  onTogglePin?: () => void;
};

export function PublicCategoryCard({ item, pinned = false, onTogglePin }: Props) {
  return (
    <Link to={item.to} className="category-showcase-card group">
      <div className="flex items-start justify-between gap-3">
        <div className="category-showcase-card__header">
          <div className="category-showcase-card__title">{item.title}</div>
        </div>
        {onTogglePin ? <PinButton active={pinned} onClick={onTogglePin} title={pinned ? 'Открепить категорию' : 'Закрепить категорию'} /> : null}
      </div>
      <div className="category-showcase-card__subtitle">{item.description}</div>
      <div className={`category-showcase-card__media bg-gradient-to-br ${item.accent}`}>
        <ManagedImage
          src={item.imageUrl}
          alt={item.title}
          placeholderTitle={item.title}
          placeholderSubtitle="Категория"
          className="category-showcase-card__image"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          {typeof item.childrenCount === 'number' ? <span className="category-stat-pill">{item.childrenCount} направлений</span> : null}
          {typeof item.productsCount === 'number' ? <span className="category-stat-pill">{item.productsCount} товаров</span> : null}
        </div>
        <div className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <span>Смотреть раздел</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}
