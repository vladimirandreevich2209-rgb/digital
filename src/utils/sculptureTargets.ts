export type SculptureMode = 'sites' | 'marketing';

export interface ShardPose {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  color: [number, number, number];
}

export interface DualShardPair {
  index: number;
  half: 0 | 1;
  part:
    | 'yin_fill'
    | 'sun_ray'
    | 'yang_fill'
    | 'moon_orb'
    | 'dragon_body'
    | 'dragon_spike'
    | 'dragon_head';
  targetPos: [number, number, number];
  angle: number;
  tangent: [number, number, number];
  baseColor: [number, number, number];
  scaleFactor: number;
  widthRatio: number;
  scatterPos: [number, number, number];
  seedOffset: number;
  sites: ShardPose;
  marketing: ShardPose;
}

export interface InterpolatedShard {
  pos: [number, number, number];
  rot: [number, number, number];
  quat: [number, number, number, number];
  scale: [number, number, number];
  color: [number, number, number];
}

export const SHARD_COUNT = 1320;
export const RING_BASE_RADIUS = 2.45;
export const RING_PORTAL_RADIUS = 7.6;

const MEDALLION_RADIUS = 1.72;
const GOLDEN_RATIO = 0.6180339887498949;

type Pt2 = readonly [number, number];

// Closed polygon sculpting the Upper-Left White Wolf (and by complement, the Lower-Right Black Wolf)
// Inside circle r <= MEDALLION_RADIUS:
// - Ear peak at (-0.20, 1.56), snout at (+1.18, +0.28), open upper/lower fangs,
// - Central black jaw lunge at (-0.16, +0.18), black snout pointing left at (-1.08, -0.34),
// - Sweeping left white fur curve wrapping down to (-0.52, -1.68).
const WHITE_WOLF_POLY: readonly Pt2[] = [
  [-0.36, 1.74],
  [-0.22, 1.56],
  [0.02, 1.14],
  [0.36, 1.04],
  [0.84, 0.68],
  [1.18, 0.28],
  [0.92, 0.16],
  [0.76, 0.16],
  [0.70, -0.02],
  [0.62, 0.14],
  [0.48, 0.14],
  [0.42, -0.02],
  [0.32, 0.12],
  [0.14, 0.08],
  [0.06, -0.04],
  [0.26, -0.18],
  [0.14, -0.34],
  [0.02, -0.16],
  [-0.16, 0.18],
  [-0.28, -0.12],
  [-0.56, -0.22],
  [-1.08, -0.34],
  [-0.74, -0.54],
  [-0.56, -0.78],
  [-0.46, -1.16],
  [-0.52, -1.72],
  [-1.12, -1.56],
  [-1.82, -1.16],
  [-1.98, 0.0],
  [-1.72, 1.38],
  [-0.86, 1.84],
];

// Active open-face boundary segments used for crisp black/silver contour tracing
const WOLF_DIVIDER_SEGMENTS: readonly Pt2[] = WHITE_WOLF_POLY.slice(0, 26);

const SUN_CENTER: Pt2 = [-0.86, 0.34];
const MOON_CENTER: Pt2 = [0.84, -0.34];
const WHITE_EYE_CENTER: Pt2 = [0.48, 0.62];
const BLACK_EYE_CENTER: Pt2 = [-0.60, -0.40];

function halton(index: number, base: number): number {
  let result = 0;
  let f = 1 / base;
  let i = index;
  while (i > 0) {
    result += f * (i % base);
    i = Math.floor(i / base);
    f /= base;
  }
  return result;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge: number): number {
  const x = clamp(edge, 0, 1);
  return x * x * (3 - 2 * x);
}

function pointInPolygon(px: number, py: number, poly: readonly Pt2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > py !== yj > py &&
      px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { dist: number; tx: number; ty: number } {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy || 1e-9;
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / lenSq, 0, 1);
  const projX = ax + t * vx;
  const projY = ay + t * vy;
  const len = Math.sqrt(lenSq);
  return {
    dist: Math.hypot(px - projX, py - projY),
    tx: vx / len,
    ty: vy / len,
  };
}

function closestWolfDivider(px: number, py: number): { dist: number; tx: number; ty: number } {
  let best = { dist: 99, tx: 1, ty: 0 };
  for (let i = 0; i < WOLF_DIVIDER_SEGMENTS.length - 1; i++) {
    const a = WOLF_DIVIDER_SEGMENTS[i];
    const b = WOLF_DIVIDER_SEGMENTS[i + 1];
    const res = distToSegment(px, py, a[0], a[1], b[0], b[1]);
    if (res.dist < best.dist) best = res;
  }
  return best;
}

