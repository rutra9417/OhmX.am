import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { normalizeUserPreferences, useStore, type UserBudgetLevel, type UserPreferences, type UserRole } from '../store/useStore';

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

const projectTypeOptions = ['Квартира', 'Частный дом', 'Офис / коммерция', 'Сервис и ремонт', 'Монтажный объект'] as const;

const budgetLabels: Record<UserBudgetLevel, string> = {
  unknown: 'Не задан',
  economy: 'Эконом',
  optimal: 'Оптимально',
  premium: 'Премиум',
};

const directionLabels: Record<string, string> = {
  heating: 'Отопление',
  cooling: 'Охлаждение',
  floor_heating: 'Тёплый пол',
  electrical: 'Электрика',
  unknown: 'Не задано',
};

const splitList = (value: string) => value.split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
const joinList = (value: unknown) => Array.isArray(value) ? value.map(String).join(', ') : '';

export function ProfilePage() {
  const navigate = useNavigate();
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const currentUser = useStore((s) => s.currentUser);
  const userAssistantProfile = useStore((s) => s.userAssistantProfile);
  const setUserAssistantProfile = useStore((s) => s.setUserAssistantProfile);
  const updateUserProfile = useStore((s) => s.updateUserProfile);
  const logout = useStore((s) => s.logout);
  const favorites = useStore((s) => s.favorites);
  const recent = useStore((s) => s.recent);
  const pinnedTools = useStore((s) => s.pinnedTools);
  const pinnedItems = useStore((s) => s.pinnedItems);
  const [products, setProducts] = useState<any[]>([]);
  const [saved, setSaved] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'consumer' as UserRole,
    specializations: [] as string[],
    preferredCategories: [] as string[],
    projectTypes: [] as string[],
    preferredBrands: '',
    budgetLevel: 'optimal' as UserBudgetLevel,
    aiNotes: '',
    rememberAiHistory: true,
    communicationChannel: 'any' as UserPreferences['communicationChannel'],
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth', { replace: true });
      return;
    }
    api<any[]>('/products?limit=100').then(setProducts).catch(() => setProducts([]));
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!currentUser?.id) return;
    api<{ userContextDocument?: typeof userAssistantProfile }>(`/ai-engineering/profile/${currentUser.id}`)
      .then((data) => {
        if (data.userContextDocument) setUserAssistantProfile(data.userContextDocument);
      })
      .catch(() => undefined);
  }, [currentUser?.id, setUserAssistantProfile]);

  useEffect(() => {
    if (!currentUser) return;
    const profilePreferences = normalizeUserPreferences({ ...(userAssistantProfile?.preferences || {}), ...(currentUser.preferences || {}) });
    setProfileForm({
      name: currentUser.name,
      phone: currentUser.phone,
      email: currentUser.email,
      role: currentUser.role,
      specializations: currentUser.specializations || [],
      preferredCategories: profilePreferences.preferredCategories,
      projectTypes: profilePreferences.projectTypes,
      preferredBrands: joinList(profilePreferences.preferredBrands),
      budgetLevel: profilePreferences.budgetLevel,
      aiNotes: profilePreferences.aiNotes,
      rememberAiHistory: profilePreferences.rememberAiHistory,
      communicationChannel: profilePreferences.communicationChannel,
    });
  }, [currentUser, userAssistantProfile?.preferences]);

  const favoriteProducts = useMemo(() => products.filter((product) => favorites.includes(product.id)), [products, favorites]);
  const recentProducts = useMemo(() => recent.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean), [recent, products]);
  const groupedPins = useMemo(() => ({
    brands: pinnedItems.filter((item) => item.type === 'brand'),
    categories: pinnedItems.filter((item) => item.type === 'category'),
    subcategories: pinnedItems.filter((item) => item.type === 'subcategory'),
    series: pinnedItems.filter((item) => item.type === 'series'),
    products: pinnedItems.filter((item) => item.type === 'product'),
  }), [pinnedItems]);

  const assistantMemory = userAssistantProfile?.assistantMemory || {};
  const activity = userAssistantProfile?.activity || {};
  const selections = Array.isArray(userAssistantProfile?.engineeringSelections) ? userAssistantProfile!.engineeringSelections : [];
  const activeDirection = String(assistantMemory.lastDirection || (assistantMemory.activeEngineeringSelection as any)?.direction || 'unknown');
  const clientDoc = userAssistantProfile?.clientRequirementDocument;

  const toggleArrayValue = (field: 'specializations' | 'preferredCategories' | 'projectTypes', item: string) => {
    setProfileForm((current) => ({
      ...current,
      [field]: current[field].includes(item)
        ? current[field].filter((value) => value !== item)
        : [...current[field], item],
    }));
  };

  const saveProfile = () => {
    const preferences: UserPreferences = {
      preferredBrands: splitList(profileForm.preferredBrands),
      preferredCategories: profileForm.role === 'installer' ? profileForm.specializations : profileForm.preferredCategories,
      projectTypes: profileForm.projectTypes,
      budgetLevel: profileForm.budgetLevel,
      aiNotes: profileForm.aiNotes.trim(),
      rememberAiHistory: profileForm.rememberAiHistory,
      communicationChannel: profileForm.communicationChannel,
    };
    updateUserProfile({
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim(),
      email: profileForm.email.trim(),
      role: profileForm.role,
      specializations: profileForm.role === 'installer' ? profileForm.specializations : [],
      preferences,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  if (!currentUser) return null;

  return (
    <div className="page space-y-4">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Личный кабинет' }]} />

      <div className="panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-primary text-xl font-bold text-white">
              {currentUser.name.trim().slice(0, 1).toUpperCase() || 'O'}
            </div>
            <div className="min-w-0">
              <div className="section-caption">OhmX ID</div>
              <h1 className="mt-1 text-3xl font-bold text-slate-950">Личный кабинет</h1>
              <p className="mt-2 text-slate-600">Профиль, история, заявки и память ИИ-инженера для персонального подбора.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/tools/ai-engineering-selector" className="btn-primary">Открыть ИИ-подбор</Link>
            <button className="btn-secondary" onClick={() => { logout(); navigate('/auth'); }}>Выйти</button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="profile-fact-card">
            <div className="profile-fact-card__label">Тип клиента</div>
            <div className="profile-fact-card__value">{currentUser.role === 'installer' ? 'Инсталлятор / инженер' : 'Покупатель'}</div>
          </div>
          <div className="profile-fact-card">
            <div className="profile-fact-card__label">Бюджет ИИ</div>
            <div className="profile-fact-card__value">{budgetLabels[profileForm.budgetLevel]}</div>
          </div>
          <div className="profile-fact-card">
            <div className="profile-fact-card__label">История ИИ</div>
            <div className="profile-fact-card__value">{profileForm.rememberAiHistory ? 'Включена' : 'Выключена'}</div>
          </div>
          <div className="profile-fact-card">
            <div className="profile-fact-card__label">Последний подбор</div>
            <div className="profile-fact-card__value">{directionLabels[activeDirection] || activeDirection}</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="panel p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="section-caption">Данные профиля</div>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">Контакты и роль</h2>
            </div>
            {saved ? <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm text-primary">Сохранено</span> : null}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-500">Имя</label>
              <input className="field" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-500">Телефон</label>
              <input className="field" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-500">Email</label>
              <input className="field" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 block text-sm font-medium text-slate-500">Роль</div>
            <div className="auth-role-grid">
              <button type="button" className={`auth-role-card ${profileForm.role === 'installer' ? 'active' : ''}`} onClick={() => setProfileForm({ ...profileForm, role: 'installer' })}>
                <div className="auth-role-card__title">Инсталлятор / инженер</div>
                <div className="auth-role-card__text">Показывать профессиональные сценарии, объекты и специализации.</div>
              </button>
              <button type="button" className={`auth-role-card ${profileForm.role === 'consumer' ? 'active' : ''}`} onClick={() => setProfileForm({ ...profileForm, role: 'consumer', specializations: [] })}>
                <div className="auth-role-card__title">Покупатель</div>
                <div className="auth-role-card__text">Фокус на быстрых покупках, корзине и простых рекомендациях.</div>
              </button>
            </div>
          </div>

          <button className="btn-primary mt-6" onClick={saveProfile}>Сохранить профиль</button>
        </section>

        <aside className="panel p-5 md:p-6">
          <div className="section-caption">ИИ-память</div>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">Что ИИ знает о клиенте</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="rounded-2xl border border-line bg-card p-4">
              <div className="font-semibold text-slate-950">Контекстный документ</div>
              <div className="mt-1">{userAssistantProfile?.documentId || 'Создастся после первого сохранения / подбора'}</div>
            </div>
            <div className="rounded-2xl border border-line bg-card p-4">
              <div className="font-semibold text-slate-950">Подборы и расчёты</div>
              <div className="mt-1">{selections.length} сохранённых сценариев · {clientDoc?.calculations?.length || 0} расчётов</div>
            </div>
            <div className="rounded-2xl border border-line bg-card p-4">
              <div className="font-semibold text-slate-950">Активность</div>
              <div className="mt-1">{(activity.viewedProducts as unknown[] | undefined)?.length || recent.length} просмотров · {favorites.length} избранных · {pinnedItems.length} закреплений</div>
            </div>
          </div>
        </aside>
      </div>

      <section className="panel p-5 md:p-6">
        <div className="section-caption">Персонализация</div>
        <h2 className="mt-2 text-2xl font-bold text-slate-950">Предпочтения для рекомендаций</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Эти настройки подставляются в ИИ-инженер и помогают не начинать каждый подбор с нуля.</p>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-sm font-medium text-slate-500">Бюджет по умолчанию</div>
            <div className="grid gap-2 sm:grid-cols-3">
              {(['economy', 'optimal', 'premium'] as UserBudgetLevel[]).map((level) => (
                <button key={level} type="button" className={`auth-role-card ${profileForm.budgetLevel === level ? 'active' : ''}`} onClick={() => setProfileForm({ ...profileForm, budgetLevel: level })}>
                  <div className="auth-role-card__title">{budgetLabels[level]}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-500">Предпочитаемые бренды</label>
            <input className="field" value={profileForm.preferredBrands} onChange={(e) => setProfileForm({ ...profileForm, preferredBrands: e.target.value })} placeholder="Legrand, Danfoss, DEVI" />
          </div>

          <div>
            <div className="mb-2 text-sm font-medium text-slate-500">{profileForm.role === 'installer' ? 'Специализации' : 'Интересующие направления'}</div>
            <div className="auth-specialization-grid">
              {specializationOptions.map((item) => {
                const field = profileForm.role === 'installer' ? 'specializations' : 'preferredCategories';
                const active = profileForm[field].includes(item);
                return (
                  <button key={item} type="button" className={`auth-specialization-chip ${active ? 'active' : ''}`} onClick={() => toggleArrayValue(field, item)}>
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-medium text-slate-500">Типы объектов</div>
            <div className="auth-specialization-grid">
              {projectTypeOptions.map((item) => (
                <button key={item} type="button" className={`auth-specialization-chip ${profileForm.projectTypes.includes(item) ? 'active' : ''}`} onClick={() => toggleArrayValue('projectTypes', item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-500">Заметка для ИИ</label>
            <textarea className="field min-h-[110px] resize-y" value={profileForm.aiNotes} onChange={(e) => setProfileForm({ ...profileForm, aiNotes: e.target.value })} placeholder="Например: предлагать оптимальный вариант, учитывать монтаж на старом объекте, не показывать конкретные остатки." />
          </div>
        </div>

        <label className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-card p-4 text-sm text-slate-600">
          <input type="checkbox" className="mt-1" checked={profileForm.rememberAiHistory} onChange={(e) => setProfileForm({ ...profileForm, rememberAiHistory: e.target.checked })} />
          <span><strong className="text-slate-950">Запоминать историю ИИ-подборов.</strong><br />Сохраняются диалоги, расчёты, последние направления и предпочтения в локальном профиле.</span>
        </label>

        <button className="btn-primary mt-5" onClick={saveProfile}>Сохранить предпочтения</button>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="panel p-4">
          <h2 className="text-lg font-semibold text-slate-950">Избранное</h2>
          <div className="mt-3 space-y-2">{favoriteProducts.length ? favoriteProducts.map((item) => <Link key={item.id} to={`/product/${item.slug}`} className="block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.name_ru}</Link>) : <p className="text-sm text-slate-300">Пока пусто.</p>}</div>
        </div>
        <div className="panel p-4">
          <h2 className="text-lg font-semibold text-slate-950">Закреплённые</h2>
          <div className="mt-3 space-y-3 text-sm">
            {groupedPins.brands.length ? <div><div className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-500">Бренды</div>{groupedPins.brands.slice(0, 4).map((item) => <Link key={`${item.type}-${item.id}-${item.contextId || 'root'}`} to={item.url} className="mb-2 block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.title}</Link>)}</div> : null}
            {groupedPins.categories.length ? <div><div className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-500">Категории</div>{groupedPins.categories.slice(0, 4).map((item) => <Link key={`${item.type}-${item.id}-${item.contextId || 'root'}`} to={item.url} className="mb-2 block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.title}</Link>)}</div> : null}
            {groupedPins.subcategories.length ? <div><div className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-500">Подкатегории</div>{groupedPins.subcategories.slice(0, 4).map((item) => <Link key={`${item.type}-${item.id}-${item.contextId || 'root'}`} to={item.url} className="mb-2 block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.title}</Link>)}</div> : null}
            {groupedPins.series.length ? <div><div className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-500">Серии</div>{groupedPins.series.slice(0, 4).map((item) => <Link key={`${item.type}-${item.id}-${item.contextId || 'root'}`} to={item.url} className="mb-2 block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.title}</Link>)}</div> : null}
            {groupedPins.products.length ? <div><div className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-500">Товары</div>{groupedPins.products.slice(0, 4).map((item) => <Link key={`${item.type}-${item.id}-${item.contextId || 'root'}`} to={item.url} className="mb-2 block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.title}</Link>)}</div> : null}
            {!groupedPins.brands.length && !groupedPins.categories.length && !groupedPins.subcategories.length && !groupedPins.series.length && !groupedPins.products.length ? <p className="text-sm text-slate-300">Пока пусто.</p> : null}
          </div>
        </div>
        <div className="panel p-4">
          <h2 className="text-lg font-semibold text-slate-950">История и инструменты</h2>
          <div className="mt-3 space-y-2">{recentProducts.slice(0, 4).map((item: any) => <Link key={item.slug} to={`/product/${item.slug}`} className="block rounded-xl border border-line bg-card px-3 py-3 text-sm">{item.name_ru}</Link>)}{pinnedTools.map((slug) => <Link key={slug} to="/tools" className="block rounded-xl border border-line bg-card px-3 py-3 text-sm">Инструмент: {slug}</Link>)}{!recentProducts.length && !pinnedTools.length && <p className="text-sm text-slate-300">Пока пусто.</p>}</div>
        </div>
      </div>
    </div>
  );
}
