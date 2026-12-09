import { PreferredContactChannel, sanitizePlainText } from './leadValidation';

export type DiagnosticGoalBranch = 'rework' | 'new_site' | 'marketing';

export interface DiagnosticGoalOption {
  id: DiagnosticGoalBranch;
  label: string;
  shortLabel: string;
  targetOutcome: string;
  recommendedSphereShare: number;
}

export const DIAGNOSTIC_GOAL_OPTIONS: DiagnosticGoalOption[] = [
  {
    id: 'rework',
    label: 'Доработать сайт и 152-ФЗ',
    shortLabel: 'Доработка + 152-ФЗ',
    targetOutcome:
      'Найдём узкие места, закроем риски 152-ФЗ за 3–5 дней и покажем, что проще докрутить, а что переделать.',
    recommendedSphereShare: 0.25,
  },
  {
    id: 'new_site',
    label: 'Новый сайт под ключ',
    shortLabel: 'Новый сайт',
    targetOutcome:
      'Соберём быстрый статический сайт по 152-ФЗ (0.28 с) против 2–3 конкурентов в городе — от 45 000 ₽.',
    recommendedSphereShare: 0.35,
  },
  {
    id: 'marketing',
    label: 'Заявки и маркетинг',
    shortLabel: 'Маркетинг + Карты',
    targetOutcome:
      'Разберём рекламу и карточки 2ГИС конкурентов и предложим план снижения цены лида в вашей нише.',
    recommendedSphereShare: 0.85,
  },
];

export function getDiagnosticGoalOption(
  branch: DiagnosticGoalBranch
): DiagnosticGoalOption {
  return (
    DIAGNOSTIC_GOAL_OPTIONS.find((item) => item.id === branch) ??
    DIAGNOSTIC_GOAL_OPTIONS[0]
  );
}

export interface DiagnosticBriefInput {
  name: string;
  contact: string;
  siteOr2gis?: string;
  competitors?: string;
  goalBranch: DiagnosticGoalBranch;
  preferredChannelLabel: string;
  preferredChannelId: PreferredContactChannel;
  selectedPackage?: string | null;
  calculatorSummary?: string | null;
  message?: string;
}

export function buildDiagnosticBriefData(input: DiagnosticBriefInput): {
  sanitizedCompetitors: string;
  goalLabel: string;
  contextLines: string[];
  formattedBrief: string;
  tasks: string[];
} {
  const goal = getDiagnosticGoalOption(input.goalBranch);
  const cleanSite = sanitizePlainText(input.siteOr2gis ?? '', 240);
  const cleanCompetitors = sanitizePlainText(input.competitors ?? '', 280);
  const cleanMessage = sanitizePlainText(input.message ?? '', 1200);
  const cleanName = sanitizePlainText(input.name, 120);
  const cleanContact = sanitizePlainText(input.contact, 120);

  const contextLines = [
    `Цель аудита: ${goal.label}`,
    input.selectedPackage ? `Формат / пакет: ${input.selectedPackage}` : '',
    cleanSite ? `Сайт / 2ГИС: ${cleanSite}` : '',
    cleanCompetitors ? `Конкуренты для сравнения: ${cleanCompetitors}` : '',
    `Канал для карты роста: ${input.preferredChannelLabel}`,
    cleanMessage,
  ].filter(Boolean);

  const formattedBrief = [
    'Заявка на экспресс-карту роста: аудит сайта, конкурентов и 152-ФЗ (ПУЛЬС)',
    `Имя: ${cleanName}`,
    `Приоритет: ${goal.label}`,
    cleanSite ? `Сайт / 2ГИС: ${cleanSite}` : '',
    cleanCompetitors ? `Конкуренты (1–2 ссылки): ${cleanCompetitors}` : '',
    `Способ связи: ${input.preferredChannelLabel} (${cleanContact})`,
    input.selectedPackage ? `Формат: ${input.selectedPackage}` : '',
    input.calculatorSummary ? `Смета модулей: ${input.calculatorSummary}` : '',
    cleanMessage ? `Комментарий: ${cleanMessage}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const tasks = [
    `Карта роста: ${goal.shortLabel} (${input.preferredChannelLabel})`,
    ...(input.selectedPackage ? [input.selectedPackage] : []),
  ];

  return {
    sanitizedCompetitors: cleanCompetitors,
    goalLabel: goal.label,
    contextLines,
    formattedBrief,
    tasks,
  };
}
