import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildEkgWaveformPoints,
  evaluateEkgSignal,
  evaluateSitePulseState,
  formatCaseSlashTags,
  getNextDirectionTransition,
  getStaggeredCaseLayout,
} from './pulseRhythm';

test('evaluateEkgSignal peaks at center R-spike and settles near zero away from packet', () => {
  const peak = evaluateEkgSignal(0);
  const flat = evaluateEkgSignal(0.35);
  assert.ok(peak > 0.95);
  assert.ok(Math.abs(flat) < 0.001);
});

test('evaluateSitePulseState interpolates Steel-Sky vs Emerald cleanly and peaks on heartbeat systole', () => {
  const sitesIdle = evaluateSitePulseState(0.9, 0.5, 'sites');
  const mktSystole = evaluateSitePulseState(0.18, 0.5, 'marketing');

  assert.ok(sitesIdle.ambientHueMix < 0.25);
  assert.ok(mktSystole.ambientHueMix > 0.85);
  assert.ok(mktSystole.beat > 0.7);
  assert.ok(mktSystole.lineGlowAlpha > sitesIdle.lineGlowAlpha);
  assert.match(mktSystole.accentRgb, /^\d+, \d+, \d+$/);
});

test('buildEkgWaveformPoints outputs valid polyline coordinates with peak deflection near phase center', () => {
  const ptsStr = buildEkgWaveformPoints(0.5, 320, 40, 40);
  const pairs = ptsStr.split(' ').map((pair) => pair.split(',').map(Number));

  assert.equal(pairs.length, 41);
  assert.equal(pairs[0][0], 0);
  assert.equal(pairs[pairs.length - 1][0], 320);

  // Peak R-spike near index 20 (x=160) should have lower Y (higher upward deflection) than baseline
  const minY = Math.min(...pairs.map((p) => p[1]));
  const baselineY = pairs[0][1];
  assert.ok(minY < baselineY - 8);
});

test('getStaggeredCaseLayout creates alternating wide and vertical staggered editorial proportions', () => {
  const first = getStaggeredCaseLayout(4, 0);
  const second = getStaggeredCaseLayout(4, 1);
  const third = getStaggeredCaseLayout(4, 2);
  const fourth = getStaggeredCaseLayout(4, 3);

  assert.equal(first.colSpanClass, 'lg:col-span-7');
  assert.equal(second.colSpanClass, 'lg:col-span-5');
  assert.ok(second.offsetClass.includes('mt-16'));
  assert.equal(third.colSpanClass, 'lg:col-span-5');
  assert.equal(fourth.colSpanClass, 'lg:col-span-7');
});

test('formatCaseSlashTags joins tags cleanly with slash separators and omits empty values', () => {
  assert.equal(
    formatCaseSlashTags(['UI/UX', ' Frontend ', '', '152-ФЗ']),
    'UI/UX / Frontend / 152-ФЗ'
  );
});

test('getNextDirectionTransition flips cleanly between sites and marketing hubs', () => {
  const fromSites = getNextDirectionTransition('sites');
  const fromMarketing = getNextDirectionTransition('marketing');

  assert.equal(fromSites.targetView, 'marketing');
  assert.equal(fromMarketing.targetView, 'sites');
  assert.ok(fromSites.title.length > 0 && fromMarketing.title.length > 0);
});
