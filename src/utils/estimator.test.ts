import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBriefFromEstimate,
  calculateProjectEstimate,
  formatRub,
} from './estimator';

test('returns zero estimate when no modules are selected', () => {
  const result = calculateProjectEstimate([], 'standard');
  assert.equal(result.totalRub, 0);
  assert.equal(result.weeks, 0);
  assert.equal(result.selectedModules.length, 0);
});

test('calculates single module standard estimate accurately', () => {
  const result = calculateProjectEstimate(['strategy'], 'standard');
  assert.equal(result.totalRub, 480000);
  assert.equal(result.weeks, 3);
  assert.equal(result.selectedModules.length, 1);
});

test('applies 25% surcharge and compresses timeline in accelerated mode', () => {
  const standard = calculateProjectEstimate(['strategy', 'design-system'], 'standard');
  const accelerated = calculateProjectEstimate(['strategy', 'design-system'], 'accelerated');

  assert.equal(standard.totalRub, 1400000);
  assert.equal(accelerated.totalRub, 1750000);
  assert.ok(accelerated.weeks < standard.weeks);
});

test('formats rubles with Russian grouping and currency sign', () => {
  const formatted = formatRub(1400000);
  assert.ok(formatted.includes('1'));
  assert.ok(formatted.includes('400'));
  assert.ok(formatted.endsWith('₽'));
});

test('builds readable brief summary for form transfer', () => {
  const brief = buildBriefFromEstimate(['strategy', 'security-backend'], 'standard');
  assert.ok(brief.includes('Стратегия и CJM длинных сделок'));
  assert.ok(brief.includes('Шлюз заявок, 152-ФЗ и CRM'));
  assert.ok(brief.includes('Стандартный темп'));
});
