import assert from 'node:assert/strict';
import test from 'node:test';
import { estimateRevenueLeak, formatRubAmount } from './revenueLeakMath';

test('estimates monthly and annual leak accurately with default business parameters', () => {
  const res = estimateRevenueLeak({
    monthlyLeads: 50,
    avgDealCheck: 40_000,
    missedCallRatePct: 26,
    mobileLoadSec: 3.35,
  });

  // extraMissed = 20% * 50 = 10 leads * 0.25 * 40k = 100k
  assert.equal(res.missedCallLossRub, 100_000);
  // speedDrop = 3.0 * 0.042 = 0.126 -> 6.3 leads * 0.25 * 40k = 63k
  assert.equal(res.slowSpeedLossRub, 63_000);
  assert.equal(res.totalMonthlyLeakRub, 163_000);
  assert.equal(res.annualLeakRub, 163_000 * 12);
  assert.equal(res.recoverableLeadsPerMonth, 16);
  assert.equal(res.paybackLabel, '< 1 месяца');
  assert.ok(res.summaryText.includes('163'));
});

test('returns zero losses when performance already meets benchmark thresholds', () => {
  const res = estimateRevenueLeak({
    monthlyLeads: 40,
    avgDealCheck: 30_000,
    missedCallRatePct: 5,
    mobileLoadSec: 0.28,
  });

  assert.equal(res.missedCallLossRub, 0);
  assert.equal(res.slowSpeedLossRub, 0);
  assert.equal(res.totalMonthlyLeakRub, 0);
  assert.equal(res.annualLeakRub, 0);
  assert.equal(res.recoverableLeadsPerMonth, 0);
  assert.equal(res.paybackLabel, 'индивидуально');
});

test('clamps extreme out-of-range inputs safely', () => {
  const res = estimateRevenueLeak({
    monthlyLeads: -10,
    avgDealCheck: 0,
    missedCallRatePct: 140,
    mobileLoadSec: 99,
  });

  assert.ok(Number.isFinite(res.totalMonthlyLeakRub) && res.totalMonthlyLeakRub > 0);
  assert.ok(formatRubAmount(res.totalMonthlyLeakRub).endsWith('₽'));
});
