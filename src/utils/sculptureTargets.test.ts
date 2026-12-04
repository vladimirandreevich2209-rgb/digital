import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateShardTransform,
  generateDualSculpturePairs,
  SHARD_COUNT,
} from './sculptureTargets';

test('generates deterministic dual sculpture shard pairs matching SHARD_COUNT', () => {
  const first = generateDualSculpturePairs(SHARD_COUNT);
  const second = generateDualSculpturePairs(SHARD_COUNT);

  assert.equal(first.length, SHARD_COUNT);
  assert.deepEqual(first[0], second[0]);
  assert.deepEqual(first[SHARD_COUNT - 1], second[SHARD_COUNT - 1]);
});

test('anchors Sites sculpture on left side and Marketing sculpture on right side', () => {
  const pairs = generateDualSculpturePairs(120);
  const sitesMeanX =
    pairs.reduce((sum, item) => sum + item.sites.pos[0], 0) / pairs.length;
  const marketingMeanX =
    pairs.reduce((sum, item) => sum + item.marketing.pos[0], 0) / pairs.length;

  assert.ok(sitesMeanX < -0.5, `Expected Sites meanX < -0.5, got ${sitesMeanX}`);
  assert.ok(marketingMeanX > 0.5, `Expected Marketing meanX > 0.5, got ${marketingMeanX}`);
});

test('evaluates finite coordinates and mid-transition vortex dispersion boost', () => {
  const [sample] = generateDualSculpturePairs(10);
  const atSites = evaluateShardTransform(sample, 0, 0, 0, 0, 0);
  const atMid = evaluateShardTransform(sample, 0.5, 0, 0, 0, 0);
  const atMarketing = evaluateShardTransform(sample, 1, 0, 0, 0, 0);

  for (const val of [...atSites.pos, ...atMid.pos, ...atMarketing.pos]) {
    assert.ok(Number.isFinite(val));
  }

  assert.ok(
    atMid.scale[0] > atSites.scale[0] && atMid.scale[0] > atMarketing.scale[0],
    'Expected mid-transition shard scale boost during vortex scatter'
  );
});
