import { useMemo, useState } from 'react';
import { api } from '../api/client';
import { useStore } from '../store/useStore';

export function CartPage() {
  const { cart, updateQty, removeFromCart, clearCart } = useStore();
  const [form, setForm] = useState({ customer_name: '', phone: '', email: '', delivery_type: 'pickup', pickup_warehouse: 'Комитас', comment: '' });
  const [order, setOrder] = useState<any>(null);
  const total = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.quantity, 0), [cart]);
  const submit = async () => {
    const created = await api('/orders', { method: 'POST', body: JSON.stringify({ ...form, items: cart, total_amount: total }) });
    setOrder(created);
    clearCart();
  };
  return (
    <div className="page space-y-4">
      <h1 className="text-3xl font-bold">Корзина</h1>
      {!cart.length && !order && <div className="panel p-4 text-slate-300">Корзина пуста.</div>}
      {!!cart.length && <div className="space-y-3">{cart.map((item) => <div key={item.productId} className="panel flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"><div><div className="font-semibold">{item.name}</div><div className="text-sm text-muted">{item.sku}</div></div><div className="flex items-center gap-3"><input className="field max-w-24" type="number" value={item.quantity} onChange={(e) => updateQty(item.productId, Number(e.target.value || 1))} /><div>{(item.price * item.quantity).toLocaleString('ru-RU')} AMD</div><button className="btn-secondary" onClick={() => removeFromCart(item.productId)}>Удалить</button></div></div>)}</div>}
      {!!cart.length && <div className="panel grid gap-3 p-4 md:grid-cols-2"><input className="field" placeholder="Имя" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /><input className="field" placeholder="Телефон" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /><input className="field" placeholder="Email (опционально)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><select className="field" value={form.delivery_type} onChange={(e) => setForm({ ...form, delivery_type: e.target.value })}><option value="pickup">Самовывоз</option><option value="delivery">Доставка</option></select><input className="field" placeholder="Склад самовывоза" value={form.pickup_warehouse} onChange={(e) => setForm({ ...form, pickup_warehouse: e.target.value })} /><input className="field md:col-span-2" placeholder="Комментарий" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /><div className="md:col-span-2 rounded-2xl border border-line bg-card px-4 py-3 text-sm text-slate-300">Наличие и срок поставки подтвердит менеджер.</div><div className="md:col-span-2 flex items-center justify-between"><div className="text-2xl font-bold">Итого: {total.toLocaleString('ru-RU')} AMD</div><button className="btn-primary" onClick={submit}>Оформить заказ</button></div></div>}
      {order && <div className="panel p-4"><h2 className="text-2xl font-bold">Заказ оформлен</h2><div className="mt-2">Номер заказа: <span className="font-mono">{order.order_number}</span></div><button className="mt-3 btn-primary" onClick={() => navigator.clipboard.writeText(order.order_number)}>Скопировать заказ</button></div>}
    </div>
  );
}
