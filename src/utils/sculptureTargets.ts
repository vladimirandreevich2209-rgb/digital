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

export const SHARD_COUNT = 780;
export const RING_BASE_RADIUS = 2.45;
export const RING_PORTAL_RADIUS = 7.6;

const GOLDEN_RATIO = 0.6180339887498949;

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

// Tilted Yin-Yang S-curve with pointed snout jutting right (white) & jaw snapping left (black)
function yinYangSeparatorX(y: number): number {
  const normY = clamp(y / 1.76, -1, 1);
  const sCurve = 0.64 * Math.sin(normY * Math.PI * 0.9) + 0.15 * normY;
  const snoutPush = Math.exp(-Math.pow((y - 0.34) / 0.28, 2)) * 0.58;
  const jawNotch = Math.exp(-Math.pow((y + 0.2) / 0.2, 2)) * -0.34;
  return sCurve + snoutPush + jawNotch;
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

  // --- HALF 0 (САЙТЫ): BRIGHT WHITE YIN WOLF + BLACK SUN WITH RAYS + LEFT DRAGON COIL & HORNS ---
  // 1) Pure Ivory-White Yin Interior (~50% of left shards)
  let seedIdx = 1;
  let yinFilled = 0;
  const targetYinFill = Math.round(halfCount * 0.5);
  while (yinFilled < targetYinFill && seedIdx < 7000) {
    const x = (halton(seedIdx, 2) * 2 - 1) * 1.8;
    const y = (halton(seedIdx, 3) * 2 - 1) * 1.8;
    const zJit = (halton(seedIdx, 5) - 0.5) * 0.14;
    seedIdx++;

    const r = Math.hypot(x, y);
    if (r > 1.76) continue;

    // Exclude dark Sun disk hole at (-0.84, 0.34)
    const distSun = Math.hypot(x + 0.84, y - 0.34);
    if (distSun < 0.29) continue;

    if (x < yinYangSeparatorX(y)) {
      const ang = Math.atan2(y, x);
      const tx = -Math.sin(ang);
      const ty = Math.cos(ang);

      leftList.push({
        half: 0,
        part: 'yin_fill',
        targetPos: [x, y, 0.08 + zJit],
        angle: ang,
        tangent: [tx, ty, 0.06],
        baseColor: [0.92, 0.92, 0.9], // Warm stone-white (#F5F4F0 palette)
        scaleFactor: 1.05 + halton(seedIdx + 7, 7) * 0.42,
        widthRatio: 1.45, // broader mosaic tiles so the white Yin silhouette reads solidly
        scatterPos: [
          x - 1.8 - halton(seedIdx, 5) * 1.5,
          y + (halton(seedIdx, 7) - 0.5) * 2.1,
          -2.4,
        ],
        seedOffset: ((seedIdx * GOLDEN_RATIO) % 1) * Math.PI * 2,
      });
      yinFilled++;
    }
  }

  // 2) Spiked Sun Ring framing the black Sun disk inside White Yin (~16 shards)
  const sunRays = Math.max(12, Math.round(halfCount * 0.05));
  for (let s = 0; s < sunRays; s++) {
    const a = (s / sunRays) * Math.PI * 2;
    const dist = 0.33 + (s % 2) * 0.06;
    const x = -0.84 + Math.cos(a) * dist;
    const y = 0.34 + Math.sin(a) * dist;
    leftList.push({
      half: 0,
      part: 'sun_ray',
      targetPos: [x, y, 0.22],
      angle: Math.atan2(y, x),
      tangent: [Math.cos(a), Math.sin(a), 0.12],
      baseColor: [0.05, 0.055, 0.065], // jet-black sun spikes contrasting starkly against white Yin
      scaleFactor: 0.72,
      widthRatio: 0.85,
      scatterPos: [x - 2.0, y + 0.5, -2.2],
      seedOffset: ((s * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 3) Left Armored Dragon Body + Swept-Back Crown Horns + Dorsal Spikes
  const leftDragonCount = Math.max(20, halfCount - leftList.length);
  for (let d = 0; d < leftDragonCount; d++) {
    const u = d / Math.max(1, leftDragonCount - 1);
    const isHorn = u < 0.22;
    const isSpike = !isHorn && d % 3 === 0;

    let x = 0;
    let y = 0;
    let z = 0;
    let tx = 0;
    let ty = 0;
    let ang = 0;
    let sf = 0.95;
    let wr = 0.95;
    let col: [number, number, number] = [0.68, 0.72, 0.78];

    if (isHorn) {
      // Swept-back upper dragon horns & flowing mane trailing top-left
      const hT = u / 0.22;
      const spread = (halton(d + 10, 3) - 0.5) * (0.22 * (1 - hT * 0.65));
      x = lerp(0.28, -1.48, hT) + spread * 0.22;
      y = 2.42 + Math.sin(hT * Math.PI * 0.78) * 0.36 + hT * 0.44 + spread;
      z = 0.24 + (1 - hT) * 0.16;
      ang = Math.atan2(y, x);
      tx = -0.94;
      ty = 0.34;
      sf = lerp(1.18, 0.66, hT);
      wr = 0.82;
      col = [0.84, 0.86, 0.9];
    } else {
      const bodyT = (u - 0.22) / 0.78;
      ang = lerp(0.48 * Math.PI, 1.54 * Math.PI, bodyT);
      const radialBand = (halton(d + 31, 5) - 0.5) * 0.3;
      const baseR = isSpike ? 2.62 + (d % 2) * 0.16 : 2.3 + radialBand;
      x = Math.cos(ang) * baseR;
      y = Math.sin(ang) * baseR;
      z = 0.16 + Math.sin(ang + 0.4) * 0.22 + (isSpike ? 0.1 : 0);
      if (isSpike) {
        tx = Math.cos(ang - 0.5);
        ty = Math.sin(ang - 0.5);
        sf = 1.05 + halton(d + 5, 3) * 0.35;
        wr = 0.75;
        col = [0.94, 0.95, 0.98];
      } else {
        tx = -Math.sin(ang);
        ty = Math.cos(ang);
        sf = 0.92 + halton(d + 11, 7) * 0.4;
        wr = 1.08;
        col = [0.64, 0.68, 0.74];
      }
    }

    leftList.push({
      half: 0,
      part: isSpike ? 'dragon_spike' : 'dragon_body',
      targetPos: [x, y, z],
      angle: ang,
      tangent: [tx, ty, 0.12],
      baseColor: col,
      scaleFactor: sf,
      widthRatio: wr,
      scatterPos: [
        x - 1.5 - halton(d + 9, 2) * 1.4,
        y + (halton(d + 13, 3) - 0.5) * 2.0,
        -2.2 - halton(d + 17, 5) * 1.1,
      ],
      seedOffset: ((d * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // --- HALF 1 (МАРКЕТИНГ): DEEP BLACK YANG + LUMINOUS MOON ORB + DRAGON HEAD & RIGHT COIL ---
  // 1) Dark Black Yang Silhouette with sharp rim contour (~42% of right shards)
  let yangFilled = 0;
  const targetYangFill = Math.round(halfCount * 0.42);
  let ySeed = 700;
  while (yangFilled < targetYangFill && ySeed < 9000) {
    const x = (halton(ySeed, 2) * 2 - 1) * 1.8;
    const y = (halton(ySeed, 3) * 2 - 1) * 1.8;
    const zJit = (halton(ySeed, 5) - 0.5) * 0.14;
    ySeed++;

    const r = Math.hypot(x, y);
    if (r > 1.76) continue;

    const distMoon = Math.hypot(x - 0.82, y + 0.34);
    if (distMoon < 0.26) continue;

    if (x >= yinYangSeparatorX(y)) {
      const edgeProx = Math.max(0, 1 - Math.abs(x - yinYangSeparatorX(y)) / 0.16);
      const rimProx = Math.max(0, 1 - Math.abs(r - 1.72) / 0.16);
      const contour = Math.max(edgeProx, rimProx);
      const ang = Math.atan2(y, x);
      const tx = -Math.sin(ang);
      const ty = Math.cos(ang);

      // Deep matte black obsidian fill inside, crisp silver-cobalt outline on boundary & rim
      const lum = contour > 0.35 ? lerp(0.16, 0.52, contour) : 0.045;
      rightList.push({
        half: 1,
        part: 'yang_fill',
        targetPos: [x, y, -0.02 + zJit + contour * 0.08],
        angle: ang,
        tangent: [tx, ty, -0.06],
        baseColor: [lum * 0.92, lum * 0.98, lum * 1.15],
        scaleFactor: 1.02 + halton(ySeed + 3, 7) * 0.38,
        widthRatio: 1.45,
        scatterPos: [
          x + 1.8 + halton(ySeed, 5) * 1.5,
          y + (halton(ySeed, 7) - 0.5) * 2.1,
          -2.5,
        ],
        seedOffset: ((ySeed * GOLDEN_RATIO) % 1) * Math.PI * 2,
      });
      yangFilled++;
    }
  }

  // 2) Luminous Pure-White Moon Orb at (+0.82, -0.34) (~22 shards)
  const moonCount = Math.max(18, Math.round(halfCount * 0.06));
  for (let m = 0; m < moonCount; m++) {
    const a = halton(m + 1, 2) * Math.PI * 2;
    const rad = Math.sqrt(halton(m + 3, 3)) * 0.23;
    const x = 0.82 + Math.cos(a) * rad;
    const y = -0.34 + Math.sin(a) * rad;
    rightList.push({
      half: 1,
      part: 'moon_orb',
      targetPos: [x, y, 0.22],
      angle: Math.atan2(y, x),
      tangent: [-Math.sin(a), Math.cos(a), 0.1],
      baseColor: [0.98, 0.99, 1.0],
      scaleFactor: 0.78,
      widthRatio: 1.35,
      scatterPos: [x + 2.0, y - 0.4, -2.0],
      seedOffset: ((m * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 3) Sculpted Dragon Head (Upper Snout, Piercing Eye, Fangs, Open Lower Jaw) (~86 shards)
  const headCount = Math.max(54, Math.round(halfCount * 0.23));
  for (let h = 0; h < headCount; h++) {
    const u = h / Math.max(1, headCount - 1);
    let x = 0;
    let y = 0;
    let z = 0.28;
    let tx = 0.9;
    let ty = -0.3;
    let sf = 0.92;
    let wr = 0.92;
    let col: [number, number, number] = [0.58, 0.64, 0.74];

    if (u < 0.5) {
      // Upper cranium & arched dragon snout biting down-right toward tail
      const sT = u / 0.5;
      const thickness = (halton(h + 2, 3) - 0.5) * lerp(0.44, 0.16, sT);
      x = lerp(0.08, 1.46, sT) + thickness * 0.15;
      y = 2.44 + Math.sin(sT * Math.PI * 0.95) * 0.26 - sT * 0.22 + thickness;
      tx = 0.95;
      ty = -0.28;
      sf = lerp(1.08, 0.74, sT);
      col = sT > 0.76 ? [0.95, 0.97, 1.0] : [0.56, 0.62, 0.74];
    } else if (u < 0.82) {
      // Lower open jaw & fangs biting under tail
      const jT = (u - 0.5) / 0.32;
      const thickness = (halton(h + 7, 5) - 0.5) * 0.18;
      x = lerp(0.32, 1.28, jT);
      y = lerp(2.04, 1.68, jT) - Math.sin(jT * Math.PI) * 0.22 + thickness;
      tx = 0.88;
      ty = -0.45;
      sf = 0.8;
      col = jT > 0.64 ? [0.92, 0.94, 0.98] : [0.46, 0.52, 0.64];
    } else {
      // Glowing dragon eye & crest ridges above eye
      const eT = (u - 0.82) / 0.18;
      if (eT < 0.38) {
        x = 0.74 + (eT - 0.19) * 0.18;
        y = 2.38;
        z = 0.42;
        tx = 0.96;
        ty = -0.2;
        sf = 0.7;
        col = [1.0, 1.0, 1.0];
      } else {
        const crT = (eT - 0.38) / 0.62;
        x = lerp(0.55, -0.04, crT);
        y = lerp(2.64, 2.92, crT);
        z = 0.32;
        tx = -0.88;
        ty = 0.45;
        sf = 0.88;
        col = [0.74, 0.8, 0.9];
      }
    }

    rightList.push({
      half: 1,
      part: 'dragon_head',
      targetPos: [x, y, z],
      angle: Math.atan2(y, x),
      tangent: [tx, ty, 0.16],
      baseColor: col,
      scaleFactor: sf,
      widthRatio: wr,
      scatterPos: [x + 1.8 + halton(h + 5, 2) * 1.3, y + 1.0, -2.1],
      seedOffset: ((h * GOLDEN_RATIO) % 1) * Math.PI * 2,
    });
  }

  // 4) Right/Bottom Coiled Dragon Body + Curved Outer Spikes
  const rightBodyCount = Math.max(20, halfCount - rightList.length);
  for (let rb = 0; rb < rightBodyCount; rb++) {
    const u = rb / Math.max(1, rightBodyCount - 1);
    const isSpike = rb % 3 === 0;
    const ang = lerp(0.28 * Math.PI, -0.5 * Math.PI, u);
    const taper = u < 0.2 ? lerp(0.42, 1.0, u / 0.2) : 1.0;
    const radialBand = (halton(rb + 19, 5) - 0.5) * 0.28 * taper;
    const baseR = isSpike ? 2.56 + (rb % 2) * 0.16 : 2.3 + radialBand;

    const x = Math.cos(ang) * baseR;
    const y = Math.sin(ang) * baseR;
    const z = 0.14 + Math.sin(ang + 0.4) * 0.22 + (isSpike ? 0.1 : 0);

    const tx = isSpike ? Math.cos(ang - 0.45) : -Math.sin(ang);
    const ty = isSpike ? Math.sin(ang - 0.45) : Math.cos(ang);

    rightList.push({
      half: 1,
      part: isSpike ? 'dragon_spike' : 'dragon_body',
      targetPos: [x, y, z],
      angle: ang,
      tangent: [tx, ty, -0.1],
      baseColor: isSpike ? [0.76, 0.82, 0.92] : [0.38, 0.44, 0.54],
      scaleFactor: (isSpike ? 1.0 : 0.92) * (0.65 + 0.35 * taper),
      widthRatio: isSpike ? 0.75 : 1.06,
      scatterPos: [
        x + 1.5 + halton(rb + 7, 2) * 1.4,
        y + (halton(rb + 11, 3) - 0.5) * 2.0,
        -2.2 - halton(rb + 15, 5) * 1.1,
      ],
      seedOffset: ((rb * GOLDEN_RATIO) % 1) * Math.PI * 2,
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
  rightReveal?: number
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
  const microBreath = Math.sin(elapsed * 0.7 + bp.seedOffset) * 0.016 * easedReveal;

  let px = lerp(bp.scatterPos[0], bp.targetPos[0], easedReveal);
  let py = lerp(bp.scatterPos[1], bp.targetPos[1], easedReveal);
  let pz = lerp(bp.scatterPos[2], bp.targetPos[2], easedReveal) + microBreath;

  // Subtle horizontal alignment toward hovered word, locking smoothly back to center on union
  const hoverOffsetX = (bp.half === 0 ? -0.3 : 0.3) * (1 - unionT) * easedReveal;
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
    // Slight sculptural Z-wave as dragon glides around the Yin-Yang core
    pz += Math.sin(orbitEased * Math.PI * 2 + bp.angle) * 0.24 * (1 - openT);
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
  const wake = distSq < 1.8 ? (1 - distSq / 1.8) * 0.1 * easedReveal * (1 - openT) : 0;
  const dist = Math.sqrt(distSq) || 1;
  px += (dx / dist) * wake + rxOut * clamp(pullEnergy, 0, 1.5) * 0.24 * easedReveal;
  py += (dy / dist) * wake + ryOut * clamp(pullEnergy, 0, 1.5) * 0.24 * easedReveal;

  // Keep white САЙТЫ / МАРКЕТИНГ typography readable without erasing the Yin-Yang silhouette
  const inHeadlineBand = Math.max(0, 1 - Math.abs(py) / 0.44) * (1 - unionT);
  if (pz > -0.35) {
    pz -= inHeadlineBand * 0.42;
  }
  const textDim = 1 - inHeadlineBand * 0.32;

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
    0.132 * bp.scaleFactor * (1 + gateUnlockFlash * 0.14 + openT * 0.16);
  const finalS = basePlate * easedReveal;
  const scale: [number, number, number] = [
    finalS,
    finalS * bp.widthRatio,
    finalS * 0.85,
  ];

  const lockGlint =
    gateUnlockFlash * (0.5 + 0.5 * Math.cos(bp.angle * 2 - p * Math.PI * 4));
  const lumBoost = (0.4 + 0.6 * easedReveal) * textDim * (1 - scatterT * 0.6);

  return {
    pos: [px, py, pz],
    rot,
    quat,
    scale,
    color: [
      bp.baseColor[0] * lumBoost + lockGlint * 0.52,
      bp.baseColor[1] * lumBoost + lockGlint * 0.56,
      bp.baseColor[2] * lumBoost + lockGlint * 0.64,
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
  rightReveal?: number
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
    rightReveal
  );
}
