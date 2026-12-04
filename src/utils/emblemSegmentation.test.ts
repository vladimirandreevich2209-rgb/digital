import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyCenteredPixel,
  EMBLEM_INNER_R_UV,
  isParchmentTone,
  selectOptimalEmblemPreset,
} from './emblemSegmentation';

test('selectOptimalEmblemPreset serves lightweight 512px WebP for mobile/coarse/software WebGL and 1024px WebP for desktop hardware', () => {
  const mobile = selectOptimalEmblemPreset({
    viewportWidth: 390,
    isCoarsePointer: true,
    isSoftwareGl: false,
  });
  assert.equal(mobile.src, './assets/emblem-sculpt-512.webp');
  assert.equal(mobile.size, 512);
  assert.equal(mobile.particleCount, 3600);

  const softwareDesktop = selectOptimalEmblemPreset({
    viewportWidth: 1440,
    isCoarsePointer: false,
    isSoftwareGl: true,
  });
  assert.equal(softwareDesktop.src, './assets/emblem-sculpt-512.webp');
  assert.equal(softwareDesktop.size, 512);

  const hardwareDesktop = selectOptimalEmblemPreset({
    viewportWidth: 1440,
    isCoarsePointer: false,
    isSoftwareGl: false,
  });
  assert.equal(hardwareDesktop.src, './assets/emblem-sculpt-1024.webp');
  assert.equal(hardwareDesktop.size, 1024);
  assert.equal(hardwareDesktop.particleCount, 7200);
});

test('detects warm tan parchment background while preserving dark outlines and emerald dragon scales', () => {
  assert.equal(isParchmentTone(212, 184, 142), true);
  assert.equal(isParchmentTone(232, 206, 165), true);

  // Dark ink boundary stops perimeter flood-fill
  assert.equal(isParchmentTone(34, 28, 22), false);
  // Emerald dragon scales are preserved
  assert.equal(isParchmentTone(54, 112, 72), false);
});

test('separates White Wolf (left/sun) and Black Wolf (right/moon) while lifting dark fur contrast', () => {
  // Golden Sun zone inside upper-left White Wolf
  const sunU = 0.5 - 0.54 * EMBLEM_INNER_R_UV;
  const sunV = 0.5 - 0.19 * EMBLEM_INNER_R_UV;
  const sunCls = classifyCenteredPixel(sunU, sunV, 245, 224, 160);
  assert.equal(sunCls.isDragon, false);
  assert.equal(sunCls.leftWeight, 1);
  assert.equal(sunCls.rightWeight, 0);

  // Cratered White Moon inside lower-right Black Wolf
  const moonU = 0.5 + 0.54 * EMBLEM_INNER_R_UV;
  const moonV = 0.5 + 0.19 * EMBLEM_INNER_R_UV;
  const moonCls = classifyCenteredPixel(moonU, moonV, 232, 236, 240);
  assert.equal(moonCls.isDragon, false);
  assert.equal(moonCls.rightWeight, 1);

  // Dark fur on Black Wolf receives shadow lift so fur strands remain visible against #050608
  const furU = 0.5 + 0.35 * EMBLEM_INNER_R_UV;
  const furV = 0.5 + 0.45 * EMBLEM_INNER_R_UV;
  const furCls = classifyCenteredPixel(furU, furV, 32, 28, 26);
  assert.equal(furCls.isDragon, false);
  assert.ok(furCls.rightWeight > 0.8);
  assert.ok(furCls.outR > 32 && furCls.outB > 26);
});

test('routes Dragon Head to right half (Marketing) and swept left coil/horns to left half (Sites)', () => {
  // Top-right Dragon Head (above wolves ring)
  const head = classifyCenteredPixel(0.58, 0.16, 48, 96, 62);
  assert.equal(head.isDragon, true);
  assert.ok(head.rightWeight > 0.9);

  // Swept-back left horns & whiskers
  const horn = classifyCenteredPixel(0.24, 0.16, 130, 108, 72);
  assert.equal(horn.isDragon, true);
  assert.ok(horn.leftWeight > 0.9);
});
