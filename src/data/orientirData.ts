import { CaseFilterTag } from '../utils/caseFilter';
import {
  AUTOSERVICE_CASE_IMAGE,
  BARBER_CASE_IMAGE,
  BIOGUARD_CASE_IMAGE,
  SLOTIS_CASE_IMAGE,
} from './caseVisuals';
import { ORIENTIR_CONTACTS } from './contacts';

export { ORIENTIR_CONTACTS };

export interface ShowreelSlide {
  id: string;
  index: string;
  tag: string;
  title: string;
  metric: string;
  caption: string;
  accentColor: string;
  bars: number[];
}

export interface ManifestoStat {
  id: string;
  numericEnd: number;
  decimals?: number;
  prefix?: string;
  suffix: string;
  label: string;
  sublabel: string;
}

export interface DualLayerCase {
  id: string;
  tags: Exclude<CaseFilterTag, 'all'>[];
  directions: ('sites' | 'marketing')[];
  code: string;
  slashTags: string[];
  domain: string;
  liveUrl?: string;
  location: string;
  title: string;
  imagePath: string;
  imageAlt: string;
  primaryResult: string;
  secondaryResult: string;
  // Layer 1: Product & Engineering Mode
  product: {
    summary: string;
    stack: string[];
    metrics: { label: string; value: string }[];
    highlights: string[];
  };
  // Layer 2: Business Economics Mode
  economics: {
    summary: string;
    funnel: { stage: string; before: string; after: string; delta: string }[];
    cplDelta: string;
    dealCycle: string;
    romi: string;
  };
  quote: {
    text: string;
    author: string;
    role: string;
  };
}

