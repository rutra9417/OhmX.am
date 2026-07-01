import { Link } from 'react-router-dom';

type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <div className="hidden flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500 md:flex">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          {item.to ? <Link to={item.to} className="transition hover:text-white">{item.label}</Link> : <span className="text-slate-400">{item.label}</span>}
          {index < items.length - 1 && <span className="text-slate-700">/</span>}
        </span>
      ))}
    </div>
  );
}
