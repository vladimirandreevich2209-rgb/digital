import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendTariffConfig } from './tariffConfigurator';

test('recommends Быстрая упаковка for simple start without EDO or paid traffic', () => {
  const res = recommendTariffConfig({
    situation: 'no_site',
    channels: ['site'],
    legalMode: 'ip_simple',
  });
  assert.equal(res.tariffId, 'pack');
  assert.equal(res.budgetLabel, 'от 19\u00a0000 ₽ (разово)');
  assert.equal(res.timelineLabel, 'от 72ч до запуска');
  assert.deepEqual(res.formTasks, ['Сайт под 152-ФЗ']);
});

test('adds maps and bot surcharges inside Быстрая упаковка', () => {
  const res = recommendTariffConfig({
    situation: 'has_site_risk',
    channels: ['maps', 'bot'],
    legalMode: 'ip_simple',
  });
  assert.equal(res.tariffId, 'pack');
  assert.equal(res.budgetLabel, 'от 34\u00a0000 ₽ (разово)');
  assert.ok(res.formTasks.includes('Заявки из Директ / 2ГИС / FarPost'));
  assert.ok(res.formTasks.includes('Telegram-бот'));
});

test('recommends Комплексный маркетинг when Директ or losing_calls is selected', () => {
  const res = recommendTariffConfig({
    situation: 'losing_calls',
    channels: ['site', 'direct', 'calltracking'],
    legalMode: 'ip_simple',
  });
  assert.equal(res.tariffId, 'complex');
  assert.equal(res.budgetLabel, 'от 55\u00a0000 ₽/мес');
  assert.equal(res.timelineLabel, 'от 72ч сайт + 5–7 дней запуск трафика');
  assert.ok(res.formTasks.includes('Коллтрекинг и аудит звонков'));
  assert.ok(res.formTasks.includes('Заявки из Директ / 2ГИС / FarPost'));
});

test('recommends Индивидуальный B2B-контур when ООО/ЭДО is enabled', () => {
  const res = recommendTariffConfig({
    situation: 'has_site_risk',
    channels: ['site', 'direct', 'maps', 'calltracking', 'bot'],
    legalMode: 'ooo_edo',
  });
  assert.equal(res.tariffId, 'b2b');
  assert.equal(res.budgetLabel, 'от 115\u00a0000 ₽/мес');
  assert.ok(res.formTasks.includes('Комплекс для ООО'));
  assert.match(res.briefText, /Индивидуальный B2B-контур/);
});

test('handles empty channels gracefully with fallback to site', () => {
  const res = recommendTariffConfig({
    situation: 'no_site',
    channels: [],
    legalMode: 'ip_simple',
  });
  assert.equal(res.tariffId, 'pack');
  assert.ok(res.briefText.includes('Сайт 152-ФЗ'));
});
