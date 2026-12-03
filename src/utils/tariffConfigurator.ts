export type SituationId = 'no_site' | 'has_site_risk' | 'losing_calls';
export type ChannelId = 'site' | 'direct' | 'maps' | 'farpost' | 'calltracking' | 'bot';
export type LegalEntityMode = 'ip_simple' | 'ooo_edo';
export type TariffId = 'pack' | 'complex' | 'b2b';

export interface ConfiguratorInput {
  situation: SituationId;
  channels: ChannelId[];
  legalMode: LegalEntityMode;
}

export interface ConfiguratorRecommendation {
  tariffId: TariffId;
  tariffTitle: string;
  budgetLabel: string;
  timelineLabel: string;
  standardLabel: string;
  reason: string;
  formTasks: string[];
  briefText: string;
}

const SITUATION_LABELS: Record<SituationId, string> = {
  no_site: 'Нужен быстрый запуск с нуля',
  has_site_risk: 'Есть сайт, нужен трафик и 152-ФЗ',
  losing_calls: 'Заявки идут, теряются звонки в отделе продаж',
};

const CHANNEL_LABELS: Record<ChannelId, string> = {
  site: 'Сайт 152-ФЗ',
  direct: 'Яндекс Директ',
  maps: '2ГИС / Яндекс Карты',
  farpost: 'FarPost / Авито',
  calltracking: 'Коллтрекинг',
  bot: 'Telegram-бот',
};

export function recommendTariffConfig(input: ConfiguratorInput): ConfiguratorRecommendation {
  const uniqueChannels = Array.from(new Set(input.channels));
  const channels = uniqueChannels.length > 0 ? uniqueChannels : (['site'] as ChannelId[]);

  const hasDirect = channels.includes('direct');
  const hasFarpost = channels.includes('farpost');
  const hasMaps = channels.includes('maps');
  const hasCalltracking = channels.includes('calltracking');
  const hasBot = channels.includes('bot');
  const hasSite = channels.includes('site');

  let tariffId: TariffId;
  let tariffTitle: string;
  let budgetAmount: number;
  let isMonthly = false;
  let timelineLabel: string;
  let standardLabel: string;
  let reason: string;

  if (input.legalMode === 'ooo_edo') {
    tariffId = 'b2b';
    tariffTitle = 'Индивидуальный B2B-контур';
    isMonthly = true;
    budgetAmount = 100000 + (channels.length >= 4 && hasBot ? 15000 : 0);
    timelineLabel = 'от 5 рабочих дней (договор, ЭДО)';
    standardLabel = 'Стандарт Б (152-ФЗ + ЭДО)';
    reason =
      'Выбран контур для ООО с договором, ЭДО, закрывающими актами и сквозной аналитикой до сделки.';
  } else if (
    input.situation === 'losing_calls' ||
    hasDirect ||
    hasCalltracking ||
    hasFarpost ||
    channels.length >= 3
  ) {
    tariffId = 'complex';
    tariffTitle = 'Комплексный маркетинг';
    isMonthly = true;
    let extra = 0;
    if (hasBot) extra += 10000;
    if (hasDirect && hasMaps && hasFarpost && hasCalltracking) extra += 10000;
    budgetAmount = 55000 + extra;
    timelineLabel = 'от 72ч сайт + 5–7 дней запуск трафика';
    standardLabel = hasSite || hasDirect ? 'Стандарт Б «Боевой лендинг 152-ФЗ»' : 'Стандарт А / Б';
    reason =
      input.situation === 'losing_calls' || hasCalltracking
        ? 'Связка сайта, рекламы и подменного коллтрекинга закроет потерю входящих звонков.'
        : 'Оптимально для системного потока заявок из Директа, 2ГИС и FarPost с контролем CPL.';
  } else {
    tariffId = 'pack';
    tariffTitle = 'Быстрая упаковка';
    isMonthly = false;
    budgetAmount = 19000 + (hasMaps ? 6000 : 0) + (hasBot ? 9000 : 0);
    timelineLabel = 'от 72ч до запуска';
    standardLabel = hasBot || hasSite ? 'Стандарт А или Б (152-ФЗ)' : 'Стандарт А «Чистая визитка»';
    reason =
      'Быстрый разовый старт без абонентской платы: статический сайт, карты и приём обращений.';
  }

  const formattedBudget = new Intl.NumberFormat('ru-RU').format(budgetAmount);
  const budgetLabel = isMonthly
    ? `от ${formattedBudget} ₽/мес`
    : `от ${formattedBudget} ₽ (разово)`;

  const formTasks: string[] = [];
  if (hasSite || input.situation === 'no_site' || input.situation === 'has_site_risk') {
    formTasks.push('Сайт под 152-ФЗ');
  }
  if (hasDirect || hasMaps || hasFarpost) {
    formTasks.push('Заявки из Директ / 2ГИС / FarPost');
  }
  if (hasCalltracking || input.situation === 'losing_calls') {
    formTasks.push('Коллтрекинг и аудит звонков');
  }
  if (hasBot) {
    formTasks.push('Telegram-бот');
  }
  if (input.legalMode === 'ooo_edo') {
    formTasks.push('Комплекс для ООО');
  }

  const channelNames = channels.map((c) => CHANNEL_LABELS[c]).join(', ');
  const legalLabel =
    input.legalMode === 'ooo_edo' ? 'Да (ООО, ЭДО, закрывающие акты)' : 'Нет (ИП / без ЭДО)';

  const briefText = [
    `Конфигуратор: тариф «${tariffTitle}» (${budgetLabel}).`,
    `Ситуация: ${SITUATION_LABELS[input.situation]}.`,
    `Приоритетные каналы: ${channelNames}.`,
    `Контур ООО/ЭДО: ${legalLabel}.`,
  ].join(' ');

  return {
    tariffId,
    tariffTitle,
    budgetLabel,
    timelineLabel,
    standardLabel,
    reason,
    formTasks,
    briefText,
  };
}