function basisToQuatAndEuler(
  tx: number,
  ty: number,
  tz: number,
  nx: number,
  ny: number,
  nz: number,
  bx: number,
  by: number,
  bz: number
): { quat: [number, number, number, number]; rot: [number, number, number] } {
  const m00 = tx;
  const m01 = nx;
  const m02 = bx;
  const m10 = ty;
  const m11 = ny;
  const m12 = by;
  const m20 = tz;
  const m21 = nz;
  const m22 = bz;

  const trace = m00 + m11 + m22;
  let qw = 1;
  let qx = 0;
  let qy = 0;
  let qz = 0;

  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1.0);
    qw = 0.25 / s;
    qx = (m21 - m12) * s;
    qy = (m02 - m20) * s;
    qz = (m10 - m01) * s;
  } else if (m00 > m11 && m00 > m22) {
    const s = 2.0 * Math.sqrt(1.0 + m00 - m11 - m22);
    qw = (m21 - m12) / s;
    qx = 0.25 * s;
    qy = (m01 + m10) / s;
    qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = 2.0 * Math.sqrt(1.0 + m11 - m00 - m22);
    qw = (m02 - m20) / s;
    qx = (m01 + m10) / s;
    qy = 0.25 * s;
    qz = (m12 + m21) / s;
  } else {
    const s = 2.0 * Math.sqrt(1.0 + m22 - m00 - m11);
    qw = (m10 - m01) / s;
    qx = (m02 + m20) / s;
    qy = (m12 + m21) / s;
    qz = 0.25 * s;
  }

  const sy = clamp(m02, -1, 1);
  const ry = Math.asin(sy);
  let rx = 0;
  let rz = 0;
  if (Math.abs(sy) < 0.99999) {
    rx = Math.atan2(-m12, m22);
    rz = Math.atan2(-m01, m00);
  } else {
    rx = Math.atan2(m21, m11);
    rz = 0;
  }

  return {
    quat: [qx, qy, qz, qw],
    rot: [rx, ry, rz],
  };
}

interface ShardBlueprint {
  half: 0 | 1;
  part: DualShardPair['part'];
  targetPos: [number, number, number];
  angle: number;
  tangent: [number, number, number];
  baseColor: [number, number, number];
  scaleFactor: number;
  widthRatio: number;
  scatterPos: [number, number, number];
  seedOffset: number;
}

