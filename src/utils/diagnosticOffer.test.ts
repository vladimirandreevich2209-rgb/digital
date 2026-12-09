import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDiagnosticBriefData,
  DIAGNOSTIC_GOAL_OPTIONS,
  getDiagnosticGoalOption,
} from './diagnosticOffer';

test('provides 3 conversion-oriented diagnostic goal branches mapped to development, rework, and marketing', () => {
  assert.equal(DIAGNOSTIC_GOAL_OPTIONS.length, 3);
  assert.deepEqual(
    DIAGNOSTIC_GOAL_OPTIONS.map((o) => o.id),
    ['rework', 'new_site', 'marketing']
  );

  const marketing = getDiagnosticGoalOption('marketing');
  assert.ok(marketing.recommendedSphereShare > 0.7);
  const rework = getDiagnosticGoalOption('rework');
  assert.ok(rework.recommendedSphereShare < 0.4);
});

test('formats diagnostic brief with goal branch and sanitized competitor links while omitting empty optional fields', () => {
  const result = buildDiagnosticBriefData({
    name: 'Алексей',
    contact: '@alex_dv',
    siteOr2gis: 'https://clinic-dv.ru',
    competitors: '  https://comp1.ru, <script>https://comp2.ru</script> ',
    goalBranch: 'marketing',
    preferredChannelLabel: 'Telegram',
    preferredChannelId: 'telegram',
    selectedPackage: 'Сайт + Поток заявок',
    message: 'Нужны заявки из 2ГИС и Директа',
  });

  assert.equal(result.sanitizedCompetitors, 'https://comp1.ru, scripthttps://comp2.ru/script');
  assert.ok(result.formattedBrief.includes('Приоритет: Заявки и маркетинг'));
  assert.ok(result.formattedBrief.includes('Конкуренты (1–2 ссылки):'));
  assert.ok(result.formattedBrief.includes('Формат: Сайт + Поток заявок'));
  assert.ok(result.tasks[0].includes('Маркетинг + Карты'));
});
