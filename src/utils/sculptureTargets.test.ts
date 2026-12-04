import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateShardTransform,
  generateDualSculpturePairs,
  RING_BASE_RADIUS,
  SHARD_COUNT,
} from './sculptureTargets';

test('generates deterministic dual sculpture shard pairs matching SHARD_COUNT', () => {
  const first = generateDualSculpturePairs(SHARD_COUNT);
  const second = generateDualSculpturePairs(SHARD_COUNT);

  assert.equal(first.length, SHARD_COUNT);
  assert.deepEqual(first[0], second[0]);
  assert.deepEqual(first[SHARD_COUNT - 1], second[SHARD_COUNT - 1]);
});

test('keeps sculpture invisible (zero scale) when neither side is hovered or active', () => {
  const pairs = generateDualSculpturePairs(80);
  for (const p of pairs) {
    const idle = evaluateShardTransform(p, 0, 0, 0, 0, 0, 0, 0, 0);
    assert.equal(idle.scale[0], 0);
    assert.equal(idle.scale[1], 0);
    assert.equal(idle.scale[2], 0);
  }
});

test('keeps assembled sculpture stationary over time without continuous orbital spin', () => {
  const pairs = generateDualSculpturePairs(40);
  const sample = pairs[0];
  const t0 = evaluateShardTransform(sample, 0, 0, 0, 0, 0, 0, 1, 0);
  const t10 = evaluateShardTransform(sample, 0, 10, 0, 0, 0, 0, 1, 0);

  const dist = Math.hypot(
    t10.pos[0] - t0.pos[0],
    t10.pos[1] - t0.pos[1],
    t10.pos[2] - t0.pos[2]
  );
  assert.ok(dist < 0.08, `Expected stationary micro-breath (< 0.08), got ${dist}`);
});

test('renders white Yin + left dragon on hover left and dark Yang + dragon head on hover right', () => {
  const pairs = generateDualSculpturePairs(SHARD_COUNT);
  const leftShards = pairs.filter((p) => p.half === 0);
  const rightShards = pairs.filter((p) => p.half === 1);

  assert.ok(leftShards.some((p) => p.part === 'yin_fill'));
  assert.ok(leftShards.some((p) => p.part === 'sun_ray'));
  assert.ok(rightShards.some((p) => p.part === 'yang_fill'));
  assert.ok(rightShards.some((p) => p.part === 'moon_orb'));
  assert.ok(rightShards.some((p) => p.part === 'dragon_head'));

  const leftSample = evaluateShardTransform(leftShards[0], 0, 0, 0, 0, 0, 0, 1, 0);
  const rightHidden = evaluateShardTransform(rightShards[0], 0, 0, 0, 0, 0, 0, 1, 0);
  assert.ok(leftSample.scale[0] > 0.05);
  assert.equal(rightHidden.scale[0], 0);

  const rightActive = evaluateShardTransform(rightShards[0], 1, 0, 0, 0, 0, 0, 0, 1);
  const leftHidden = evaluateShardTransform(leftShards[0], 1, 0, 0, 0, 0, 0, 0, 1);
  assert.ok(rightActive.scale[0] > 0.05);
  assert.equal(leftHidden.scale[0], 0);

  // Explicit white vs black wolf & sun/moon contrast
  const whiteWolfAvg =
    leftShards
      .filter((s) => s.part === 'yin_fill')
      .reduce((sum, s) => sum + s.sites.color[0], 0) /
    leftShards.filter((s) => s.part === 'yin_fill').length;
  const blackSunAvg =
    leftShards
      .filter((s) => s.part === 'sun_ray')
      .reduce((sum, s) => sum + s.sites.color[0], 0) /
    leftShards.filter((s) => s.part === 'sun_ray').length;
  const blackWolfCore = rightShards.filter((s) => s.part === 'yang_fill' && s.marketing.color[0] < 0.1);
  const moonAvg =
    rightShards
      .filter((s) => s.part === 'moon_orb')
      .reduce((sum, s) => sum + s.marketing.color[0], 0) /
    rightShards.filter((s) => s.part === 'moon_orb').length;

  assert.ok(whiteWolfAvg > 0.75, `Expected bright white Yin wolf, got ${whiteWolfAvg}`);
  assert.ok(blackSunAvg < 0.06, `Expected jet-black Sun rays inside white wolf, got ${blackSunAvg}`);
  assert.ok(blackWolfCore.length > 50, 'Expected substantial obsidian black body inside Yang wolf');
  assert.ok(moonAvg > 0.85, `Expected radiant white Moon inside black wolf, got ${moonAvg}`);
});

