import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ToolCard } from '../components/ToolCard';

type ToolItem = {
  slug: string;
  name: string;
  description: string;
  cta?: string;
  href?: string;
  mock_result?: string;
};

const DEFAULT_TOOLS: ToolItem[] = [
  {
    slug: 'ai-engineering-selector',
    name: 'ИИ-инженерный подбор оборудования',
    description: 'Подбор отопления, охлаждения, тёплого пола, котлов, конвекторов и сопутствующих товаров через диалог с ИИ.',
    cta: 'Открыть ИИ-подбор',
    href: '/tools/ai-engineering-selector',
  },
  {
    slug: 'power-calculator',
    name: 'Калькулятор мощности охлаждения/отопления',
    description: 'Предварительный расчёт требуемой мощности в кВт и подбор реальных товаров OhmX.am по наличию.',
    cta: 'Открыть калькулятор',
    href: '/tools/power-calculator',
  },
  {
    slug: 'warm-floor',
    name: 'Подбор электрического тёплого пола',
    description: 'Расчёт кабелей, матов, монтажной ленты, терморегуляторов и аксессуаров.',
    cta: 'Открыть калькулятор',
    href: '/tools/warm-floor',
  },
];

export function ToolsPage() {
  const [tools, setTools] = useState<ToolItem[]>(DEFAULT_TOOLS);
  useEffect(() => {
    api<ToolItem[]>('/tools')
      .then((items) => setTools(items.length ? items : DEFAULT_TOOLS))
      .catch(() => setTools(DEFAULT_TOOLS));
  }, []);

  return (
    <div className="page space-y-4">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Инструменты' }]} />
      <div className="rounded-[28px] border border-line bg-surface p-4 md:p-6">
        <h1 className="text-3xl font-bold text-fg-strong">Инструменты</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-fg-muted">Быстрые инженерные сценарии для полевых задач: расчёт, подбор и переход к товарам без лишнего шума.</p>
      </div>

      <section className="space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          {tools.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
        </div>
      </section>
    </div>
  );
}
