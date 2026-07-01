import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { contactCards } from '../data/publicMenu';

export function ContactsPage() {
  const [params] = useSearchParams();

  const requestSummary = useMemo(() => {
    const sku = params.get('sku');
    const product = params.get('product');
    const brand = params.get('brand');
    const intent = params.get('intent');
    if (!sku && !product && !brand && !intent) return null;
    return { sku, product, brand, intent };
  }, [params]);

  return (
    <div className="page space-y-6">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Контакты' }]} />
      <div>
        <div className="section-caption">Контакты</div>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Связь, запрос цены и подбор оборудования</h1>
        <p className="mt-2 max-w-3xl text-slate-600">Отправьте артикул, фото, задачу или список позиций. Менеджер подтвердит цену, наличие, срок и поможет подобрать аналог.</p>
      </div>

      {requestSummary ? (
        <div className="panel p-5">
          <div className="section-caption">Контекст запроса</div>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
            {requestSummary.sku ? <div><span className="font-semibold text-slate-950">SKU:</span> {requestSummary.sku}</div> : null}
            {requestSummary.product ? <div><span className="font-semibold text-slate-950">Товар:</span> {requestSummary.product}</div> : null}
            {requestSummary.brand ? <div><span className="font-semibold text-slate-950">Бренд:</span> {requestSummary.brand}</div> : null}
            {requestSummary.intent ? <div><span className="font-semibold text-slate-950">Запрос:</span> {requestSummary.intent}</div> : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {contactCards.map((item) => (
          <div key={item.title} className="panel p-5">
            <div className="section-caption">{item.title}</div>
            <div className="mt-2 text-lg font-semibold text-slate-950">{item.value}</div>
            <div className="mt-2 text-sm leading-6 text-slate-600">{item.hint}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-950">Как заказать</h2>
          <ol className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            <li>1. Отправьте SKU, ссылку, фото или задачу.</li>
            <li>2. Мы подтвердим наличие, цену и срок.</li>
            <li>3. После согласования оформим заказ и доставку.</li>
          </ol>
        </div>
        <div className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-950">Доставка и получение</h2>
          <div className="mt-3 text-sm leading-6 text-slate-600">Самовывоз и доставка доступны по согласованию. Для проектных и монтажных заказов возможна отдельная комплектация и резервирование.</div>
        </div>
        <div className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-950">Для кого сайт</h2>
          <div className="mt-3 text-sm leading-6 text-slate-600">Для монтажников, бизнеса, инженеров, проектных задач и частных клиентов, которым нужен понятный подбор технических товаров.</div>
        </div>
      </div>
    </div>
  );
}
