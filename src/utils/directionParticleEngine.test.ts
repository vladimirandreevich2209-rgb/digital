import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANCHOR_LAYOUTS,
  buildMarketingShapeTargets,
  buildParticleSeeds,
  buildSitesShapeTargets,
  computeContinuousParticleTimeline,
  resolveToneAtScreenY,
  SEMANTIC_SHAPE_META,
  type ParticleAnchorVariant,
} from './directionParticleEngine';

const ALL_VARIANTS: ParticleAnchorVariant[] = [
  'hero',
  'packages',
  'standards',
  'cases',
  'faq',
  'process',
  'stack',
  'lead',
  'footer',
];

test('every screen variant has finite bounded and distinct semantic 3D particle formations', () => {
  const sitesShapeNames = new Set<string>();
  const mktShapeNames = new Set<string>();

  for (const variant of ALL_VARIANTS) {
    assert.ok(ANCHOR_LAYOUTS[variant], `missing layout spec for ${variant}`);
    sitesShapeNames.add(SEMANTIC_SHAPE_META.sites[variant]);
    mktShapeNames.add(SEMANTIC_SHAPE_META.marketing[variant]);

    const sites = buildSitesShapeTargets(variant, 190);
    const mkt = buildMarketingShapeTargets(variant, 230);
    assert.equal(sites.length, 190);
    assert.equal(mkt.length, 230);

    for (const pt of sites) {
      assert.ok(Number.isFinite(pt.nx) && Math.abs(pt.nx) <= 1.35);
      assert.ok(Number.isFinite(pt.ny) && Math.abs(pt.ny) <= 1.35);
      assert.ok(Number.isFinite(pt.nz) && Math.abs(pt.nz) <= 1.35);
    }
    for (const pt of mkt) {
      assert.ok(Number.isFinite(pt.nx) && Math.abs(pt.nx) <= 1.45);
      assert.ok(Number.isFinite(pt.ny) && Math.abs(pt.ny) <= 1.45);
      assert.ok(Number.isFinite(pt.nz) && Math.abs(pt.nz) <= 1.45);
    }
  }

  assert.equal(sitesShapeNames.size, ALL_VARIANTS.length, 'each Sites screen needs its own semantic shape');
  assert.equal(mktShapeNames.size, ALL_VARIANTS.length, 'each Marketing screen needs its own semantic shape');

  // Verify FAQ '?' shape has clear vertical dot separation near bottom (ny > 0.55)
  const faqSites = buildSitesShapeTargets('faq', 190);
  assert.ok(faqSites.filter((p) => p.ny > 0.55).length >= 25, 'FAQ should render visible bottom period of ? mark');

  // Verify Footer EKG wave exhibits sharp negative R-spike peak (ny < -0.5)
  const footerMkt = buildMarketingShapeTargets('footer', 230);
  assert.ok(footerMkt.some((p) => p.ny < -0.55), 'Footer EKG pulse should reach R-wave systole peak');
});

test('computeContinuousParticleTimeline dwells cleanly at endpoints and bursts mid-scroll bidirectionally', () => {
  const anchors = [350, 1200, 2100, 3000];

  const atHero = computeContinuousParticleTimeline(350, anchors);
  assert.equal(atHero.fromIndex, 0);
  assert.equal(atHero.morphT, 0);
  assert.equal(atHero.burst, 0);

  const midHeroToPkg = computeContinuousParticleTimeline(775, anchors);
  assert.equal(midHeroToPkg.fromIndex, 0);
  assert.equal(midHeroToPkg.toIndex, 1);
  assert.ok(midHeroToPkg.morphT > 0.45 && midHeroToPkg.morphT < 0.55);
  assert.ok(midHeroToPkg.burst > 0.9, `expected peak particle scatter mid-scroll, got ${midHeroToPkg.burst}`);

  const settledPkg = computeContinuousParticleTimeline(1180, anchors);
  assert.equal(settledPkg.morphT, 1);
  assert.equal(settledPkg.burst, 0);

  const midPkgToStd = computeContinuousParticleTimeline(1650, anchors);
  assert.equal(midPkgToStd.fromIndex, 1);
  assert.equal(midPkgToStd.toIndex, 2);
  assert.ok(midPkgToStd.burst > 0.9);
});

test('resolveToneAtScreenY accurately switches particle ink across dark/light borders', () => {
  const zones = [
    { top: -400, bottom: 320, tone: 'dark' as const },
    { top: 321, bottom: 1800, tone: 'light' as const },
    { top: 1801, bottom: 2600, tone: 'dark' as const },
  ];

  assert.equal(resolveToneAtScreenY(120, zones), 'dark');
  assert.equal(resolveToneAtScreenY(560, zones), 'light');
  assert.equal(resolveToneAtScreenY(2050, zones), 'dark');
});

test('buildParticleSeeds generates deterministic diverse swirl and spin trajectories', () => {
  const a = buildParticleSeeds(64);
  const b = buildParticleSeeds(64);
  assert.deepEqual(a, b);
  assert.ok(a.some((s) => s.swirlSign === 1) && a.some((s) => s.swirlSign === -1));
  assert.ok(a.some((s) => s.isCyan) && a.some((s) => !s.isCyan));
});
