import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOverviewParticleSeeds,
  buildOverviewShapeTargets,
  capabilityCodeToShape,
  emitConfiguratorReaction,
  emitOverviewCapabilityHover,
  OVERVIEW_ANCHOR_LAYOUTS,
  OVERVIEW_PARTICLE_COUNT,
  subscribeConfiguratorReaction,
  subscribeOverviewCapability,
  type OverviewShapeKey,
} from './overviewParticleEngine';

const ALL_OVERVIEW_SHAPES: OverviewShapeKey[] = [
  'hero-handoff',
  'manifesto',
  'cap-001',
  'cap-002',
  'cap-003',
  'cap-004',
  'cap-005',
  'cap-006',
  'cases-gallery',
  'services',
  'lead',
  'footer',
];

test('all 12 overview hybrid shapes produce bounded finite 3D particle coordinates', () => {
  const seeds = buildOverviewParticleSeeds(OVERVIEW_PARTICLE_COUNT);
  assert.equal(seeds.length, OVERVIEW_PARTICLE_COUNT);
  assert.ok(seeds.some((s) => s.kind === 'facet') && seeds.some((s) => s.kind === 'star'));

  for (const key of ALL_OVERVIEW_SHAPES) {
    const pts = buildOverviewShapeTargets(key, OVERVIEW_PARTICLE_COUNT);
    assert.equal(pts.length, OVERVIEW_PARTICLE_COUNT);
    for (const pt of pts) {
      assert.ok(Number.isFinite(pt.nx) && Math.abs(pt.nx) <= 1.35, `${key} nx out of bounds`);
      assert.ok(Number.isFinite(pt.ny) && Math.abs(pt.ny) <= 1.35, `${key} ny out of bounds`);
      assert.ok(Number.isFinite(pt.nz) && Math.abs(pt.nz) <= 1.35, `${key} nz out of bounds`);
    }
  }

  assert.equal(Object.keys(OVERVIEW_ANCHOR_LAYOUTS).length, 7);
});

test('capabilityCodeToShape and pub-sub emitters map (001)-(006) and configurator pulses cleanly', () => {
  assert.equal(capabilityCodeToShape('(001)'), 'cap-001');
  assert.equal(capabilityCodeToShape('(005)'), 'cap-005');
  assert.equal(capabilityCodeToShape('unknown'), 'cap-001');

  let observedCap = '';
  const unsubCap = subscribeOverviewCapability((shape) => {
    observedCap = shape;
  });
  emitOverviewCapabilityHover('(004)');
  assert.equal(observedCap, 'cap-004');
  unsubCap();

  let observedCfg = { channelsCount: 0, marketingShare: 0, nonce: 0 };
  const unsubCfg = subscribeConfiguratorReaction((payload) => {
    observedCfg = payload;
  });
  emitConfiguratorReaction(4, 0.75, 2);
  assert.deepEqual(observedCfg, { channelsCount: 4, marketingShare: 0.75, nonce: 2 });
  unsubCfg();
});
