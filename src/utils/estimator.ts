export interface ScopeModule {
  id: string;
  code: string;
  title: string;
  description: string;
  costRub: number;
  weeks: number;
  deliverable: string;
}

export type UrgencyMode = 'standard' | 'accelerated';

export interface EstimateSummary {
  totalRub: number;
  minRub: number;
  maxRub: number;
  weeks: number;
  selectedModules: ScopeModule[];
  deliverables: string[];
}

export const SCOPE_MODULES: ScopeModule[] = [
  {
    id: 'strategy',
    code: '01',
    title: 'Стратегия и CJM длинных сделок',
    description: 'Интервью с ЛПР, карта барьеров, позиционирование и расчёт юнит-экономики воронки.',
    costRub: 480000,
    weeks: 3,
    deliverable: 'Стратегический blueprint и матрица офферов',
  },
  {
    id: 'design-system',
    code: '02',
    title: 'Модульная дизайн-система и сайт',
    description: 'Линейная сетка, компонентная библиотека, Zero-CDN сборка и адаптивные прототипы.',
    costRub: 920000,
    weeks: 6,
    deliverable: 'Production-сборка на локальных ресурсах и UI-кит',
  },
  {
    id: 'security-backend',
    code: '03',
    title: 'Шлюз заявок, 152-ФЗ и CRM',
    description: 'Защищённый серверный обработчик, honeypot-фильтрация, интеграция с Битрикс24 / AmoCRM.',
    costRub: 340000,
    weeks: 2,
    deliverable: 'Серверный API-шлюз и аудит соответствия 152-ФЗ',
  },
  {
    id: 'configurator',
    code: '04',
    title: 'Интерактивный калькулятор или ЛК',
    description: 'Расчёт спецификаций, ROI-модель для отдела продаж и передача параметров в CRM.',
    costRub: 560000,
    weeks: 4,
    deliverable: 'Интерактивный модуль расчёта и сценарии аналитики',
  },
];

export function calculateProjectEstimate(
  selectedIds: string[],
  urgency: UrgencyMode
): EstimateSummary {
  const selectedModules = SCOPE_MODULES.filter((mod) => selectedIds.includes(mod.id));

  if (selectedModules.length === 0) {
    return {
      totalRub: 0,
      minRub: 0,
      maxRub: 0,
      weeks: 0,
      selectedModules: [],
      deliverables: [],
    };
  }

  const rawCost = selectedModules.reduce((acc, mod) => acc + mod.costRub, 0);
  const rawWeeks = selectedModules.reduce((acc, mod) => acc + mod.weeks, 0);

  // Parallel execution discount on timeline when 2+ modules are combined
  const parallelizedWeeks =
    selectedModules.length >= 2 ? Math.max(4, Math.ceil(rawWeeks * 0.78)) : rawWeeks;

  const urgencyCostMultiplier = urgency === 'accelerated' ? 1.25 : 1;
  const urgencyWeeksMultiplier = urgency === 'accelerated' ? 0.7 : 1;

  const totalRub = Math.round((rawCost * urgencyCostMultiplier) / 10000) * 10000;
  const minRub = Math.round((totalRub * 0.9) / 10000) * 10000;
  const maxRub = Math.round((totalRub * 1.15) / 10000) * 10000;
  const weeks = Math.max(2, Math.round(parallelizedWeeks * urgencyWeeksMultiplier));

  return {
    totalRub,
    minRub,
    maxRub,
    weeks,
    selectedModules,
    deliverables: selectedModules.map((mod) => mod.deliverable),
  };
}

export function formatRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
}

export function buildBriefFromEstimate(
  selectedIds: string[],
  urgency: UrgencyMode
): string {
  const summary = calculateProjectEstimate(selectedIds, urgency);
  if (summary.selectedModules.length === 0) {
    return '';
  }

  const moduleList = summary.selectedModules.map((m) => `• ${m.title}`).join('\n');
  const urgencyLabel =
    urgency === 'accelerated' ? 'Ускоренный запуск (параллельные спринты)' : 'Стандартный темп';

  return [
    'Предварительная конфигурация из калькулятора:',
    moduleList,
    `Режим запуска: ${urgencyLabel}`,
    `Ориентир бюджета: ${formatRub(summary.minRub)} — ${formatRub(summary.maxRub)} (${summary.weeks} нед.)`,
  ].join('\n');
}
