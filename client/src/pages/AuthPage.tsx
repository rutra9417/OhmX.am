import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useStore, type UserBudgetLevel, type UserPreferences, type UserRole } from '../store/useStore';

const specializationOptions = [
  'Электрика и щитовое оборудование',
  'Розетки, выключатели и электроустановочные изделия',
  'Кабель, кабель-каналы и монтаж',
  'Освещение',
  'Электрическое отопление / теплые полы',
  'Водяное отопление и котельная',
  'Насосы, водоснабжение и гидравлика',
  'HVAC / кондиционирование / вентиляция',
  'Автоматика и управление',
  'UPS / стабилизаторы / резервное питание',
  'Сервис и запасные части',
  'Другое',
] as const;

const projectTypeOptions = [
  'Квартира',
  'Частный дом',
  'Офис / коммерция',
  'Сервис и ремонт',
  'Монтажный объект',
] as const;

const budgetOptions: Array<{ value: UserBudgetLevel; label: string; hint: string }> = [
  { value: 'economy', label: 'Эконом', hint: 'минимальная цена без лишнего' },
  { value: 'optimal', label: 'Оптимально', hint: 'баланс цены, наличия и качества' },
  { value: 'premium', label: 'Премиум', hint: 'лучшие бренды и запас по ресурсу' },
];

