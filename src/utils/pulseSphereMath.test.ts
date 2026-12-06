import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAccretionParticles,
  buildGeodesicSphereMesh,
  buildHarmonicParticles,
  evaluateBackgroundRingProgress,
  evaluateBlackHolePortal,
  evaluateCosmicSpiralPortal,
  evaluateHeartbeatEnvelope,
  getModeTargets,
  HEARTBEAT_PERIOD_SEC,
} from './pulseSphereMath';

test('builds deterministic subdivided geodesic sphere with Euler-consistent edge count', () => {
  const mesh = buildGeodesicSphereMesh(1);
  // 1-subdivision icosahedron: 42 vertices, 120 edges, 80 faces (V - E + F = 2)
  assert.equal(mesh.vertices.length, 42);
  assert.equal(mesh.edges.length, 120);
  for (const v of mesh.vertices) {
    const norm = Math.hypot(v.x, v.y, v.z);
    assert.ok(Math.abs(norm - 1) < 1e-6);
  }
});

test('heartbeat envelope peaks cleanly with 1.8s period and relaxes smoothly', () => {
  const peak = evaluateHeartbeatEnvelope(0.1 * HEARTBEAT_PERIOD_SEC);
  const rest = evaluateHeartbeatEnvelope(0.78 * HEARTBEAT_PERIOD_SEC);
  const nextCyclePeak = evaluateHeartbeatEnvelope(1.1 * HEARTBEAT_PERIOD_SEC);

  assert.ok(peak > 0.85);
  assert.ok(rest < 0.05);
  assert.ok(Math.abs(peak - nextCyclePeak) < 1e-6);
});

test('background ring progress stays strictly within [0, 1)', () => {
  for (let t = 0; t < 5; t += 0.13) {
    const p = evaluateBackgroundRingProgress(t);
    assert.ok(p >= 0 && p < 1);
  }
});

test('builds deterministic harmonic particles covering unit sphere', () => {
  const p = buildHarmonicParticles(480);
  assert.equal(p.length, 480);
  assert.ok(p.every((item) => item.phi >= 0 && item.phi <= Math.PI));
  assert.ok(p.every((item) => item.layer >= 0.8 && item.layer <= 1.15));
});

test('maps direction modes to neutral split vs full sites crystal vs full marketing flow', () => {
  assert.deepEqual(getModeTargets(null), { sitesTarget: 0.5, marketingTarget: 0.5 });
  assert.deepEqual(getModeTargets('sites'), { sitesTarget: 1, marketingTarget: 0 });
  assert.deepEqual(getModeTargets('marketing'), { sitesTarget: 0, marketingTarget: 1 });
});

test('black hole portal compresses core first then expands event horizon to full blackout', () => {
  const dust = buildAccretionParticles(200);
  assert.equal(dust.length, 200);
  assert.ok(dust.every((d) => d.radiusNorm >= 0.9 && d.radiusNorm <= 2.4));

  const start = evaluateBlackHolePortal(0);
  const mid = evaluateBlackHolePortal(0.46);
  const peakRing = evaluateBlackHolePortal(0.55);
  const end = evaluateBlackHolePortal(1);

  assert.ok(mid.horizonRadiusScale < start.horizonRadiusScale);
  assert.ok(end.horizonRadiusScale > 5);
  assert.ok(peakRing.lensingRingOpacity > 0.7);
  assert.equal(start.blackoutAlpha, 0);
  assert.equal(end.blackoutAlpha, 1);
  assert.ok(end.wirePullFactor < 0.1);
});

test('cosmic spiral portal winds spiral arms tightly and settles smoothly into destination', () => {
  const start = evaluateCosmicSpiralPortal(0);
  const mid = evaluateCosmicSpiralPortal(0.55);
  const end = evaluateCosmicSpiralPortal(1);

  assert.equal(start.twistAngle, 0);
  assert.ok(mid.streakIntensity > 0.7);
  assert.ok(end.twistAngle > Math.PI * 4);
  assert.ok(end.tunnelZoom > 5.5);
  assert.equal(start.settleBlackAlpha, 0);
  assert.equal(end.settleBlackAlpha, 1);
});

