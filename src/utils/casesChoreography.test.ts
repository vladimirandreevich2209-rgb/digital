import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCaseScrollMotionProfile } from './casesChoreography';

test('disables Lenis and parallax cleanly when prefers-reduced-motion is true', () => {
  const reduced = computeCaseScrollMotionProfile(true, true, false);
  assert.equal(reduced.enableLenis, false);
  assert.equal(reduced.enableParallax, false);
  assert.equal(reduced.cardRevealDistancePx, 0);
  assert.equal(reduced.rightColParallaxPx, 0);
});

test('enables Lenis smooth wheel + desktop asymmetric column parallax on desktop non-touch', () => {
  const desktop = computeCaseScrollMotionProfile(false, true, false);
  assert.equal(desktop.enableLenis, true);
  assert.equal(desktop.enableParallax, true);
  assert.ok(desktop.rightColParallaxPx > 0);
  assert.ok(desktop.mediaScaleFrom > 1.05);
});

test('keeps native touch scroll on coarse mobile without desktop column parallax offset', () => {
  const mobile = computeCaseScrollMotionProfile(false, false, true);
  assert.equal(mobile.enableLenis, false);
  assert.equal(mobile.enableParallax, true);
  assert.equal(mobile.rightColParallaxPx, 0);
  assert.ok(mobile.cardRevealDistancePx > 0);
});
