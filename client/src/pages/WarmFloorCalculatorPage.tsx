// client/src/pages/WarmFloorCalculatorPage.tsx

import { Breadcrumbs } from '../components/Breadcrumbs';
import { WarmFloorCalculator } from '../features/warmFloor/components/WarmFloorCalculator';

export function WarmFloorCalculatorPage() {
  return (
    <div className="page space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Главная', to: '/' },
          { label: 'Инструменты', to: '/tools' },
          { label: 'Калькулятор тёплого пола' },
        ]}
      />

      <div className="rounded-[28px] border border-line bg-surface p-6">
        <h1 className="text-3xl font-bold text-fg-strong">Калькулятор электрического тёплого пола</h1>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          Расчёт кабелей, матов, монтажной ленты, терморегуляторов и аксессуаров с учётом покрытия, основания и бренда.
        </p>
      </div>

      <WarmFloorCalculator />
    </div>
  );
}
