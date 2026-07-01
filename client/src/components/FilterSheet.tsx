import { BrandChip } from './BrandChip';
export function FilterSheet({ brands, activeBrand, setBrand }: { brands: string[]; activeBrand: string; setBrand: (v: string) => void }) {
  return (
    <div className="panel p-4">
      <div className="mb-3 text-sm font-medium text-slate-200">Фильтр бренда</div>
      <div className="flex flex-wrap gap-2">
        <BrandChip brand="Все" active={!activeBrand} onClick={() => setBrand('')} />
        {brands.map((brand) => <BrandChip key={brand} brand={brand} active={activeBrand === brand} onClick={() => setBrand(brand)} />)}
      </div>
    </div>
  );
}