function buildBlueprints(count: number): ShardBlueprint[] {
  const halfCount = Math.max(1, Math.ceil(count / 2));
  const leftList: ShardBlueprint[] = [];
  const rightList: ShardBlueprint[] = [];

  // =========================================================================
  // HALF 0 (САЙТЫ): WHITE WOLF + JET-BLACK 12-RAYED SUN + SILVER-BONE DRAGON
  // =========================================================================

  // 1) Pure Ivory-White Wolf Silhouette Fill (~40% of left shards)
  const targetYinFill = Math.max(10, Math.round(halfCount * 0.4));
  let yinFilled = 0;
  let seedIdx = 1;
  while (yinFilled < targetYinFill && seedIdx < 12000) {
    const x = (halton(seedIdx, 2) * 2 - 1) * MEDALLION_RADIUS;
    const y = (halton(seedIdx, 3) * 2 - 1) * MEDALLION_RADIUS;
    const zJit = (halton(seedIdx, 5) - 0.5) * 0.08;
    seedIdx++;

    const r = Math.hypot(x, y);
    if (r > MEDALLION_RADIUS - 0.03) continue;

    // Carve clean cutouts for Black Sun and Fierce Black Eye
    if (Math.hypot(x - SUN_CENTER[0], y - SUN_CENTER[1]) < 0.25) continue;
    if (Math.hypot(x - WHITE_EYE_CENTER[0], y - WHITE_EYE_CENTER[1]) < 0.13) continue;

    if (pointInPolygon(x, y, WHITE_WOLF_POLY)) {
      const ang = Math.atan2(y, x);
      const furSwirl = ang + 0.35;
      const div = closestWolfDivider(x, y);
      const isEdgeTooth = div.dist < 0.09;

      leftList.push({
        half: 0,
        part: 'yin_fill',
        targetPos: [x, y, 0.08 + zJit + (isEdgeTooth ? 0.04 : 0)],
        angle: ang,
        tangent: [
          isEdgeTooth ? div.tx : -Math.sin(furSwirl),
          isEdgeTooth ? div.ty : Math.cos(furSwirl),
          0.05,
        ],
        baseColor: isEdgeTooth ? [1.0, 1.0, 0.99] : [0.95, 0.95, 0.93],
        scaleFactor: (isEdgeTooth ? 0.88 : 1.12) + halton(seedIdx + 7, 7) * 0.34,
        widthRatio: isEdgeTooth ? 0.92 : 1.38,
        scatterPos: [
          x - 1.9 - halton(seedIdx, 5) * 1.4,
          y + (halton(seedIdx, 7) - 0.5) * 2.0,
          -2.4,
        ],
        seedOffset: ((seedIdx * GOLDEN_RATIO) % 1) * Math.PI * 2,
      });
      yinFilled++;
    }
  }

  // 2) Jet-Black Sun Core Disc + 12 Crisp Anchored Sun Rays + Black Wolf Eye
  const sunCoreCount = Math.max(10, Math.round(halfCount * 0.028));
  for (let sc = 0; sc < sunCoreCount; sc++) {
    const a = halton(sc + 1, 2) * Math.PI * 2;
    const rad = Math.sqrt(halton(sc + 5, 3)) * 0.22;
    const x = SUN_CENTER[0] + Math.cos(a) * rad;
    const y = SUN_CENTER[1] + Math.sin(a) * rad;
    leftList.push({
      half: 0,
      part: 'sun_ray',
      targetPos: [x, y, 0.2],
      angle: Math.atan2(y, x),
      tangent: [-Math.sin(a), Math.cos(a), 0.05],
      baseColor: [0.012, 0.013, 0.017],
      scaleFactor: 1.05,
      widthRatio: 1.15,
      scatterPos: [x - 2.0, y + 0.5, -2.2],
      seedOffset: ((sc * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  const rayCount = 12;
  for (let s = 0; s < rayCount; s++) {
    const a = (s / rayCount) * Math.PI * 2;
    // Place ray directly overlapping the Sun disc perimeter so rays stay rooted cleanly
    const x = SUN_CENTER[0] + Math.cos(a) * 0.31;
    const y = SUN_CENTER[1] + Math.sin(a) * 0.31;
    leftList.push({
      half: 0,
      part: 'sun_ray',
      targetPos: [x, y, 0.22],
      angle: Math.atan2(y, x),
      tangent: [Math.cos(a), Math.sin(a), 0.06],
      baseColor: [0.01, 0.012, 0.016],
      scaleFactor: 1.48,
      widthRatio: 0.56,
      scatterPos: [x - 2.1, y + 0.4, -2.2],
      seedOffset: ((s * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // Fierce Slanted Black Eye inside White Wolf
  const eyeShards = Math.max(3, Math.round(halfCount * 0.008));
  for (let e = 0; e < eyeShards; e++) {
    const t = eyeShards === 1 ? 0 : (e / (eyeShards - 1)) * 2 - 1;
    const x = WHITE_EYE_CENTER[0] + t * 0.08;
    const y = WHITE_EYE_CENTER[1] - t * 0.04;
    leftList.push({
      half: 0,
      part: 'sun_ray',
      targetPos: [x, y, 0.22],
      angle: Math.atan2(y, x),
      tangent: [0.9, -0.44, 0.06],
      baseColor: [0.01, 0.012, 0.016],
      scaleFactor: 0.92,
      widthRatio: 0.44,
      scatterPos: [x - 1.8, y + 0.6, -2.1],
      seedOffset: ((e * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // Continuous White/Slate Medallion Rim Arc (left exterior border)
  const leftRimCount = Math.max(10, Math.round(halfCount * 0.042));
  for (let lr = 0; lr < leftRimCount; lr++) {
    const u = lr / Math.max(1, leftRimCount - 1);
    const ang = lerp(0.56 * Math.PI, 1.36 * Math.PI, u);
    const x = Math.cos(ang) * MEDALLION_RADIUS;
    const y = Math.sin(ang) * MEDALLION_RADIUS;
    leftList.push({
      half: 0,
      part: 'yin_fill',
      targetPos: [x, y, 0.14],
      angle: ang,
      tangent: [-Math.sin(ang), Math.cos(ang), 0.04],
      baseColor: [0.95, 0.96, 0.98],
      scaleFactor: 1.08,
      widthRatio: 0.26,
      scatterPos: [x - 1.7, y, -2.2],
      seedOffset: ((lr * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 3) Left Silver-Bone Armored Dragon Body + Swept Crown Horns + 9 Hooked Spikes
  const leftDragonCount = Math.max(20, halfCount - leftList.length);
  const leftHornCount = Math.max(6, Math.round(leftDragonCount * 0.18));
  const leftSpikeClusters = 9;
  const leftSpikeShardsTotal = Math.min(
    Math.floor(leftDragonCount * 0.24),
    leftSpikeClusters * 3
  );
  const leftBodyCount = Math.max(8, leftDragonCount - leftHornCount - leftSpikeShardsTotal);

  // Swept-back twin Dragon Horns & flowing tendrils (tightened cleanly below navbar headroom)
  for (let h = 0; h < leftHornCount; h++) {
    const u = h / Math.max(1, leftHornCount - 1);
    const strand = h % 3;
    let x = 0;
    let y = 0;
    let tx = -0.94;
    let ty = 0.34;
    let sf = 1.0;

    if (strand === 0) {
      x = lerp(0.22, -1.48, u);
      y = 2.42 + Math.sin(u * Math.PI * 0.72) * 0.26 + u * 0.38;
      tx = -0.94;
      ty = 0.34;
      sf = lerp(1.24, 0.62, u);
    } else if (strand === 1) {
      x = lerp(0.14, -1.24, u);
      y = 2.26 + Math.sin(u * Math.PI * 0.8) * 0.2 + u * 0.26;
      tx = -0.95;
      ty = 0.28;
      sf = lerp(1.08, 0.56, u);
    } else {
      x = lerp(-0.16, -1.78, u);
      y = 2.1 + Math.sin(u * Math.PI * 2.2) * 0.1;
      tx = -0.98;
      ty = Math.cos(u * Math.PI * 2.2) * 0.24;
      sf = lerp(0.84, 0.48, u);
    }

    leftList.push({
      half: 0,
      part: 'dragon_body',
      targetPos: [x, y, 0.28 + (1 - u) * 0.12],
      angle: Math.atan2(y, x),
      tangent: [tx, ty, 0.08],
      baseColor: strand === 2 ? [0.76, 0.8, 0.86] : [0.92, 0.94, 0.97],
      scaleFactor: sf,
      widthRatio: strand === 2 ? 0.34 : 0.62,
      scatterPos: [x - 1.6, y + 0.9, -2.2],
      seedOffset: ((h * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // Coiled Left Armored Dragon Scales (layered dorsal ivory + belly charcoal-silver contrast)
  for (let b = 0; b < leftBodyCount; b++) {
    const u = b / Math.max(1, leftBodyCount - 1);
    const ang = lerp(0.56 * Math.PI, 1.52 * Math.PI, u);
    const band = (b % 3) - 1; // -1 inner belly, 0 mid ridge, +1 outer spine base
    const jitter = (halton(b + 31, 5) - 0.5) * 0.08;
    const baseR = 2.22 + band * 0.11 + jitter;
    const x = Math.cos(ang) * baseR;
    const y = Math.sin(ang) * baseR;
    const z = 0.14 + Math.sin(ang + 0.4) * 0.2 + (band === 0 ? 0.08 : 0);

    const col: [number, number, number] =
      band === 1
        ? [0.9, 0.92, 0.95]
        : band === 0
          ? [0.68, 0.72, 0.78]
          : [0.28, 0.31, 0.37];

    leftList.push({
      half: 0,
      part: 'dragon_body',
      targetPos: [x, y, z],
      angle: ang,
      tangent: [-Math.sin(ang), Math.cos(ang), 0.1],
      baseColor: col,
      scaleFactor: 0.96 + halton(b + 11, 7) * 0.3,
      widthRatio: 1.05,
      scatterPos: [
        x - 1.5 - halton(b + 9, 2) * 1.4,
        y + (halton(b + 13, 3) - 0.5) * 2.0,
        -2.2 - halton(b + 17, 5) * 1.1,
      ],
      seedOffset: ((b * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 9 Distinct Solid Hooked Dorsal Spikes along Left/Bottom Rim
  for (let sp = 0; sp < leftSpikeShardsTotal; sp++) {
    const clusterIdx = Math.floor(sp / 3);
    const sub = sp % 3;
    const tSpike = sub / 2; // 0 = broad base rooted in back, 1 = sharp curved claw tip
    const baseAng = lerp(0.62 * Math.PI, 1.46 * Math.PI, clusterIdx / (leftSpikeClusters - 1));
    const ang = baseAng + tSpike * 0.065;
    const baseR = lerp(2.38, 2.74, tSpike);
    const x = Math.cos(ang) * baseR;
    const y = Math.sin(ang) * baseR;
    const z = 0.2 + Math.sin(ang + 0.4) * 0.2;

    const tx = Math.cos(ang + 0.55);
    const ty = Math.sin(ang + 0.55);

    leftList.push({
      half: 0,
      part: 'dragon_spike',
      targetPos: [x, y, z],
      angle: ang,
      tangent: [tx, ty, 0.1],
      baseColor: [0.96, 0.97, 0.99],
      scaleFactor: lerp(1.38, 0.92, tSpike),
      widthRatio: lerp(0.95, 0.36, tSpike),
      scatterPos: [x - 1.8, y + (halton(sp + 5, 3) - 0.5) * 1.8, -2.1],
      seedOffset: ((sp * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // =========================================================================
  // HALF 1 (МАРКЕТИНГ): BLACK WOLF + RADIANT WHITE MOON + DRAGON HEAD & COIL
  // =========================================================================

  // 1) Deep Velvety Black Wolf Body Fill (~32% of right shards)
  const targetYangFill = Math.max(10, Math.round(halfCount * 0.32));
  let yangFilled = 0;
  let ySeed = 700;
  while (yangFilled < targetYangFill && ySeed < 14000) {
    const x = (halton(ySeed, 2) * 2 - 1) * MEDALLION_RADIUS;
    const y = (halton(ySeed, 3) * 2 - 1) * MEDALLION_RADIUS;
    const zJit = (halton(ySeed, 5) - 0.5) * 0.08;
    ySeed++;

    const r = Math.hypot(x, y);
    if (r > MEDALLION_RADIUS - 0.03) continue;

    if (Math.hypot(x - MOON_CENTER[0], y - MOON_CENTER[1]) < 0.26) continue;
    if (Math.hypot(x - BLACK_EYE_CENTER[0], y - BLACK_EYE_CENTER[1]) < 0.13) continue;

    if (!pointInPolygon(x, y, WHITE_WOLF_POLY)) {
      const ang = Math.atan2(y, x);
      const furSwirl = ang + 0.35;
      rightList.push({
        half: 1,
        part: 'yang_fill',
        targetPos: [x, y, 0.04 + zJit],
        angle: ang,
        tangent: [-Math.sin(furSwirl), Math.cos(furSwirl), -0.04],
        // True rich charcoal-black so the wolf reads unmistakably black against white wolf & silver contour
        baseColor: [0.024, 0.027, 0.035],
        scaleFactor: 1.12 + halton(ySeed + 3, 7) * 0.34,
        widthRatio: 1.4,
        scatterPos: [
          x + 1.9 + halton(ySeed, 5) * 1.4,
          y + (halton(ySeed, 7) - 0.5) * 2.0,
          -2.5,
        ],
        seedOffset: ((ySeed * GOLDEN_RATIO) % 1) * Math.PI * 2,
      });
      yangFilled++;
    }
  }

  // 2) Continuous Silver-White Outline Tracing the Black Wolf Jaw/Snout + Right Medallion Circle
  const dividerOutlineCount = Math.max(16, Math.round(halfCount * 0.085));
  for (let i = 0; i < dividerOutlineCount; i++) {
    const segFloat = (i / Math.max(1, dividerOutlineCount - 1)) * (WOLF_DIVIDER_SEGMENTS.length - 1);
    const idx = Math.min(WOLF_DIVIDER_SEGMENTS.length - 2, Math.floor(segFloat));
    const localT = segFloat - idx;
    const a = WOLF_DIVIDER_SEGMENTS[idx];
    const b = WOLF_DIVIDER_SEGMENTS[idx + 1];
    const x = lerp(a[0], b[0], localT);
    const y = lerp(a[1], b[1], localT);
    if (Math.hypot(x, y) > MEDALLION_RADIUS) continue;

    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dLen = Math.hypot(dx, dy) || 1;
    rightList.push({
      half: 1,
      part: 'yang_fill',
      targetPos: [x, y, 0.16],
      angle: Math.atan2(y, x),
      tangent: [dx / dLen, dy / dLen, 0.05],
      baseColor: [0.9, 0.93, 0.98],
      scaleFactor: 1.08,
      widthRatio: 0.24,
      scatterPos: [x + 1.8, y, -2.3],
      seedOffset: ((i * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  const rightRimCount = Math.max(12, Math.round(halfCount * 0.045));
  for (let rr = 0; rr < rightRimCount; rr++) {
    const u = rr / Math.max(1, rightRimCount - 1);
    const ang = lerp(0.56 * Math.PI, -0.66 * Math.PI, u);
    const x = Math.cos(ang) * MEDALLION_RADIUS;
    const y = Math.sin(ang) * MEDALLION_RADIUS;
    rightList.push({
      half: 1,
      part: 'yang_fill',
      targetPos: [x, y, 0.15],
      angle: ang,
      tangent: [-Math.sin(ang), Math.cos(ang), 0.04],
      baseColor: [0.88, 0.92, 0.97],
      scaleFactor: 1.1,
      widthRatio: 0.25,
      scatterPos: [x + 1.8, y, -2.3],
      seedOffset: ((rr * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 3) Radiant Pure-White Moon Orb + Glowing Silver Eye inside Black Wolf (~5% of right shards)
  const moonCount = Math.max(16, Math.round(halfCount * 0.045));
  for (let m = 0; m < moonCount; m++) {
    const a = halton(m + 1, 2) * Math.PI * 2;
    const rad = Math.sqrt(halton(m + 3, 3)) * 0.23;
    const x = MOON_CENTER[0] + Math.cos(a) * rad;
    const y = MOON_CENTER[1] + Math.sin(a) * rad;
    rightList.push({
      half: 1,
      part: 'moon_orb',
      targetPos: [x, y, 0.2],
      angle: Math.atan2(y, x),
      tangent: [-Math.sin(a), Math.cos(a), 0.08],
      baseColor: [1.0, 1.0, 1.0],
      scaleFactor: 0.92,
      widthRatio: 1.32,
      scatterPos: [x + 2.0, y - 0.4, -2.0],
      seedOffset: ((m * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  const blackEyeShards = Math.max(3, Math.round(halfCount * 0.008));
  for (let be = 0; be < blackEyeShards; be++) {
    const t = blackEyeShards === 1 ? 0 : (be / (blackEyeShards - 1)) * 2 - 1;
    const x = BLACK_EYE_CENTER[0] + t * 0.09;
    const y = BLACK_EYE_CENTER[1] + t * 0.04;
    rightList.push({
      half: 1,
      part: 'moon_orb',
      targetPos: [x, y, 0.22],
      angle: Math.atan2(y, x),
      tangent: [0.9, 0.42, 0.08],
      baseColor: [0.98, 0.99, 1.0],
      scaleFactor: 0.68,
      widthRatio: 0.46,
      scatterPos: [x + 1.8, y - 0.5, -2.1],
      seedOffset: ((be * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 4) Solid Sculpted Obsidian Dragon Head (Dense Cranium, Snout, Eye, Open Jaws, Fangs)
  const headCount = Math.max(30, Math.round(halfCount * 0.21));
  for (let h = 0; h < headCount; h++) {
    const u = h / Math.max(1, headCount - 1);
    let x = 0;
    let y = 0;
    let z = 0.28;
    let tx = 0.94;
    let ty = -0.32;
    let sf = 1.08;
    let wr = 1.02;
    let col: [number, number, number] = [0.15, 0.17, 0.22];

    if (u < 0.46) {
      // Dense armored upper skull & hooked nasal snout
      const sT = u / 0.46;
      const spread = (halton(h + 2, 3) - 0.5) * lerp(0.36, 0.14, sT);
      x = lerp(0.06, 1.52, sT) + spread * 0.12;
      y = 2.42 + Math.sin(sT * Math.PI * 0.9) * 0.22 - sT * 0.28 + spread;
      tx = 0.95;
      ty = -0.26;
      sf = lerp(1.26, 0.92, sT);
      wr = 1.06;
      const isBridgeHighlight = spread > 0.06 || sT > 0.84;
      col = isBridgeHighlight ? [0.84, 0.88, 0.94] : [0.14, 0.16, 0.22];
    } else if (u < 0.74) {
      // Solid hinged lower jaw snapping under coiled tail
      const jT = (u - 0.46) / 0.28;
      const spread = (halton(h + 7, 5) - 0.5) * 0.14;
      x = lerp(0.2, 1.32, jT);
      y = lerp(1.98, 1.54, jT) - Math.sin(jT * Math.PI) * 0.14 + spread;
      tx = 0.88;
      ty = -0.45;
      sf = 1.04;
      wr = 0.88;
      col = spread < -0.02 ? [0.78, 0.82, 0.9] : [0.12, 0.14, 0.19];
    } else if (u < 0.88) {
      // 6 Sharp Solid Ivory Fangs lining upper & lower jaws
      const fIdx = Math.floor(((u - 0.74) / 0.14) * 6);
      const isUpperFang = fIdx < 3;
      const slot = fIdx % 3;
      if (isUpperFang) {
        x = lerp(0.76, 1.38, slot / 2);
        y = lerp(2.14, 1.98, slot / 2);
        tx = 0.15;
        ty = -0.98;
      } else {
        x = lerp(0.68, 1.2, slot / 2);
        y = lerp(1.86, 1.72, slot / 2);
        tx = 0.18;
        ty = 0.98;
      }
      z = 0.38;
      sf = 1.05;
      wr = 0.44;
      col = [0.98, 0.98, 0.96];
    } else {
      // Glowing White Dragon Eye & Silver Brow Crest
      const eT = (u - 0.88) / 0.12;
      if (eT < 0.38) {
        x = 0.62 + (eT - 0.19) * 0.16;
        y = 2.4;
        z = 0.44;
        tx = 0.96;
        ty = -0.2;
        sf = 0.92;
        wr = 0.46;
        col = [1.0, 1.0, 1.0];
      } else {
        const crT = (eT - 0.38) / 0.62;
        x = lerp(0.56, 0.04, crT);
        y = lerp(2.6, 2.8, crT);
        z = 0.34;
        tx = -0.88;
        ty = 0.45;
        sf = 1.08;
        wr = 0.68;
        col = [0.86, 0.9, 0.96];
      }
    }

    rightList.push({
      half: 1,
      part: 'dragon_head',
      targetPos: [x, y, z],
      angle: Math.atan2(y, x),
      tangent: [tx, ty, 0.12],
      baseColor: col,
      scaleFactor: sf,
      widthRatio: wr,
      scatterPos: [x + 1.8 + halton(h + 5, 2) * 1.3, y + 1.0, -2.1],
      seedOffset: ((h * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 5) Right/Bottom Dark Obsidian Dragon Coil + 8 Hooked Silver Spikes
  const rightDragonCount = Math.max(18, halfCount - rightList.length);
  const rightSpikeClusters = 8;
  const rightSpikeShardsTotal = Math.min(
    Math.floor(rightDragonCount * 0.24),
    rightSpikeClusters * 3
  );
  const rightBodyCount = Math.max(8, rightDragonCount - rightSpikeShardsTotal);

  for (let rb = 0; rb < rightBodyCount; rb++) {
    const u = rb / Math.max(1, rightBodyCount - 1);
    const ang = lerp(0.28 * Math.PI, -0.48 * Math.PI, u);
    const taper = u < 0.2 ? lerp(0.32, 1.0, u / 0.2) : 1.0;
    const band = (rb % 3) - 1;
    const jitter = (halton(rb + 19, 5) - 0.5) * 0.07;
    const baseR = 2.22 + band * 0.11 * taper + jitter;

    const x = Math.cos(ang) * baseR;
    const y = Math.sin(ang) * baseR;
    const z = 0.14 + Math.sin(ang + 0.4) * 0.2 + (band === 0 ? 0.08 : 0);

    const col: [number, number, number] =
      band === 1
        ? [0.64, 0.68, 0.76]
        : band === 0
          ? [0.14, 0.16, 0.21]
          : [0.06, 0.07, 0.1];

    rightList.push({
      half: 1,
      part: 'dragon_body',
      targetPos: [x, y, z],
      angle: ang,
      tangent: [-Math.sin(ang), Math.cos(ang), -0.08],
      baseColor: col,
      scaleFactor: 0.98 * (0.64 + 0.36 * taper),
      widthRatio: 1.05,
      scatterPos: [
        x + 1.5 + halton(rb + 7, 2) * 1.4,
        y + (halton(rb + 11, 3) - 0.5) * 2.0,
        -2.2 - halton(rb + 15, 5) * 1.1,
      ],
      seedOffset: ((rb * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 8 Distinct Solid Hooked Dorsal Spikes along Right Outer Coil
  for (let rs = 0; rs < rightSpikeShardsTotal; rs++) {
    const clusterIdx = Math.floor(rs / 3);
    const sub = rs % 3;
    const tSpike = sub / 2;
    const baseAng = lerp(0.12 * Math.PI, -0.44 * Math.PI, clusterIdx / (rightSpikeClusters - 1));
    const ang = baseAng + tSpike * 0.065;
    const baseR = lerp(2.38, 2.74, tSpike);
    const x = Math.cos(ang) * baseR;
    const y = Math.sin(ang) * baseR;
    const z = 0.2 + Math.sin(ang + 0.4) * 0.2;

    const tx = Math.cos(ang + 0.55);
    const ty = Math.sin(ang + 0.55);

    rightList.push({
      half: 1,
      part: 'dragon_spike',
      targetPos: [x, y, z],
      angle: ang,
      tangent: [tx, ty, 0.1],
      baseColor: [0.88, 0.91, 0.96],
      scaleFactor: lerp(1.36, 0.9, tSpike),
      widthRatio: lerp(0.92, 0.36, tSpike),
      scatterPos: [x + 1.8, y + (halton(rs + 5, 3) - 0.5) * 1.8, -2.1],
      seedOffset: ((rs * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  const result: ShardBlueprint[] = [];
  const maxLen = Math.max(leftList.length, rightList.length);
  for (let k = 0; k < maxLen && result.length < count; k++) {
    if (k < leftList.length) result.push(leftList[k]);
    if (result.length < count && k < rightList.length) result.push(rightList[k]);
  }
  return result;
}

function evaluateEmblemShard(
  bp: ShardBlueprint,
  morph: number,
  elapsed: number,
  pointerX: number,
  pointerY: number,
  pullEnergy: number,
  portalProgress = 0,
  leftReveal?: number,
  rightReveal?: number,
  scrollDissolve = 0
): InterpolatedShard {
  const m = smoothstep(morph);
  const p = clamp(portalProgress, 0, 1);

  // Stage 1 (0.00 .. 0.28): both halves unite smoothly into complete Ouroboros + Yin-Yang medallion
  // Stage 2 (0.28 .. 0.68): outer Dragon (head, body, spikes) orbits clockwise a full 360° back to origin
  // Stage 3 (0.68 .. 1.00): gate opens radially like camera iris & lets camera fly through
  const unionT = smoothstep(p / 0.28);
  const orbitRaw = clamp((p - 0.28) / 0.4, 0, 1);
  const orbitEased =
    orbitRaw * orbitRaw * orbitRaw * (orbitRaw * (orbitRaw * 6 - 15) + 10);
  const openRaw = clamp((p - 0.68) / 0.32, 0, 1);
  const openT = openRaw * openRaw * (2.2 - 1.2 * openRaw);

  const rawHalfReveal =
    bp.half === 0
      ? leftReveal !== undefined
        ? clamp(leftReveal, 0, 1)
        : clamp(1 - m, 0, 1)
      : rightReveal !== undefined
        ? clamp(rightReveal, 0, 1)
        : clamp(m, 0, 1);

  const reveal = lerp(rawHalfReveal, 1, unionT);
  const easedReveal = smoothstep(reveal);
  const scatterT = 1 - easedReveal;

  // Ultra-subtle suspended micro-breath when assembled (zero continuous spin)
  const microBreath = Math.sin(elapsed * 0.7 + bp.seedOffset) * 0.014 * easedReveal;

  let px = lerp(bp.scatterPos[0], bp.targetPos[0], easedReveal);
  let py = lerp(bp.scatterPos[1], bp.targetPos[1], easedReveal);
  let pz = lerp(bp.scatterPos[2], bp.targetPos[2], easedReveal) + microBreath;

  // Scroll-driven particle dissolution ONLY when user did NOT click a direction portal
  const dissolveSuppressed = clamp(p * 4, 0, 1);
  const dissolveRaw = clamp(scrollDissolve, 0, 1) * (1 - dissolveSuppressed);
  const radNorm = clamp(Math.hypot(bp.targetPos[0], bp.targetPos[1]) / 2.8, 0, 1);
  const phaseBias = (bp.seedOffset / (Math.PI * 2)) * 0.34 + (1 - radNorm) * 0.14;
  const localDissolve = smoothstep((dissolveRaw - phaseBias * 0.55) / (1 - 0.55 * 0.48));

  // Subtle horizontal alignment toward hovered word, locking smoothly back to center on union
  const hoverOffsetX = (bp.half === 0 ? -0.26 : 0.26) * (1 - unionT) * easedReveal;
  px += hoverOffsetX;

  // Stage 2: Clockwise 360° 3D orbit of the Dragon Ouroboros ring back to its starting spot
  const isDragonShard =
    bp.part === 'dragon_body' ||
    bp.part === 'dragon_spike' ||
    bp.part === 'dragon_head';
  const orbitAngle = isDragonShard ? -orbitEased * Math.PI * 2 : 0;
  const cosO = Math.cos(orbitAngle);
  const sinO = Math.sin(orbitAngle);

  if (orbitAngle !== 0) {
    const ox = px * cosO - py * sinO;
    const oy = px * sinO + py * cosO;
    px = ox;
    py = oy;
    pz += Math.sin(orbitEased * Math.PI * 2 + bp.angle) * 0.24 * (1 - openT);
  }

  // Apply organic 3D vortex & upward particle scatter during scroll dissolution
  if (localDissolve > 0.0001) {
    const dEase = localDissolve * localDissolve * (1.6 - 0.6 * localDissolve);
    const seedA = bp.seedOffset;
    const seedB = (bp.seedOffset * 1.6180339) % (Math.PI * 2);
    const driftSpeed = 1.9 + (Math.sin(seedA * 3.0) * 0.5 + 0.5) * 2.8;
    const preLen = Math.hypot(px, py) || 0.01;
    const dirX = px / preLen;
    const dirY = py / preLen;
    const swirlX = -dirY * Math.sin(dEase * 2.4 + seedA) * 1.4;
    const swirlY = dirX * Math.cos(dEase * 2.2 + seedB) * 1.15;

    px += (dirX * driftSpeed + swirlX + Math.cos(seedA * 2.0) * 0.9) * dEase;
    py += (dirY * driftSpeed * 0.78 + 1.55 + swirlY) * dEase;
    pz += (Math.sin(seedB * 2.0) * 2.5 + 0.95) * dEase;
  }

  // Stage 3: Radial portal iris expansion once dragon head completes its full circle
  const radialLen = Math.hypot(px, py) || 0.01;
  const rxOut = px / radialLen;
  const ryOut = py / radialLen;
  const radialGrow = lerp(1.0, RING_PORTAL_RADIUS / RING_BASE_RADIUS, openT);
  px = px * radialGrow + rxOut * openT * 2.1;
  py = py * radialGrow + ryOut * openT * 2.1;
  pz += openT * 1.9;

  // Subtle cursor wake & drag pull
  const cursorWorldX = pointerX * 3.8;
  const cursorWorldY = -pointerY * 2.1;
  const dx = px - cursorWorldX;
  const dy = py - cursorWorldY;
  const distSq = dx * dx + dy * dy;
  const wake = distSq < 1.8 ? (1 - distSq / 1.8) * 0.08 * easedReveal * (1 - openT) : 0;
  const dist = Math.sqrt(distSq) || 1;
  px += (dx / dist) * wake + rxOut * clamp(pullEnergy, 0, 1.5) * 0.24 * easedReveal;
  py += (dy / dist) * wake + ryOut * clamp(pullEnergy, 0, 1.5) * 0.24 * easedReveal;

  // Gently recess behind center headline without washing out White vs Black wolf contrast
  const inHeadlineBand = Math.max(0, 1 - Math.abs(py) / 0.4) * (1 - unionT) * (1 - localDissolve);
  if (pz > -0.25) {
    pz -= inHeadlineBand * 0.24;
  }
  const textDim = 1 - inHeadlineBand * 0.14;

  // Rotate tangent alongside clockwise orbit so dragon head and scales continuously track the ring
  const baseTx = bp.tangent[0];
  const baseTy = bp.tangent[1];
  let tx = orbitAngle !== 0 ? baseTx * cosO - baseTy * sinO : baseTx;
  let ty = orbitAngle !== 0 ? baseTx * sinO + baseTy * cosO : baseTy;
  let tz = bp.tangent[2] + openT * 0.35;
  const tLen = Math.hypot(tx, ty, tz) || 1;
  tx /= tLen;
  ty /= tLen;
  tz /= tLen;

  let nx = rxOut;
  let ny = ryOut;
  let nz = 0.22 + openT * 0.9;

  if (localDissolve > 0.0001) {
    const spin = localDissolve * (2.8 + (bp.seedOffset % 2.1));
    const sC = Math.cos(spin);
    const sS = Math.sin(spin);
    const rtx = tx * sC - tz * sS;
    const rtz = tx * sS + tz * sC;
    tx = rtx;
    tz = rtz;
    const rnx = nx * sC - ny * sS;
    const rny = nx * sS + ny * sC;
    nx = rnx;
    ny = rny;
  }

  const dotNT = nx * tx + ny * ty + nz * tz;
  nx -= dotNT * tx;
  ny -= dotNT * ty;
  nz -= dotNT * tz;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  nx /= nLen;
  ny /= nLen;
  nz /= nLen;

  const bx = ty * nz - tz * ny;
  const by = tz * nx - tx * nz;
  const bz = tx * ny - ty * nx;

  const { quat, rot } = basisToQuatAndEuler(tx, ty, tz, nx, ny, nz, bx, by, bz);

  // Zero scale when inactive (no hover / no activity => model completely invisible)
  const gateUnlockFlash = Math.exp(-Math.pow((p - 0.68) / 0.07, 2));
  const basePlate =
    0.112 * bp.scaleFactor * (1 + gateUnlockFlash * 0.14 + openT * 0.16);
  const particleShrink = 1 - Math.pow(localDissolve, 1.35);
  const particleAspect = lerp(bp.widthRatio, 2.25, localDissolve);
  const particleDepth = lerp(0.85, 2.0, localDissolve);
  const finalS = basePlate * easedReveal * particleShrink;
  const scale: [number, number, number] = [
    finalS,
    finalS * particleAspect,
    finalS * particleDepth,
  ];

  const lockGlint =
    gateUnlockFlash * (0.5 + 0.5 * Math.cos(bp.angle * 2 - p * Math.PI * 4));
  const dissolveGlint = Math.sin(localDissolve * Math.PI) * 0.28;
  const lumBoost = (0.45 + 0.55 * easedReveal) * textDim * (1 - scatterT * 0.55);

  return {
    pos: [px, py, pz],
    rot,
    quat,
    scale,
    color: [
      bp.baseColor[0] * lumBoost + lockGlint * 0.5 + dissolveGlint * 0.36,
      bp.baseColor[1] * lumBoost + lockGlint * 0.54 + dissolveGlint * 0.48,
      bp.baseColor[2] * lumBoost + lockGlint * 0.62 + dissolveGlint * 0.7,
    ],
  };
}

export function generateDualSculpturePairs(count = SHARD_COUNT): DualShardPair[] {
  const blueprints = buildBlueprints(count);

  return blueprints.map((bp, i) => {
    const atSites = evaluateEmblemShard(bp, 0, 0, 0, 0, 0, 0, 1, 0);
    const atMkt = evaluateEmblemShard(bp, 1, 0, 0, 0, 0, 0, 0, 1);

    return {
      index: i,
      ...bp,
      sites: {
        pos: atSites.pos,
        rot: atSites.rot,
        scale: atSites.scale,
        color: atSites.color,
      },
      marketing: {
        pos: atMkt.pos,
        rot: atMkt.rot,
        scale: atMkt.scale,
        color: atMkt.color,
      },
    };
  });
}

export function evaluateShardTransform(
  pair: DualShardPair,
  morph: number,
  elapsed: number,
  pointerX: number,
  pointerY: number,
  pullEnergy: number,
  portalProgress = 0,
  leftReveal?: number,
  rightReveal?: number,
  scrollDissolve = 0
): InterpolatedShard {
  return evaluateEmblemShard(
    pair,
    morph,
    elapsed,
    pointerX,
    pointerY,
    pullEnergy,
    portalProgress,
    leftReveal,
    rightReveal,
    scrollDissolve
  );
}
