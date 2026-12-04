import caseAutoserviceImg from '../assets/images/case_autoservice_bay_1796104297043.jpg';
import caseClinicImg from '../assets/images/case_clinic_interior_1796104298790.jpg';
import caseMmcBarberImg from '../assets/images/case_mmc_barber_interior.webp';
import caseMachineryImg from '../assets/images/case_port_machinery_1796104299651.jpg';
import { CaseFilterTag } from '../utils/caseFilter';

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

export const PDF_PRESENTATION_URL =
  './assets/aistudio/____________digital-____________________________f1898fd5.pdf';

export const PDF_PRESENTATION_FILENAME =
  'Презентация_ОРИЕНТИР_digital-агентство_Приморский_край.pdf';

export const ORIENTIR_CONTACTS = {
  brand: 'ОРИЕНТИР',
  region: 'Находка · Владивосток · Приморский край',
  phoneDisplay: '+7 (423) 200-48-15',
  phoneHref: 'tel:+74232004815',
  email: 'hello@orientir-dv.ru',
  emailHref: 'mailto:hello@orientir-dv.ru',
  telegramHref: 'https://t.me/orientir_dv',
  vkHref: 'https://vk.com/orientir_dv',
  maxHref: 'https://max.ru/orientir_dv',
  legalMeta: 'Договор с ИП и ООО · ЭДО (Диадок / СБИС) · Полные реквизиты фиксируются в смете и договоре',
};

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
    code: 'CASE 01 / АВТОСЕРВИС',
    domain: 'auto-service-nakhodka.ru',
    location: 'Находка · NDA',
    title: 'Кузовной ремонт и техническое обслуживание иномарок',
    imagePath: caseAutoserviceImg,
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
    id: 'vladivostok-clinic',
    tags: ['site-traffic', 'calltracking'],
    directions: ['sites', 'marketing'],
    code: 'CASE 02 / МЕДИЦИНА',
    domain: 'clinic-vl.ru',
    location: 'Владивосток · NDA',
    title: 'Сеть клиник эстетической медицины и аппаратной косметологии',
    imagePath: caseClinicImg,
    imageAlt: 'Интерьер современной клиники эстетической медицины во Владивостоке',
    primaryResult: '+84% визитов в месяц',
    secondaryResult: '2ГИС ТОП-3 · 4 недели',
    product: {
      summary:
        'Перевели два филиала на Стандарт А («Чистая визитка» без сбора ПДн на сайте) с прямым маршрутом в Telegram-диспетчера и обновлёнными карточками в 2ГИС.',
      stack: ['Стандарт А 152-ФЗ', 'Telegram-диспетчер', '2ГИС / Яндекс Карты', 'Аудит скриптов'],
      metrics: [
        { label: 'Стандарт РКН', value: '0 форм ПДн' },
        { label: 'Рейтинг 2ГИС', value: '★ 4.9 / ТОП-3' },
        { label: 'Срок запуска', value: '96 часов' },
      ],
      highlights: [
        'Техническая невосприимчивость к проверкам РКН: ноль сторонних трекеров, Cookie и Google-шрифтов',
        'Кнопочный Telegram-бот фильтрует запросы на процедуры и распределяет по сменам врачей',
        'Единый визуальный стандарт для двух филиалов во Владивостоке с быстрым прайс-навигацией',
      ],
    },
    economics: {
      summary:
        'Ушли от зависимости от одного рекламного канала за счёт геосервисов и подняли доходимость первичных записей с 58% до 82%.',
      funnel: [
        { stage: 'Первичных визитов / мес', before: '64', after: '118', delta: '+84%' },
        { stage: 'Доходимость до приёма', before: '58%', after: '82%', delta: '+24 п.п.' },
        { stage: 'Позиция в 2ГИС', before: 'ТОП-12', after: 'ТОП-3', delta: '4 недели' },
      ],
      cplDelta: '2 150 ₽ → 1 390 ₽',
      dealCycle: 'День в день через Telegram',
      romi: '5.1× (повторные визиты ×1.7)',
    },
    quote: {
      text: 'Администраторы перестали терять заявки в очередях мессенджеров, а приток с 2ГИС сейчас даёт почти половину всех первичных записей без доплаты за клики.',
      author: 'Управляющий партнёр (NDA)',
      role: 'г. Владивосток · 2 филиала',
    },
  },
  {
    id: 'dv-machinery-b2b',
    tags: ['site-traffic', 'b2b'],
    directions: ['sites', 'marketing'],
    code: 'CASE 03 / B2B СПЕЦТЕХНИКА',
    domain: 'spectech-dv.ru',
    location: 'Приморский край · ООО и ЭДО',
    title: 'Поставка и аренда портовой и строительной спецтехники по ДВ',
    imagePath: caseMachineryImg,
    imageAlt: 'Портовая и строительная спецтехника на терминале Дальнего Востока',
    primaryResult: 'ROMI 5.2× за квартал',
    secondaryResult: '×2.6 контрактов ООО',
    product: {
      summary:
        'Собрали быстрый B2B-каталог с параметрическим подбором тоннажа/вылета стрелы, выгрузкой спецификаций для отделов снабжения и связкой с FarPost.',
      stack: ['B2B Каталог', 'Статика + PHP-шлюз', 'Яндекс Директ ДВ', 'Диадок / СБИС ЭДО'],
      metrics: [
        { label: 'Отклик каталога', value: '0.26 с' },
        { label: 'Цикл КП', value: '−32%' },
        { label: 'Оформление', value: 'ООО + ЭДО' },
      ],
      highlights: [
        'Карточка каждой единицы техники содержит готовые реквизиты, условия лизинга и график смены',
        'Безопасная передача заявок с корпоративных сетей за счёт полного отказа от зарубежных CDN',
        'Автоматическая группировка запросов из Директа и витрины FarPost по типам техники',
      ],
    },
    economics: {
      summary:
        'Сократили цикл согласования с юристами и снабженцами заказчиков на 32% за счёт прозрачных КП и закрытого комплаенса 152-ФЗ.',
      funnel: [
        { stage: 'Закрытых контрактов / кв', before: '11', after: '29', delta: '×2.6' },
        { stage: 'Цикл согласования КП', before: '14 дней', after: '9.5 дней', delta: '−32%' },
        { stage: 'Окупаемость (ROMI)', before: '1.9×', after: '5.2×', delta: '6 недель' },
      ],
      cplDelta: '3 400 ₽ → 2 180 ₽ (B2B)',
      dealCycle: '9.5 дней с выходом в ЭДО',
      romi: '5.2× за первый квартал',
    },
    quote: {
      text: 'Для наших корпоративных заказчиков скорость сайта и отсутствие претензий службы безопасности к зарубежным скриптам стали реальным конкурентным преимуществом.',
      author: 'Коммерческий директор (NDA)',
      role: 'Приморский край · Поставки по ДФО',
    },
  },
  {
    id: 'nakhodka-barbershop-mmc',
    tags: ['site-traffic'],
    directions: ['sites'],
    code: 'CASE 04 / БАРБЕРШОП MMC',
    domain: 'vladimirandreevich2209-rgb.github.io/barber',
    liveUrl: 'https://vladimirandreevich2209-rgb.github.io/barber/',
    location: 'Находка · ул. Комсомольская, 32Б',
    title: 'MMC Барбершоп by Marina Bazhinova — флагманский сайт и онлайн-запись',
    imagePath: caseMmcBarberImg,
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
      text: 'Проект опубликован в живом портфолио с отметкой разработки ОРИЕНТИР — можно открыть рабочий сайт, протестировать фильтры мастеров и сценарий записи.',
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
