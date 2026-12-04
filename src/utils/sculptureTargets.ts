export type SculptureMode = 'sites' | 'marketing';

export interface ShardPose {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  color: [number, number, number];
}

export interface DualShardPair {
  sites: ShardPose;
  marketing: ShardPose;
  seedOffset: number;
  orbitAxis: [number, number, number];
}

export const SHARD_COUNT = 340;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function sampleSegment(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  t: number,
  jitter: number,
  rand: () => number
): [number, number, number] {
  return [
    lerp(ax, bx, t) + (rand() - 0.5) * jitter,
    lerp(ay, by, t) + (rand() - 0.5) * jitter,
    lerp(az, bz, t) + (rand() - 0.5) * jitter * 0.9,
  ];
}

/**
 * Origami Soaring Sea-Falcon / Albatross for "САЙТЫ" (left stage ~ x = -1.75):
 * Sharp, recognizable sculptural silhouettes with deep Pacific Cobalt -> Sky Blue shading.
 */
function sampleSitesFalconPose(index: number, total: number, rand: () => number): ShardPose {
  const u = index / Math.max(total - 1, 1);
  const cx = -1.75;
  const cy = 0.05;

  let p: [number, number, number];
  let sizeBase = 0.22;
  let color: [number, number, number];

  if (u < 0.36) {
    // Upper swept wing (tapered razor silhouette toward upper-left)
    const t = u / 0.36;
    const spanX = lerp(0.1, -2.35, t);
    const spanY = Math.sin(t * Math.PI * 0.6) * 1.65 + t * 1.15;
    const chord = (1 - t * 0.8) * 0.68;
    const feather = (rand() - 0.5) * chord;
    p = [
      cx + spanX + feather * 0.4,
      cy + spanY + feather * 0.32,
      lerp(0.25, -0.75, t) + (rand() - 0.5) * 0.3,
    ];
    sizeBase = lerp(0.24, 0.11, t);
    color = [lerp(0.05, 0.18, t), lerp(0.28, 0.72, t), lerp(0.75, 1.0, t)];
  } else if (u < 0.68) {
    // Lower sweeping wing (clean arc toward lower-right of left half)
    const t = (u - 0.36) / 0.32;
    const spanX = lerp(0.05, 1.35, t);
    const spanY = lerp(-0.1, -1.48, t) - Math.sin(t * Math.PI) * 0.24;
    const chord = (1 - t * 0.76) * 0.62;
    const feather = (rand() - 0.5) * chord;
    p = [
      cx + spanX + feather * 0.4,
      cy + spanY + feather * 0.28,
      lerp(0.32, -0.45, t) + (rand() - 0.5) * 0.3,
    ];
    sizeBase = lerp(0.23, 0.11, t);
    color = [lerp(0.04, 0.1, t), lerp(0.22, 0.58, t), lerp(0.68, 0.96, t)];
  } else if (u < 0.85) {
    // Chest, arched neck, and sharp soaring head/beak facing right-upward
    const t = (u - 0.68) / 0.17;
    p = sampleSegment(cx - 0.45, cy - 0.25, 0.0, cx + 1.05, cy + 0.88, 0.28, t, 0.32 * (1 - t * 0.7), rand);
    sizeBase = lerp(0.26, 0.12, t);
    color = [lerp(0.1, 0.35, t), lerp(0.45, 0.86, t), 1.0];
  } else {
    // Fanned tail feathers trailing lower-left
    const t = (u - 0.85) / 0.15;
    const spread = (rand() - 0.5) * (0.28 + t * 0.9);
    p = [
      cx - 0.55 - t * 1.45 + spread * 0.32,
      cy - 0.4 - t * 0.95 + spread * 0.42,
      -0.2 - t * 0.35 + (rand() - 0.5) * 0.28,
    ];
    sizeBase = lerp(0.19, 0.09, t);
    color = [lerp(0.04, 0.06, t), lerp(0.18, 0.52, t), lerp(0.62, 0.92, t)];
  }

  return {
    pos: p,
    rot: [rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2],
    scale: [
      sizeBase * (0.78 + rand() * 0.58),
      sizeBase * (0.78 + rand() * 0.58),
      sizeBase * (0.42 + rand() * 0.45),
    ],
    color,
  };
}