export interface ComplianceStandard {
  id: 'A' | 'B';
  label: string;
  title: string;
  lead: string;
  flowTitle: string;
  points: string[];
  flowNodes: { title: string; detail: string }[];
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const PDF_PRESENTATION_URL = './presentation.pdf';

export const PDF_PRESENTATION_FILENAME =
  'Презентация_ПУЛЬС_ООО_iPulse_Приморский_край.pdf';

export const DIAGNOSTIC_EXPERT = {
  name: 'Владимир Андреевич',
  role: 'Основатель и ведущий архитектор ПУЛЬС',
  regionLine: 'Находка · Владивосток (UTC+10)',
  note: 'Лично проверяю ваш сайт на 152-ФЗ, сравниваю с 2–3 конкурентами в городе и готовлю карту внедрения без менеджеров.',
};

export const GROWTH_MAP_ARTIFACTS: { code: string; title: string; detail: string }[] = [
  {
    code: '01 · САЙТ И 152-ФЗ',
    title: 'Чек-ап скорости и рисков РКН',
    detail:
      'Проверяем шрифты, формы, cookie, загрузку на 4G и даём вердикт: точечная доработка или сборка с нуля.',
  },
  {
    code: '02 · КОНКУРЕНТЫ',
    title: 'Сравнение с 2–3 лидерами ниши',
    detail:
      'Показываем, за счёт чего они забирают выдачу в Яндекс Картах, 2ГИС, Директе и нейропоиске.',
  },
  {
    code: '03 · ПЛАН И СМЕТА',
    title: 'Два сценария окупаемости',
    detail:
      'Смета на доработку, новый сайт или трафик. Глубокий аудит (от 25 000 ₽) засчитывается в бюджет старта.',
  },
];

export const SHOWREEL_SLIDES: ShowreelSlide[] = [
  {
    id: 'static',
    index: '01 / WEB-ARCH',
    tag: 'Статика без CMS · 152-ФЗ',
    title: 'Запуск сайта за 72 часа с откликом 0.28 сек',
    metric: 'PageSpeed 99/100',
    caption: 'Локальные шрифты и нулевой трафик на зарубежные серверы.',
    accentColor: '#38BDF8',
    bars: [28, 44, 62, 78, 92, 99],
  },
  {
    id: 'traffic',
    index: '02 / TRAFFIC-DV',
    tag: 'Директ + 2ГИС + FarPost',
    title: 'Системный захват горячего спроса в Приморье',
    metric: '−34% CPL за 5 недель',
    caption: 'Вывод филиалов в ТОП-3 2ГИС и оптимизация семантики по ДВ.',
    accentColor: '#14B8A6',
    bars: [42, 56, 68, 81, 88, 96],
  },
  {
    id: 'calls',
    index: '03 / CALLTRACKING',
    tag: 'Подменные номера +7 423',
    title: 'Запись звонков и возврат упущенной выручки',
    metric: '40% → <6% потерь',
    caption: 'Перезвон за 2 минуты и еженедельный аудит разговоров ОП.',
    accentColor: '#60A5FA',
    bars: [35, 58, 72, 84, 91, 94],
  },
  {
    id: 'b2b',
    index: '04 / B2B-EDO',
    tag: 'ООО · Договор · ЭДО',
    title: 'Калькуляторы и каталоги для B2B и спецтехники',
    metric: 'ROMI 5.2× за квартал',
    caption: 'Интеграция расчётов с CRM и закрывающие акты в Диадок / СБИС.',
    accentColor: '#2DD4BF',
    bars: [30, 48, 65, 79, 90, 98],
  },
];

export const MANIFESTO_STATS: ManifestoStat[] = [
  {
    id: 'romi',
    numericEnd: 4.8,
    decimals: 1,
    suffix: '×',
    label: 'Средний ROMI клиентов',
    sublabel: 'Подтверждено по закрытым сделкам и записям звонков',
  },
  {
    id: 'launch',
    numericEnd: 72,
    prefix: 'от ',
    suffix: ' ч',
    label: 'Запуск боевой статики',
    sublabel: 'Без тяжёлых CMS, баз данных и уязвимостей плагинов',
  },
  {
    id: 'speed',
    numericEnd: 0.28,
    decimals: 2,
    suffix: ' с',
    label: 'Время открытия экрана',
    sublabel: 'Локальные ассеты в РФ на мобильном интернете Приморья',
  },
  {
    id: 'calls',
    numericEnd: 94,
    suffix: '%',
    label: 'Дозвон до отдела продаж',
    sublabel: 'После внедрения коллтрекинга +7 (423) и контроля пропущенных',
  },
];

export const DUAL_LAYER_CASES: DualLayerCase[] = [
  {
    id: 'nakhodka-autoservice',
    tags: ['site-traffic', 'calltracking'],
    directions: ['sites', 'marketing'],
    code: 'PRJCT /01',
    slashTags: ['UI/UX', 'Статика 152-ФЗ', 'Коллтрекинг'],
    domain: 'auto-service-nakhodka.ru',
    location: 'Находка · NDA',
    title: 'Кузовной ремонт и техническое обслуживание иномарок',
    imagePath: AUTOSERVICE_CASE_IMAGE,
    imageAlt: 'Современный техцентр в Находке — упаковка, калькулятор ТО и коллтрекинг',
    primaryResult: '+74% записей в бокс',
    secondaryResult: '−34% CPL · 5 недель',
    product: {
      summary:
        'Заменили медленный конструктор на статический сайт по Стандарту Б 152-ФЗ с интерактивным расчётом ТО под модель авто и прямой записью в свободные окна.',
      stack: ['Статика HTML/React', 'Zero-CDN РФ', 'Калькулятор ТО', 'Коллтрекинг +7 (423)'],
      metrics: [
        { label: 'Загрузка с 4G', value: '0.31 с' },
        { label: 'Отказы с мобильных', value: '−41%' },
        { label: 'Внешних CDN-запросов', value: '0' },
      ],
      highlights: [
        'Два раздельных согласия ПДн и защищённый PHP-шлюз заявок без сторонних скриптов',
        'Квиз-расчёт стоимости кузовного ремонта и ТО прямо в первом экране с передачей параметров менеджеру',
        'Автоматическая привязка подменных номеров к кампаниям Яндекс Директа, 2ГИС и FarPost',
      ],
    },
    economics: {
      summary:
        'Еженедельный аудит записей звонков выявил потерю 40% обращений в часы приёмки; связка с калькулятором и контролем перезвона снизила CPL на треть.',
      funnel: [
        { stage: 'Записей в неделю', before: '24', after: '42', delta: '+74%' },
        { stage: 'Стоимость лида (CPL)', before: '1 480 ₽', after: '980 ₽', delta: '−34%' },
        { stage: 'Потери входящих звонков', before: '40%', after: '< 6%', delta: '−34 п.п.' },
      ],
      cplDelta: '1 480 ₽ → 980 ₽',
      dealCycle: '3.2 дня до заезда в бокс',
      romi: '4.6× за первый квартал',
    },
    quote: {
      text: 'Мы впервые увидели на записях звонков, сколько машин теряли на приёмке в пятницу. Новый калькулятор и перезвон за 2 минуты окупили запуск уже на второй неделе.',
      author: 'Руководитель техцентра (NDA)',
      role: 'г. Находка · 6 постов ремонта',
    },
  },
  {
    id: 'bioguard-v4-shield',
    tags: ['site-traffic', 'b2b'],
    directions: ['sites', 'marketing'],
    code: 'PRJCT /02',
    slashTags: ['WebGL 3D', 'Frontend', 'Deep-Tech'],
    domain: 'vladimirandreevich2209-rgb.github.io/Bio',
    liveUrl: 'https://vladimirandreevich2209-rgb.github.io/Bio/',
    location: 'РФ / ДФО · Hardware & VC',
    title: 'Bio-Guard V4.0 — WebGL-симулятор защитного купола и платформа предзаказа',
    imagePath: BIOGUARD_CASE_IMAGE,
    imageAlt: 'Интерфейс Bio-Guard V4.0 с интерактивным 3D WebGL-симулятором защитного купола',
    primaryResult: '90% партии в резерве',
    secondaryResult: 'WebGL · HoReCa · Serie A',
    product: {
      summary:
        'Упаковали дебютную линейку биомиметического щита Bio-Guard V4.0 (0% химии, радиус до 1000 м², бесшумная турбина <18 дБ) в интерактивную витрину с 3D WebGL-симулятором купола, картой угроз РФ и трёхпоточной лидогенерацией.',
      stack: ['React + WebGL 3D', '4-этапный радар', 'Карта угроз РФ/ДФО', 'RU / EN · Предзаказ'],
      metrics: [
        { label: 'Резерв партии', value: '90% (1 500 шт.)' },
        { label: 'Эффективность ИК', value: '99.4% по клещам' },
        { label: 'Раунд / Инвесторы', value: 'Serie A · $12M' },
      ],
      highlights: [
        'Интерактивный WebGL-стенд: настройка радиуса защиты (65–1000 м²), частоты импульсов 5 Гц и режимов биомимикрии (акустика, тепло 36.6°C, CO₂)',
        'Симулятор 4 физических фаз перехвата (от 830 Гц радара крыльев до вакуумной турбины) и геокарта климатических угроз с пресетом для Дальнего Востока',
        'Разделение воронок: краудфандинговый предзаказ со скидкой 40% (выбор цвета Carbon Black / Bio Neon), B2B-заявки для HoReCa и инвест-портал с PDF-тизером',
      ],
    },
    economics: {
      summary:
        'Вместо сухой карточки товара клиент сам тестирует механику щита в 3D, сравнивает стоимость с химическими репеллентами и выбирает формат: предзаказ, дистрибуция в HoReCa или питч с основателями.',
      funnel: [
        { stage: 'Резерв первой партии', before: 'Старт сбора (0%)', after: '90% (осталось 142 шт.)', delta: '+1 358 броней' },
        { stage: 'Сегментация (Дом / Лес / HoReCa)', before: 'Один общий текст', after: '3 интерактивных пресета', delta: '×2.8 вовлечённость' },
        { stage: 'Венчур и B2B-дистрибуция', before: 'PDF по почте вручную', after: 'Портал Serie A + Onepager', delta: 'Автоворонка' },
      ],
      cplDelta: 'Предзаказ 4 790 ₽ (−40%) + B2B HoReCa',
      dealCycle: 'Выбор цвета и резерв < 45 сек',
      romi: '90% лимитной партии зарезервировано',
    },
    quote: {
      text: 'Сложный инженерный продукт впервые объясняет себя сам без менеджера: посетитель крутит 3D-купол, проверяет карту клещевых угроз по Дальнему Востоку и сразу оформляет бронь или питч.',
      author: 'Bio-Guard V4.0 (Sleeper Agent)',
      role: 'Живой проект в портфолио ПУЛЬС (ООО «iPulse») · RU / EN',
    },
  },
  {
    id: 'slotis-ai-ecosystem',
    tags: ['site-traffic', 'calltracking', 'b2b'],
    directions: ['sites', 'marketing'],
    code: 'PRJCT /03',
    slashTags: ['PWA', 'AI-симулятор', '152-ФЗ'],
    domain: 'vladimirandreevich2209-rgb.github.io/slotis',
    liveUrl: 'https://vladimirandreevich2209-rgb.github.io/slotis/',
    location: 'РФ / СНГ · Skolkovo & 152-ФЗ',
    title: 'Slotis AI — автономный ИИ-администратор и PWA-экосистема для Wellness',
    imagePath: SLOTIS_CASE_IMAGE,
    imageAlt: 'Русскоязычный интерфейс экосистемы Slotis AI — автопилот записи и возврат упущенных слотов',
    primaryResult: '82.8% мест в бете',
    secondaryResult: '90% возврат окон · 152-ФЗ',
    product: {
      summary:
        'Спроектировали двуязычную (RU/EN) продуктовую экосистему для AI-автопилота Slotis: сервис подключается к Google Calendar и Apple iCal мастеров, сам перехватывает отмены в мессенджере и закрывает окна из умного вейтлиста.',
      stack: ['PWA-приложение', 'ИИ-симулятор чата', 'ROI-калькулятор 90%', '152-ФЗ РФ · Pre-seed'],
      metrics: [
        { label: 'Закрытая бета', value: '4 139 / 5 000' },
        { label: 'Возврат потерь', value: 'до 90% отмен' },
        { label: 'Экономия времени', value: '17 ч / мес' },
      ],
      highlights: [
        'Интерактивный 4-шаговый симулятор Slotis AI: наглядный сценарий перехвата отмены от запроса клиента в 15:42 до заполнения окна с депозитом',
        'Живой ROI-калькулятор потерянной выручки: мастер задаёт средний чек, пустые окна и процент no-show — система мгновенно считает годовой возврат',
        'Трёхуровневая реферальная программа (Bronze / Silver / Gold), форма закрытого клуба с хранением данных в РФ по 152-ФЗ и венчурный портал резидента Сколково ($133M+ SAM)',
      ],
    },
    economics: {
      summary:
        'Мастера без автоматизации теряют до 30% выручки из-за неявок и ручных таблиц; интерактивный калькулятор прямо на странице показывает возврат 90% потерянных слотов и конвертирует аудиторию в вирусный лист ожидания.',
      funnel: [
        { stage: 'Заполнение закрытой беты (5 000 мест)', before: 'Стартовый набор', after: '4 139 регистраций (82.8%)', delta: 'Осталось 861 место' },
        { stage: 'Утилизация отменённых окон', before: 'Простой до 30% времени', after: '90% окон закрывает ИИ', delta: '+17 ч/мес мастеру' },
        { stage: 'Виральное приглашение коллег', before: 'Прямой трафик без реферала', after: 'Шкала +7…+180 дней Premium', delta: 'Органический K-фактор' },
      ],
      cplDelta: 'Вирусный вейтлист + реферальная петля',
      dealCycle: 'Расчёт ROI и вход в бету < 1 мин',
      romi: '82.8% квоты беты · Pre-seed / Сколково',
    },
    quote: {
      text: 'Связка живого симулятора диалогов ИИ, калькулятора сгоревшей выручки и локализации данных по 152-ФЗ превратила лендинг в самостоятельный инструмент набора бета-пользователей и общения с фондами.',
      author: 'Экосистема Slotis AI (Beta 2026)',
      role: 'Живой проект в портфолио ПУЛЬС (ООО «iPulse») · PWA · Сколково',
    },
  },
  {
    id: 'nakhodka-barbershop-mmc',
    tags: ['site-traffic'],
    directions: ['sites'],
    code: 'PRJCT /04',
    slashTags: ['UI/UX', 'Стандарт А', 'YClients'],
    domain: 'vladimirandreevich2209-rgb.github.io/barber',
    liveUrl: 'https://vladimirandreevich2209-rgb.github.io/barber/',
    location: 'Находка · ул. Комсомольская, 32Б',
    title: 'MMC Барбершоп by Marina Bazhinova — флагманский сайт и онлайн-запись',
    imagePath: BARBER_CASE_IMAGE,
    imageAlt: 'Зал MMC Барбершоп в Находке — редакционный интерфейс, мастера и запись в YClients',
    primaryResult: '★ 5.0 · 543+ отзыва',
    secondaryResult: 'Стандарт А · YClients',
    product: {
      summary:
        'Спроектировали атмосферный сайт мужского пространства в Находке на быстрой статике: прайс-навигатор по категориям, фильтр 6 барберов по специализациям, лайтбокс работ и прямая запись в YClients без сбора ПДн на домене.',
      stack: ['Статика Zero-CDN', 'Стандарт А 152-ФЗ', 'Фильтр 6 мастеров', 'Интеграция YClients'],
      metrics: [
        { label: 'Стандарт РКН', value: '0 форм ПДн' },
        { label: 'Рейтинг зала', value: '★ 5.0 (543+)' },
        { label: 'Профили мастеров', value: '6 барберов' },
      ],
      highlights: [
        'Фильтрация команды из 6 мастеров по специализации (фейд, борода и бритьё, сложные формы) и модальные карточки профилей',
        'Трёхуровневый прайс-лист (стрижки, королевское бритьё, комплексы) с прямым переходом на свободные окна в YClients',
        'Полный отказ от форм сбора ПДн на сайте: запись уходит в защищённый YClients, Telegram, VK, MAX и навигатор маршрута',
      ],
    },
    economics: {
      summary:
        'Сайт выступает точкой доверия и маршрутизации трафика: гости за 1 клик выбирают нужного барбера, видят реальный чек и переходят сразу к свободному времени в YClients.',
      funnel: [
        { stage: 'Запись в YClients', before: 'Поиск в соцсетях', after: '1 клик с карточки мастера', delta: 'Прямой поток' },
        { stage: 'Сбор ПДн на сайте', before: 'Риск по 152-ФЗ', after: '0 форм (Стандарт А)', delta: '100% комплаенс' },
        { stage: 'Доверие (отзывы)', before: 'Разрозненно', after: '★ 5.0 · 543+ отзыва', delta: 'Высокий чек' },
      ],
      cplDelta: 'Прямой переход в YClients без потерь',
      dealCycle: 'Выбор мастера и слота < 45 сек',
      romi: 'Полный апгрейд упаковки зала',
    },
    quote: {
      text: 'Проект опубликован в живом портфолио с отметкой разработки ПУЛЬС — можно открыть рабочий сайт, протестировать фильтры мастеров и сценарий записи.',
      author: 'MMC Барбершоп by Marina Bazhinova',
      role: 'г. Находка · ул. Комсомольская, 32Б',
    },
  },
];

export const COMPLIANCE_STANDARDS: Record<'A' | 'B', ComplianceStandard> = {
  A: {
    id: 'A',
    label: 'Стандарт А «Чистая визитка»',
    title: 'Нулевой сбор ПДн на сайте',
    lead: 'Для услуг и локального бизнеса, где достаточно прямого звонка или диалога в мессенджере: сканерам Роскомнадзора технически не к чему предъявить претензии.',
    flowTitle: 'Маршрут без хранения ПДн на домене',
    points: [
      '0 форм ввода персональных данных на веб-странице',
      '0 сторонних Cookie, Google Fonts и зарубежных трекеров',
      'Мгновенный перевод в телефон +7 (423), Telegram или MAX',
      '100% локальные .woff2 шрифты и встроенная SVG-графика',
    ],
    flowNodes: [
      { title: '1. Посетитель', detail: 'Изучает кейсы, прайс и скорость 0.28 с без баннеров согласий' },
      { title: '2. Прямое действие', detail: 'Нажимает звонок или открывает диалог в Telegram / MAX' },
      { title: '3. Статус РКН', detail: 'Отсутствует факт сбора и трансграничной передачи ПДн' },
    ],
  },
  B: {
    id: 'B',
    label: 'Стандарт Б «Боевой лендинг 152-ФЗ»',
    title: 'Локальная обработка и CRM в РФ',
    lead: 'Для сайтов с формами расчёта сметы, калькуляторами, аналитикой Яндекс.Метрики и прямой маршрутизацией заявок на ваш российский сервер.',
    flowTitle: 'Защищённый контур отправки на PHP / API РФ',
    points: [
      'Раздельные чекбоксы согласий ПДн и рекламы (сняты по умолчанию)',
      'Honeypot-ловушка ботов и rate-limit без утечки IP в логах',
      'Вся обработка и архив в защищённой директории на сервере РФ',
      'Инициализация Яндекс.Метрики строго после клика «Принять все»',
    ],
    flowNodes: [
      { title: '1. Верифицированная форма', detail: 'Отдельное согласие 152-ФЗ, проверка контакта и защита от спама' },
      { title: '2. Шлюз ./send.php в РФ', detail: 'Санитизация, счётчик ID и сохранение в защищённый контур' },
      { title: '3. Обезличенный пинг', detail: 'Менеджер получает заявку по почте РФ, в Telegram — только ID' },
    ],
  },
};

export const APPROACH_STEPS = [
  {
    code: '01',
    title: 'Юнит-экономика и точка А',
    duration: 'Дни 1–2',
    detail: 'Считаем предельную цену заявки (CPL) и выявляем потери до первого вложенного рубля в рекламу.',
  },
  {
    code: '02',
    title: 'Коллтрекинг +7 (423)',
    duration: 'Дни 2–3',
    detail: 'Подключаем подменные номера Приморья и запись разговоров к каждому каналу привлечения.',
  },
  {
    code: '03',
    title: 'Статика и комплаенс 152-ФЗ',
    duration: 'от 72 часов',
    detail: 'Собираем быстрый сайт с локальными шрифтами, без зарубежных CDN и с выбранным стандартом А или Б.',
  },
  {
    code: '04',
    title: 'Трафик ДВ и аудит звонков',
    duration: 'Еженедельно',
    detail: 'Запускаем Директ, 2ГИС, FarPost и отсекаем нецелевые ключи на основе реальных записей продаж.',
  },
];

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'faq-1',
    question: 'Почему статика быстрее и безопаснее WordPress или Tilda?',
    answer:
      'В статике нет базы данных, админ-панели и десятков сторонних плагинов, через которые взламывают CMS. В отличие от конструкторов вроде Tilda, статика не подгружает зарубежные скрипты, загружается за 0.28 секунды на мобильной сети и полностью размещается на вашем российском хостинге.',
  },
  {
    id: 'faq-2',
    question: 'Как работает коллтрекинг в Приморском крае?',
    answer:
      'Мы выделяем пул городских номеров +7 (423), которые переадресуют звонок в ваш отдел продаж с фиксацией точного объявления Директа, карточки 2ГИС или FarPost. Аудиозапись прикрепляется к карточке лида, а раз в неделю вы получаете сводку по пропущенным и потерянным диалогам.',
  },
  {
    id: 'faq-3',
    question: 'Кто контролирует рекламные кабинеты и бюджеты?',
    answer:
      'Все рекламные кабинеты (Яндекс Директ, 2ГИС, FarPost, Авито) оформляются напрямую на вашу компанию и пополняются с вашего расчётного счёта. Полные доступы и закрывающие документы от площадок остаются у вас без агентских наценок.',
  },
  {
    id: 'faq-4',
    question: 'Работаете ли вы с ООО по безналичному расчёту и ЭДО?',
    answer:
      'Да, работаем с ИП и ООО по официальному договору с выставлением счетов и обменом закрывающими актами через Диадок и СБИС. Все модули, сроки и стандарты 152-ФЗ фиксируются в смете.',
  },
  {
    id: 'faq-5',
    question: 'Как быстро вносятся правки без админки?',
    answer:
      'Обновление цен, акций или кейсов занимает 1–2 часа в рабочем чате либо по договору сопровождения. Весь исходный код передаётся вам — сайт не привязан к закрытой проприетарной платформе.',
  },
];

