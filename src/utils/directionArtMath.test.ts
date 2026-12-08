import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCosmicOrbitGeometry,
  buildFracturedShardClusters,
  computeBandViewportProgress,
  evaluateScrollOrbitalTransform,
  evaluateScrollPieceMorph,
  formatPieceCssTransform,
} from './directionArtMath';

test('buildFracturedShardClusters returns deterministic wireframe shards with nodes and guides', () => {
  const clusters = buildFracturedShardClusters();
  assert.equal(clusters.length, 3);
  for (const cluster of clusters) {
    assert.ok(cluster.triangles.length >= 2);
    assert.ok(cluster.nodes.length >= 3);
    assert.ok(cluster.guides.length >= 1);
  }
});

test('buildCosmicOrbitGeometry produces two spiral arms, 3 elliptical orbits, and starfield nodes', () => {
  const cosmos = buildCosmicOrbitGeometry(1040, 290);
  assert.equal(cosmos.spiralPaths.length, 2);
  assert.ok(cosmos.spiralPaths[0].startsWith('M'));
  assert.equal(cosmos.orbits.length, 3);
  assert.equal(cosmos.stars.length, 46);
  assert.ok(cosmos.stars.some((s) => s.emerald));
  assert.ok(cosmos.stars.some((s) => !s.emerald));
});

test('evaluateScrollOrbitalTransform rotates and drifts only when scrolling and locks on reduced-motion', () => {
  const rest = evaluateScrollOrbitalTransform(0, false);
  const scrolled = evaluateScrollOrbitalTransform(0.5, false);
  const reduced = evaluateScrollOrbitalTransform(0.8, true);

  assert.equal(rest.rotationDeg, 0);
  assert.equal(rest.scale, 1);
  assert.equal(rest.driftY, 0);

  assert.ok(scrolled.rotationDeg > 10);
  assert.ok(scrolled.scale > 1);
  assert.ok(scrolled.driftY < 0);

  assert.deepEqual(reduced, { rotationDeg: 0, scale: 1, driftY: 0 });
});

test('computeBandViewportProgress distinguishes incoming, centered assembled, and outgoing bands', () => {
  const incoming = computeBandViewportProgress(920, 760, 900);
  const centered = computeBandViewportProgress(40, 760, 900);
  const outgoing = computeBandViewportProgress(-820, 760, 900);

  assert.ok(incoming < -0.5, `expected incoming < -0.5, got ${incoming}`);
  assert.ok(Math.abs(centered) <= 0.14, `expected centered in deadzone, got ${centered}`);
  assert.ok(outgoing > 0.5, `expected outgoing > 0.5, got ${outgoing}`);
});

test('evaluateScrollPieceMorph locks assembled at deadzone and breaks apart in opposite directions on entry vs exit', () => {
  const assembled = evaluateScrollPieceMorph(0.05, 1, 'sites', false);
  assert.deepEqual(assembled, {
    dx: 0,
    dy: 0,
    dz: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    scale: 1,
    opacity: 1,
  });

  const entering = evaluateScrollPieceMorph(-0.8, 1, 'sites', false);
  const exiting = evaluateScrollPieceMorph(0.8, 1, 'sites', false);
  // Entering fragments arrive from above (-Y) and settle toward 0; exiting fragments flow downward (+Y) into next block
  assert.ok(entering.dy < -60);
  assert.ok(exiting.dy > 60);
  assert.notEqual(entering.rotX, 0);
  assert.notEqual(exiting.rotY, 0);

  // Different pieces diverge along distinct 3D axes for both Sites and Marketing
  const mktRing1 = evaluateScrollPieceMorph(0.75, 1, 'marketing', false);
  const mktRing2 = evaluateScrollPieceMorph(0.75, 2, 'marketing', false);
  assert.ok(mktRing1.rotZ > 0 && mktRing2.rotZ < 0);
  assert.ok(mktRing1.dz > 0 && mktRing2.dz < 0);

  const reduced = evaluateScrollPieceMorph(0.9, 2, 'marketing', true);
  assert.equal(reduced.rotZ, 0);
  assert.equal(reduced.dy, 0);

  const css = formatPieceCssTransform(exiting);
  assert.ok(css.includes('translate3d(') && css.includes('rotateX(') && css.includes('rotateY('));
});
