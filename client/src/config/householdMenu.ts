// Household-first category menu configuration for OHMX
// Minimal, frontend-only config. Does NOT change DB or routes.

export type MenuCard = {
  id?: number | string;
  title: string;
  icon?: string;
  priority?: number;
  slugs: string[]; // category slugs this card links to
  categoryIds?: Array<number | string>;
  description?: string;
  isCollapsed?: boolean;
  order?: number;
};

export type MenuGroup = {
  id?: string;
  title: string;
  icon?: string;
  order: number;
  cards: MenuCard[];
  description?: string;
};

// Final household-first order from A6C (best-effort mapping to existing root slugs).
// Note: A6C/A6B artifacts were not available in workspace; slugs below map to existing
// root-category slugs present in client/src/data/publicMenu.ts. If upstream A6C/A6B
// files are supplied later, this config should be updated to include explicit
// categoryIds (e.g. 910031-910039 for lighting) per audit.

export const householdMenu: MenuGroup[] = [
  {
    id: 'household-1',
    title: '🔌 Розетки и выключатели',
    icon: '🔌',
    order: 1,
    cards: [
      {
        title: 'Розетки и выключатели',
        slugs: ['rozetki-i-vyklyuchateli'],
        icon: '🔌',
        description: 'механизмы, рамки, розетки и выключатели',
        order: 1,
      },
    ],
  },
  {
    id: 'household-2',
    title: '🛡️ Щиты, автоматы и защита',
    icon: '🛡️',
    order: 2,
    cards: [
      {
        title: 'Щитовое оборудование и защита',
        slugs: ['elektrika-i-schitovoe-oborudovanie'],
        icon: '🛡️',
        description: 'автоматы, УЗО, щитовое оборудование',
        order: 1,
      },
    ],
  },
  {
    id: 'household-3',
    title: '⚙️ Автоматика для щита и управление',
    icon: '⚙️',
    order: 3,
    cards: [
      {
        title: 'Автоматика и управление',
        slugs: ['avtomatika-i-upravlenie'],
        icon: '⚙️',
        description: 'реле, контроллеры, датчики и управление',
        order: 1,
      },
    ],
  },
  {
    id: 'household-4',
    title: '🔧 Кабель и монтаж',
    icon: '🔧',
    order: 4,
    cards: [
      {
        title: 'Кабель, кабель-каналы и монтаж',
        slugs: ['kabel-kabel-kanaly-i-montazh'],
        icon: '🔧',
        description: 'кабели, лотки, кабель-каналы и монтажные решения',
        order: 1,
      },
    ],
  },
  {
    id: 'household-5',
    title: '🔥 Отопление',
    icon: '🔥',
    order: 5,
    cards: [
      {
        title: 'Электрическое отопление',
        slugs: ['elektricheskoe-otoplenie'],
        icon: '🔥',
        description: 'тёплый пол, нагреватели и комплектующие',
        order: 1,
      },
    ],
  },
  {
    id: 'household-6',
    title: '🌡️ Термостаты и автоматика отопления',
    icon: '🌡️',
    order: 6,
    cards: [
      {
        title: 'Термостаты и автоматика отопления',
        slugs: ['avtomatika-i-upravlenie','elektricheskoe-otoplenie'],
        icon: '🌡️',
        description: 'термостаты, регуляторы и автоматика для отопления',
        order: 1,
      },
    ],
  },
  {
    id: 'household-7',
    title: '🚿 Вода, насосы и арматура',
    icon: '🚿',
    order: 7,
    cards: [
      {
        title: 'Трубопроводная арматура и гидравлика',
        slugs: ['truboprovodnaya-armatura-i-gidravlika'],
        icon: '🚿',
        description: 'насосы, фитинги, клапаны и арматура',
        order: 1,
      },
    ],
  },
  {
    id: 'household-8',
    title: '❄️ Климат и вентиляция',
    icon: '❄️',
    order: 8,
    cards: [
      {
        title: 'HVAC и теплоснабжение',
        slugs: ['hvac-i-teplosnabzhenie'],
        icon: '❄️',
        description: 'вентиляция, климат и системы вентиляции',
        order: 1,
      },
    ],
  },
  {
    id: 'household-9',
    title: '💡 Освещение',
    icon: '💡',
    order: 9,
    cards: [
      {
        title: 'Освещение',
        slugs: ['osveschenie'],
        icon: '💡',
        description: 'все светильники и LED-решения (свернуто)',
        isCollapsed: true,
        order: 1,
      },
    ],
  },
  {
    id: 'household-10',
    title: '🏭 Промышленная электрика и прочее',
    icon: '🏭',
    order: 10,
    cards: [
      {
        title: 'Промышленная электрика и прочее',
        slugs: ['elektrika-i-schitovoe-oborudovanie','osveschenie'],
        icon: '🏭',
        description: 'специализированные решения и промышленная электрика',
        order: 1,
      },
    ],
  },
];