export interface CapabilityIndexItem {
  code: string;
  title: string;
  outcome: string;
  target: 'sites' | 'marketing' | 'services';
}

export const CAPABILITY_INDEX: CapabilityIndexItem[] = [
  {
    code: '(001)',
    title: 'Статика без CMS и нулевой CDN',
    outcome: '0.28 сек загрузка · PageSpeed 99',
    target: 'sites',
  },
  {
    code: '(002)',
    title: 'Комплаенс 152-ФЗ и 38-ФЗ (Стандарты А / Б)',
    outcome: 'Локальные шрифты + шлюз в РФ',
    target: 'sites',
  },
  {
    code: '(003)',
    title: 'GEO / AEO-архитектура под ИИ-поиск',
    outcome: 'Ответы в Яндекс и нейросетях',
    target: 'services',
  },
  {
    code: '(004)',
    title: 'Яндекс Директ, 2ГИС ТОП-3 и FarPost',
    outcome: '−34% CPL по Приморью и ДВ',
    target: 'marketing',
  },
  {
    code: '(005)',
    title: 'Коллтрекинг +7 (423) и аудит звонков',
    outcome: 'Потери обращений 40% → <6%',
    target: 'marketing',
  },
  {
    code: '(006)',
    title: 'CRM, Telegram-боты и расчёт по ЭДО',
    outcome: 'Договор с ООО · Диадок / СБИС',
    target: 'services',
  },
];
