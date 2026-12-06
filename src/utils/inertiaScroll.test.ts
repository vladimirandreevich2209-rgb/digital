import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeWheelDelta,
  shouldEnableInertiaScroll,
  shouldInterceptInertiaWheel,
  stepInertiaDamp,
  stepInertiaLerp,
} from './inertiaScroll';

test('disables inertia scroll when prefers-reduced-motion or coarse touch pointer', () => {
  assert.equal(shouldEnableInertiaScroll(true, false), false);
  assert.equal(shouldEnableInertiaScroll(false, true), false);
  assert.equal(shouldEnableInertiaScroll(true, true), false);
  assert.equal(shouldEnableInertiaScroll(false, false), true);
});

test('yields wheel interception when Lenis external smooth scroll is active', () => {
  assert.equal(shouldInterceptInertiaWheel(false, false, false, false, false), true);
  assert.equal(shouldInterceptInertiaWheel(false, false, false, false, true), false);
  assert.equal(shouldInterceptInertiaWheel(false, false, true, false, false), false);
});

test('interpolates smoothly toward targetY and marks settled within epsilon', () => {
  const step1 = stepInertiaLerp(0, 100, 0.2, 0.5);
  assert.equal(step1.nextY, 20);
  assert.equal(step1.settled, false);

  const stepFinal = stepInertiaLerp(99.7, 100, 0.2, 0.5);
  assert.equal(stepFinal.nextY, 100);
  assert.equal(stepFinal.settled, true);
});

test('stepInertiaDamp stays frame-rate independent and settles cleanly', () => {
  // One 32ms step should equal approximately two 16ms steps
  const single32 = stepInertiaDamp(0, 100, 0.032, 9.5, 0.35);
  const first16 = stepInertiaDamp(0, 100, 0.016, 9.5, 0.35);
  const second16 = stepInertiaDamp(first16.nextY, 100, 0.016, 9.5, 0.35);
  assert.ok(Math.abs(single32.nextY - second16.nextY) < 0.01);

  const done = stepInertiaDamp(99.8, 100, 0.016, 9.5, 0.35);
  assert.equal(done.settled, true);
  assert.equal(done.nextY, 100);
});

test('normalizeWheelDelta converts line and page wheel modes into pixels', () => {
  assert.equal(normalizeWheelDelta(120, 0, 900), 120);
  assert.equal(normalizeWheelDelta(3, 1, 900), 96);
  assert.equal(normalizeWheelDelta(1, 2, 1000), 850);
});