/**
 * Leaping Origami Apex Tiger / Crest for "МАРКЕТИНГ" (right stage ~ x = +1.75):
 * Rich Pacific Teal -> Sapphire -> Cyan contrast matching Pitcher's dynamic right leap.
 */
function sampleMarketingLeapingPose(index: number, total: number, rand: () => number): ShardPose {
  const u = index / Math.max(total - 1, 1);
  const cx = 1.75;
  const cy = 0.05;

  let p: [number, number, number];
  let sizeBase = 0.22;
  let color: [number, number, number];

  if (u < 0.34) {
    // Muscular arched torso
    const t = u / 0.34;
    const thickness = Math.sin(t * Math.PI) * 0.56 + 0.22;
    p = sampleSegment(cx - 1.05, cy - 0.22, -0.08, cx + 0.7, cy + 0.58, 0.22, t, thickness, rand);
    sizeBase = lerp(0.19, 0.26, Math.sin(t * Math.PI));
    color = [lerp(0.03, 0.08, t), lerp(0.42, 0.78, t), lerp(0.55, 0.78, t)];
  } else if (u < 0.55) {
    // Neck, sculpted head & upward crest
    const t = (u - 0.34) / 0.21;
    p = sampleSegment(cx + 0.5, cy + 0.58, 0.14, cx - 0.15, cy + 1.65, 0.3, t, 0.32 * (1 - t * 0.5), rand);
    sizeBase = lerp(0.22, 0.12, t);
    color = [lerp(0.08, 0.28, t), lerp(0.7, 0.95, t), lerp(0.72, 0.96, t)];
  } else if (u < 0.75) {
    // Dynamic bent forelegs charging left-downward
    const t = (u - 0.55) / 0.2;
    const branch = index % 2 === 0 ? -1 : 1;
    p = sampleSegment(
      cx + 0.32,
      cy + 0.16,
      0.16,
      cx - 0.8 + branch * 0.3,
      cy - 1.25 + branch * 0.12,
      0.08 * branch,
      t,
      0.2,
      rand
    );
    sizeBase = lerp(0.19, 0.1, t);
    color = [lerp(0.04, 0.09, t), lerp(0.55, 0.82, t), lerp(0.65, 0.92, t)];
  } else if (u < 0.88) {
    // Hindquarters and rear drive leg
    const t = (u - 0.75) / 0.13;
    p = sampleSegment(cx - 0.9, cy - 0.18, -0.08, cx - 0.15, cy - 1.72, -0.2, t, 0.24, rand);
    sizeBase = lerp(0.21, 0.11, t);
    color = [0.04, lerp(0.38, 0.72, t), lerp(0.68, 0.88, t)];
  } else {
    // Swirling energy tail plume billowing upper-right
    const t = (u - 0.88) / 0.12;
    const swirl = Math.sin(t * Math.PI * 2.2) * 0.28;
    p = [
      cx + 0.95 + t * 1.45 + (rand() - 0.5) * (0.3 + t * 0.7),
      cy + 0.22 - t * 1.0 + swirl + (rand() - 0.5) * 0.45,
      -0.3 - t * 0.45 + (rand() - 0.5) * 0.35,
    ];
    sizeBase = lerp(0.17, 0.08, t);
    color = [lerp(0.08, 0.24, t), lerp(0.65, 0.9, t), lerp(0.7, 0.95, t)];
  }

  return {
    pos: p,
    rot: [rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2],
    scale: [
      sizeBase * (0.78 + rand() * 0.58),
      sizeBase * (0.78 + rand() * 0.58),
      sizeBase * (0.42 + rand() * 0.45),
    ],
    color,
  };
}