test('unites halves at 0.28, orbits dragon head 360 deg back to origin by 0.68, and opens gates by 1.0', () => {
  const pairs = generateDualSculpturePairs(180);

  const unionScales = pairs.map((p) => evaluateShardTransform(p, 0, 0, 0, 0, 0, 0.28, 0, 0).scale[0]);
  assert.ok(unionScales.every((s) => s > 0.04), 'All shards unite visibly at Stage 1 completion');

  const dragonHeadSample = pairs.find((p) => p.part === 'dragon_head');
  assert.ok(dragonHeadSample, 'Expected dragon_head shard');

  const atOrbitStart = evaluateShardTransform(dragonHeadSample, 1, 0, 0, 0, 0, 0.28, 0, 1);
  const atOrbitHalf = evaluateShardTransform(dragonHeadSample, 1, 0, 0, 0, 0, 0.48, 0, 1);
  const atOrbitEnd = evaluateShardTransform(dragonHeadSample, 1, 0, 0, 0, 0, 0.68, 0, 1);

  assert.ok(atOrbitStart.pos[1] > 1.0 && atOrbitHalf.pos[1] < -1.0, 'Dragon head orbits smoothly down around the bottom of the circle at mid-orbit');
  const returnErr = Math.hypot(
    atOrbitEnd.pos[0] - atOrbitStart.pos[0],
    atOrbitEnd.pos[1] - atOrbitStart.pos[1]
  );
  assert.ok(returnErr < 0.05, `Expected dragon head to return to exact starting spot at 0.68, got delta ${returnErr}`);

  const meanOuterRadius = (portalProgress: number) => {
    const outer = pairs.filter(
      (p) => p.part === 'dragon_body' || p.part === 'dragon_spike' || p.part === 'dragon_head'
    );
    const radii = outer.map((p) => {
      const tr = evaluateShardTransform(p, 0, 0, 0, 0, 0, portalProgress, 0, 0);
      return Math.hypot(tr.pos[0], tr.pos[1]);
    });
    return radii.reduce((a, b) => a + b, 0) / radii.length;
  };

  const lockR = meanOuterRadius(0.68);
  const openR = meanOuterRadius(1.0);
  assert.ok(
    Math.abs(lockR - RING_BASE_RADIUS) < 0.65,
    `Expected united Ouroboros ring near ${RING_BASE_RADIUS}, got ${lockR}`
  );
  assert.ok(openR > 7.0, `Expected Stage 3 gate radial expansion > 7.0, got ${openR}`);
});

test('dissolves assembled half into drifting particles on scroll when no portal direction is chosen', () => {
  const pairs = generateDualSculpturePairs(120);
  const leftShards = pairs.filter((p) => p.half === 0);

  const solidSample = evaluateShardTransform(leftShards[0], 0, 0, 0, 0, 0, 0, 1, 0, 0);
  const midDissolve = evaluateShardTransform(leftShards[0], 0, 0, 0, 0, 0, 0, 1, 0, 0.5);
  const fullDissolve = evaluateShardTransform(leftShards[0], 0, 0, 0, 0, 0, 0, 1, 0, 1.0);

  const disp = Math.hypot(
    midDissolve.pos[0] - solidSample.pos[0],
    midDissolve.pos[1] - solidSample.pos[1],
    midDissolve.pos[2] - solidSample.pos[2]
  );
  assert.ok(disp > 0.25, `Expected visible outward particle drift at mid-scroll, got ${disp}`);
  assert.ok(midDissolve.scale[0] < solidSample.scale[0], 'Dissolving shard tapers smoothly');
  assert.equal(fullDissolve.scale[0], 0, 'Fully scrolled shard dissolves cleanly to zero scale');

  // When a direction portal IS launched (portalProgress > 0), scroll dissolution is suppressed
  const portalLock = evaluateShardTransform(leftShards[0], 0, 0, 0, 0, 0, 0.48, 1, 1, 1.0);
  assert.ok(portalLock.scale[0] > 0.04, 'Portal transition stays solid regardless of scroll');
});

