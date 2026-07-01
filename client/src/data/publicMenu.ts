export type PublicCategory = {
  title: string;
  slug: string;
  to: string;
  description: string;
  imageUrl?: string;
  accent: string;
  imagePrompt?: string;
};

export const publicCategories: PublicCategory[] = [
  {
    title: 'Электрика и щитовое оборудование',
    slug: 'elektrika-i-schitovoe-oborudovanie',
    to: '/catalog/elektrika-i-schitovoe-oborudovanie',
    description: 'автоматы, защита, щитовое оборудование и инженерные комплектующие',
    imageUrl: '/storage/images/root-category-elektrika.png',
    accent: 'from-red-700/90 to-white/10',
    imagePrompt: 'модульные автоматы, УЗО, DIN-рейка, щитовое оборудование, инженерный стиль, красные акценты, без текста, без логотипов, без людей',
  },
  {
    title: 'Розетки и выключатели',
    slug: 'rozetki-i-vyklyuchateli',
    to: '/catalog/rozetki-i-vyklyuchateli',
    description: 'механизмы, рамки, розетки, выключатели и аксессуары',
    imageUrl: '/storage/images/root-category-rozetki-i-vyklyuchateli.png',
    accent: 'from-orange-600/90 to-white/10',
    imagePrompt: 'современные механизмы, рамки, выключатели, розетки, showroom style, без текста и логотипов',
  },
  {
    title: 'Кабель, кабель-каналы и монтаж',
    slug: 'kabel-kabel-kanaly-i-montazh',
    to: '/catalog/kabel-kabel-kanaly-i-montazh',
    description: 'кабели, кабель-каналы, лотки, крепёж и монтажная организация',
    imageUrl: '/storage/images/root-category-kabelnye-sistemy.png',
    accent: 'from-amber-600/90 to-white/10',
    imagePrompt: 'кабели, кабель-каналы, гофра, лотки, монтажная организация проводки',
  },
  {
    title: 'Освещение',
    slug: 'osveschenie',
    to: '/catalog/osveschenie',
    description: 'технические светильники, LED-решения и промышленный свет',
    imageUrl: '/storage/images/root-category-osveshchenie.png',
    accent: 'from-yellow-500/90 to-white/10',
    imagePrompt: 'технические светильники, LED-решения, архитектурный и промышленный свет',
  },
  {
    title: 'HVAC и теплоснабжение',
    slug: 'hvac-i-teplosnabzhenie',
    to: '/catalog/hvac-i-teplosnabzhenie',
    description: 'вентиляция, фанкойлы, радиаторы, котельная и климатические системы',
    imageUrl: '/storage/images/root-category-vodyanoe-otoplenie-i-kotelnaya.png',
    accent: 'from-sky-600/90 to-white/10',
    imagePrompt: 'вентиляция, фанкойлы, радиаторы, котельная и климатические инженерные системы',
  },
  {
    title: 'Электрическое отопление',
    slug: 'elektricheskoe-otoplenie',
    to: '/catalog/elektricheskoe-otoplenie',
    description: 'тёплый пол, нагревательные маты, кабели, термостаты',
    imageUrl: '/storage/images/root-category-elektricheskoe-otoplenie.png',
    accent: 'from-red-500/90 to-white/10',
    imagePrompt: 'тёплый пол, нагревательные маты, кабели, термостаты',
  },
  {
    title: 'Трубопроводная арматура и гидравлика',
    slug: 'truboprovodnaya-armatura-i-gidravlika',
    to: '/catalog/truboprovodnaya-armatura-i-gidravlika',
    description: 'клапаны, фитинги, насосы, гидравлика и водоснабжение',
    imageUrl: '/storage/images/root-category-truboprovodnaya-armatura-i-gidravlika.png',
    accent: 'from-indigo-700/90 to-white/10',
    imagePrompt: 'клапаны, фитинги, соединения, латунные и стальные элементы',
  },
  {
    title: 'Автоматика и управление',
    slug: 'avtomatika-i-upravlenie',
    to: '/catalog/avtomatika-i-upravlenie',
    description: 'реле, контроллеры, датчики, приводы и управление',
    imageUrl: '/storage/images/root-category-avtomatika-i-upravlenie.png',
    accent: 'from-fuchsia-700/90 to-white/10',
    imagePrompt: 'реле, контроллеры, датчики, исполнительные устройства',
  },
];

export const publicHeaderItems = [
  { to: '/', label: 'Главная' },
  { to: '/catalog', label: 'Каталог' },
  { to: '/brands', label: 'Бренды' },
  { to: '/tools', label: 'Инструменты' },
  { to: '/promotions', label: 'Акции' },
  { to: '/documentation', label: 'Документация' },
  { to: '/contacts', label: 'Контакты' },
] as const;

export const featuredBrands = [
  'Legrand', 'Danfoss', 'Emmeti', 'Riello', 'F.I.V.', 'DEVI', 'Fenix', 'Beretta', 'GEYA', 'BPS Clima', 'KVZ-Heat', 'JSL Electro', 'Thermostats', 'APC', 'Massive', 'Ideal Lux', 'Carlo Poletti', 'FLEXICORE', 'LAPP', 'Baltur', 'Tecofi', 'Licon', 'HIF', 'DAB', 'Intuis - Airelec', 'Krats', 'Bastion', 'Cablofil', 'Finder', 'Top Cable', 'IMAS', 'OJ Electronics', 'Korado', 'Techno Heat', 'Philips', 'Sira', 'Techno', 'TICA', 'Lena Lighting', 'Calpeda', 'OJT TAPE 21', 'Без бренда'
] as const;

export const contactCards = [
  { title: 'Телефон', value: '+374 (00) 00-00-00', hint: 'для заказов и подбора' },
  { title: 'Telegram / WhatsApp', value: '@ohmxam', hint: 'отправьте SKU, фото или задачу' },
  { title: 'Адрес', value: 'Ереван, шоурум / склад', hint: 'самовывоз и консультации по согласованию' },
] as const;