export function generateDualSculpturePairs(count = SHARD_COUNT): DualShardPair[] {
  const randA = createSeededRandom(15201);
  const randB = createSeededRandom(42302);
  const randMeta = createSeededRandom(99007);

  const pairs: DualShardPair[] = [];
  for (let i = 0; i < count; i++) {
    const axisX = randMeta() * 2 - 1;
    const axisY = randMeta() * 2 - 1;
    const axisZ = randMeta() * 2 - 1;
    const len = Math.hypot(axisX, axisY, axisZ) || 1;

    pairs.push({
      sites: sampleSitesFalconPose(i, count, randA),
      marketing: sampleMarketingLeapingPose(i, count, randB),
      seedOffset: randMeta() * Math.PI * 2,
      orbitAxis: [axisX / len, axisY / len, axisZ / len],
    });
  }
  return pairs;
}

export interface InterpolatedShard {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  color: [number, number, number];
}

export function evaluateShardTransform(
  pair: DualShardPair,
  morph: number,
  elapsed: number,
  pointerX: number,
  pointerY: number,
  pullEnergy: number
): InterpolatedShard {
  const m = clamp(morph, 0, 1);
  const eased = m * m * (3 - 2 * m);

  const midBurst = Math.sin(eased * Math.PI);
  const totalDispersion = midBurst * 1.48 + clamp(pullEnergy, 0, 1.5) * 0.82;

  const swirlAngle = pair.seedOffset + elapsed * 0.35 + midBurst * 2.1;
  const burstX = Math.cos(swirlAngle) * pair.orbitAxis[0] * totalDispersion;
  const burstY = Math.sin(swirlAngle) * pair.orbitAxis[1] * totalDispersion;
  const burstZ = pair.orbitAxis[2] * 1.15 * totalDispersion;

  const baseX = lerp(pair.sites.pos[0], pair.marketing.pos[0], eased) + burstX;
  const baseY = lerp(pair.sites.pos[1], pair.marketing.pos[1], eased) + burstY;
  const baseZ = lerp(pair.sites.pos[2], pair.marketing.pos[2], eased) + burstZ;

  const floatWave = Math.sin(elapsed * 1.15 + pair.seedOffset) * 0.036;
  const cursorWorldX = pointerX * 3.6;
  const cursorWorldY = -pointerY * 2.0;
  const dx = baseX - cursorWorldX;
  const dy = baseY - cursorWorldY;
  const distSq = dx * dx + dy * dy;
  const wakeInfluence = distSq < 2.0 ? (1 - distSq / 2.0) * 0.28 : 0;
  const dist = Math.sqrt(distSq) || 1;

  const finalX = baseX + (dx / dist) * wakeInfluence;
  const finalY = baseY + floatWave + (dy / dist) * wakeInfluence;
  const finalZ = baseZ + wakeInfluence * 1.05;

  const rotSpin = midBurst * 2.2 + wakeInfluence * 1.5;
  const rot: [number, number, number] = [
    lerp(pair.sites.rot[0], pair.marketing.rot[0], eased) + rotSpin * pair.orbitAxis[0],
    lerp(pair.sites.rot[1], pair.marketing.rot[1], eased) + rotSpin * pair.orbitAxis[1],
    lerp(pair.sites.rot[2], pair.marketing.rot[2], eased) + rotSpin * pair.orbitAxis[2],
  ];

  const scaleBoost = 1 + midBurst * 0.14;
  const scale: [number, number, number] = [
    lerp(pair.sites.scale[0], pair.marketing.scale[0], eased) * scaleBoost,
    lerp(pair.sites.scale[1], pair.marketing.scale[1], eased) * scaleBoost,
    lerp(pair.sites.scale[2], pair.marketing.scale[2], eased) * scaleBoost,
  ];

  const color: [number, number, number] = [
    lerp(pair.sites.color[0], pair.marketing.color[0], eased),
    lerp(pair.sites.color[1], pair.marketing.color[1], eased),
    lerp(pair.sites.color[2], pair.marketing.color[2], eased),
  ];

  return {
    pos: [finalX, finalY, finalZ],
    rot,
    scale,
    color,
  };
}