const splitList = (value: string) => value.split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const quickRegister = useStore((s) => s.quickRegister);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    role: '' as '' | UserRole,
    specializations: [] as string[],
    preferredCategories: [] as string[],
    projectTypes: [] as string[],
    preferredBrands: '',
    budgetLevel: 'optimal' as UserBudgetLevel,
    aiNotes: '',
    communicationChannel: 'any' as UserPreferences['communicationChannel'],
    rememberAiHistory: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const title = useMemo(() => isAuthenticated ? 'Вы уже авторизованы' : 'Регистрация и личный кабинет', [isAuthenticated]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Введите имя';
    if (!form.phone.trim()) next.phone = 'Введите номер телефона';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Введите корректный email';
    if (!form.role) next.role = 'Выберите тип пользователя';
    if (form.role === 'installer' && !form.specializations.length) next.specializations = 'Выберите хотя бы одну специализацию';
    setErrors(next);
    return !Object.keys(next).length;
  };

  const submit = () => {
    if (!validate()) return;
    const preferences: UserPreferences = {
      preferredBrands: splitList(form.preferredBrands),
      preferredCategories: form.role === 'installer' ? form.specializations : form.preferredCategories,
      projectTypes: form.projectTypes,
      budgetLevel: form.budgetLevel,
      aiNotes: form.aiNotes.trim(),
      rememberAiHistory: form.rememberAiHistory,
      communicationChannel: form.communicationChannel,
    };
    quickRegister({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      role: form.role as UserRole,
      specializations: form.role === 'installer' ? form.specializations : [],
      preferences,
    });
    navigate('/profile', { replace: true, state: { from: location.pathname } });
  };

  const toggleArrayValue = (field: 'specializations' | 'preferredCategories' | 'projectTypes', item: string) => {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(item)
        ? current[field].filter((value) => value !== item)
        : [...current[field], item],
    }));
  };

  if (isAuthenticated) {
    return (
      <div className="page space-y-4">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Личный кабинет' }]} />
        <div className="panel p-6">
          <div className="section-caption">Аккаунт</div>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">{title}</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Ваш профиль уже создан. В кабинете можно проверить историю, избранное и предпочтения для ИИ-подбора.</p>
          <button className="btn-primary mt-5" onClick={() => navigate('/profile')}>Открыть личный кабинет</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page space-y-4">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Регистрация' }]} />

      <div className="panel overflow-hidden">
        <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="p-6 md:p-8">
            <div className="section-caption">OhmX ID</div>
            <h1 className="mt-2 text-3xl font-bold text-fg-strong">Регистрация и личный кабинет</h1>
            <p className="mt-3 max-w-2xl text-fg-soft">
              Профиль сохраняет корзину, избранное, инженерные заявки, историю ИИ-подбора и ваши предпочтения для повторных заказов.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-500">Имя *</label>
                <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Например: Артур" autoComplete="name" />
                {errors.name ? <div className="form-error">{errors.name}</div> : null}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-500">Номер телефона *</label>
                <input className="field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+374 ..." autoComplete="tel" />
                {errors.phone ? <div className="form-error">{errors.phone}</div> : null}
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-500">Email *</label>
                <input className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" />
                {errors.email ? <div className="form-error">{errors.email}</div> : null}
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 block text-sm font-medium text-slate-500">Тип пользователя *</div>
              <div className="auth-role-grid">
                <button type="button" className={`auth-role-card ${form.role === 'installer' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'installer', preferredCategories: [] })}>
                  <div className="auth-role-card__title">Инсталлятор / инженер</div>
                  <div className="auth-role-card__text">Специализации, объекты, персональные подборы и повторные заявки.</div>
                </button>
                <button type="button" className={`auth-role-card ${form.role === 'consumer' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'consumer', specializations: [] })}>
                  <div className="auth-role-card__title">Покупатель</div>
                  <div className="auth-role-card__text">Быстрые покупки, корзина, избранное и рекомендации по задачам.</div>
                </button>
              </div>
              {errors.role ? <div className="form-error">{errors.role}</div> : null}
            </div>

            <button className="btn-primary mt-8 w-full md:w-auto" onClick={submit}>Создать личный кабинет</button>
          </div>

          <aside className="border-t border-line bg-card/70 p-6 md:p-8 lg:border-l lg:border-t-0">
            <div className="section-caption">Предпочтения для ИИ</div>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">Чтобы сайт помнил клиента</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Эти данные будут использоваться в ИИ-инженере: бюджет, любимые бренды, направления и заметки.</p>

            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 text-sm font-medium text-slate-500">Бюджет по умолчанию</div>
                <div className="grid gap-2">
                  {budgetOptions.map((item) => (
                    <button key={item.value} type="button" className={`auth-role-card ${form.budgetLevel === item.value ? 'active' : ''}`} onClick={() => setForm({ ...form, budgetLevel: item.value })}>
                      <div className="auth-role-card__title">{item.label}</div>
                      <div className="auth-role-card__text">{item.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-sm font-medium text-slate-500">{form.role === 'installer' ? 'Специализации *' : 'Интересующие направления'}</div>
                <div className="auth-specialization-grid">
                  {specializationOptions.map((item) => {
                    const field = form.role === 'installer' ? 'specializations' : 'preferredCategories';
                    const active = form[field].includes(item);
                    return (
                      <button key={item} type="button" className={`auth-specialization-chip ${active ? 'active' : ''}`} onClick={() => toggleArrayValue(field, item)}>
                        {item}
                      </button>
                    );
                  })}
                </div>
                {errors.specializations ? <div className="form-error">{errors.specializations}</div> : null}
              </div>

              <div>
                <div className="mb-2 text-sm font-medium text-slate-500">Типы объектов</div>
                <div className="auth-specialization-grid">
                  {projectTypeOptions.map((item) => (
                    <button key={item} type="button" className={`auth-specialization-chip ${form.projectTypes.includes(item) ? 'active' : ''}`} onClick={() => toggleArrayValue('projectTypes', item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-500">Предпочитаемые бренды</label>
                <input className="field" value={form.preferredBrands} onChange={(e) => setForm({ ...form, preferredBrands: e.target.value })} placeholder="Например: Legrand, Danfoss, DEVI" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-500">Заметка для ИИ</label>
                <textarea className="field min-h-[96px] resize-y" value={form.aiNotes} onChange={(e) => setForm({ ...form, aiNotes: e.target.value })} placeholder="Например: всегда предлагать оптимальный вариант, не показывать дешёвые бренды, учитывать старые Android у клиентов..." />
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm text-slate-600">
                <input type="checkbox" className="mt-1" checked={form.rememberAiHistory} onChange={(e) => setForm({ ...form, rememberAiHistory: e.target.checked })} />
                <span><strong className="text-slate-950">Запоминать историю ИИ-подбора.</strong><br />ИИ будет видеть прошлые задачи, выбранные направления и предпочтения в этом браузере и локальной базе.</span>
              </label>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
