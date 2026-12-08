export type ParticleAnchorVariant =
  | 'hero'
  | 'packages'
  | 'standards'
  | 'cases'
  | 'faq'
  | 'process'
  | 'stack'
  | 'lead'
  | 'footer';

export type SurfaceTone = 'dark' | 'light';

export interface AnchorLayoutSpec {
  variant: ParticleAnchorVariant;
  tone: SurfaceTone;
  /** Desktop horizontal center ratio in viewport [0..1] */
  desktopXRatio: number;
  /** Mobile (<768px) horizontal center ratio */
  mobileXRatio: number;
  /** Vertical offset inside the host section's visual stage [0..1 of capped height] */
  stageYRatio: number;
  /** Desktop radius scale factor */
  scaleFactor: number;
}

export interface ParticleTarget3D {
  /** Normalized offset [-1.2 .. 1.2] around shape center */
  nx: number;
  ny: number;
  nz: number;
  /** Local polygon / particle base tilt in radians (used for Sites low-poly facets) */
  rotZ: number;
  scale: number;
}

export interface MeasuredAnchorRect {
  variant: ParticleAnchorVariant;
  tone: SurfaceTone;
  top: number;
  height: number;
  anchorScreenX: number;
  anchorScreenY: number;
  anchorDocY: number;
  radiusPx: number;
}

export interface ParticleSeed {
  id: number;
  scatterAngle: number;
  scatterRadius: number;
  scatterZ: number;
  swirlSign: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  size: number;
  shade: number;
  isCyan: boolean;
}

export interface ParticleTimelineSegment {
  fromIndex: number;
  toIndex: number;
  /** Eased morph factor [0..1] from anchor `fromIndex` to `toIndex` */
  morphT: number;
  /** Peak dispersion envelope [0..1], 0 at rest, 1 at mid-scroll */
  burst: number;
}

export const SITES_PARTICLE_COUNT = 190;
export const MARKETING_PARTICLE_COUNT = 230;

export const SEMANTIC_SHAPE_META: Record<
  'sites' | 'marketing',
  Record<ParticleAnchorVariant, string>
> = {
  sites: {
    hero: 'geodesic-sphere',
    packages: 'three-tier-pillars',
    standards: 'shield-152fz',
    cases: 'browser-frames-cascade',
    faq: 'question-mark-3d',
    process: 'eight-step-staircase',
    stack: 'three-layer-stack',
    lead: 'precision-funnel-reticle',
    footer: 'ekg-pulse-wave',
  },
  marketing: {
    hero: 'spiral-galaxy-traffic',
    packages: 'triad-orbital-rings',
    standards: 'calltracking-oscilloscope',
    cases: 'romi-growth-curve',
    faq: 'starlight-question-mark',
    process: 'eight-node-campaign-path',
    stack: 'conversion-funnel-3d',
    lead: 'lead-radar-beacon',
    footer: 'cosmic-pulse-ekg',
  },
};

export const ANCHOR_LAYOUTS: Record<ParticleAnchorVariant, AnchorLayoutSpec> = {
  hero: { variant: 'hero', tone: 'dark', desktopXRatio: 0.74, mobileXRatio: 0.56, stageYRatio: 0.44, scaleFactor: 1.05 },
  packages: { variant: 'packages', tone: 'light', desktopXRatio: 0.78, mobileXRatio: 0.68, stageYRatio: 0.19, scaleFactor: 0.76 },
  standards: { variant: 'standards', tone: 'light', desktopXRatio: 0.8, mobileXRatio: 0.7, stageYRatio: 0.19, scaleFactor: 0.76 },
  cases: { variant: 'cases', tone: 'light', desktopXRatio: 0.78, mobileXRatio: 0.7, stageYRatio: 0.16, scaleFactor: 0.78 },
  faq: { variant: 'faq', tone: 'light', desktopXRatio: 0.21, mobileXRatio: 0.68, stageYRatio: 0.57, scaleFactor: 0.78 },
  process: { variant: 'process', tone: 'dark', desktopXRatio: 0.81, mobileXRatio: 0.7, stageYRatio: 0.15, scaleFactor: 0.78 },
  stack: { variant: 'stack', tone: 'dark', desktopXRatio: 0.78, mobileXRatio: 0.68, stageYRatio: 0.24, scaleFactor: 0.78 },
  lead: { variant: 'lead', tone: 'light', desktopXRatio: 0.26, mobileXRatio: 0.68, stageYRatio: 0.52, scaleFactor: 0.78 },
  footer: { variant: 'footer', tone: 'dark', desktopXRatio: 0.64, mobileXRatio: 0.62, stageYRatio: 0.3, scaleFactor: 0.88 },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tilt3D(
  x: number,
  y: number,
  z: number,
  yawRad: number,
  pitchRad: number
): { nx: number; ny: number; nz: number } {
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  const rx = x * cy + z * sy;
  const rz0 = -x * sy + z * cy;
  const ry = y * cp - rz0 * sp;
  const rz = y * sp + rz0 * cp;
  return { nx: rx, ny: ry, nz: rz };
}

function sampleRectPerimeter(
  u: number,
  halfW: number,
  halfH: number
): { x: number; y: number } {
  const perim = 4 * (halfW + halfH);
  let d = ((u % 1) + 1) % 1 * perim;
  if (d < 2 * halfW) {
    return { x: -halfW + d, y: -halfH };
  }
  d -= 2 * halfW;
  if (d < 2 * halfH) {
    return { x: halfW, y: -halfH + d };
  }
  d -= 2 * halfH;
  if (d < 2 * halfW) {
    return { x: halfW - d, y: halfH };
  }
  d -= 2 * halfW;
  return { x: -halfW, y: halfH - d };
}

function sampleEkgWaveY(xNorm: number): number {
  // Smooth sharp Pulse heartbeat signature centered around x = 0
  if (xNorm < -0.52) return 0.04;
  if (xNorm < -0.34) {
    const p = (xNorm + 0.52) / 0.18;
    return 0.04 - Math.sin(p * Math.PI) * 0.14;
  }
  if (xNorm < -0.22) return 0.04;
  if (xNorm < -0.14) {
    const p = (xNorm + 0.22) / 0.08;
    return 0.04 + p * 0.22;
  }
  if (xNorm < 0.0) {
    const p = (xNorm + 0.14) / 0.14;
    return 0.26 - p * 1.08; // sharp upward systolic spike to -0.82
  }
  if (xNorm < 0.12) {
    const p = xNorm / 0.12;
    return -0.82 + p * 1.44; // down to +0.62
  }
  if (xNorm < 0.22) {
    const p = (xNorm - 0.12) / 0.1;
    return 0.62 - p * 0.58; // return to baseline 0.04
  }
  if (xNorm < 0.34) return 0.04;
  if (xNorm < 0.54) {
    const p = (xNorm - 0.34) / 0.2;
    return 0.04 - Math.sin(p * Math.PI) * 0.2;
  }
  return 0.04;
}

export function buildParticleSeeds(count: number, seedOffset = 101): ParticleSeed[] {
  const rng = mulberry32(seedOffset);
  const seeds: ParticleSeed[] = [];
  for (let i = 0; i < count; i++) {
    seeds.push({
      id: i,
      scatterAngle: rng() * Math.PI * 2,
      scatterRadius: 0.45 + rng() * 1.15,
      scatterZ: (rng() - 0.5) * 2.2,
      swirlSign: i % 2 === 0 ? 1 : -1,
      spinX: (rng() - 0.5) * Math.PI * 3.4,
      spinY: (rng() - 0.5) * Math.PI * 3.4,
      spinZ: (rng() - 0.5) * Math.PI * 4.2,
      size: 0.68 + rng() * 0.8,
      shade: rng(),
      isCyan: i % 4 === 0,
    });
  }
  return seeds;
}

/**
 * Generates deterministic, screen-semantic 3D low-poly formations for the Sites hub:
 * - hero: Geodesic Sphere (fast digital web architecture)
 * - packages: 3 Stepped Modular Pillars (3 site tiers: Vizitka -> Landing -> B2B)
 * - standards: Faceted 3D Shield (152-FZ RKN compliance armor)
 * - cases: Cascade of 3 Floating 3D Browser Frames (real launched projects)
 * - faq: Sculptural 3D Question Mark '?' (pre-launch questions)
 * - process: 8-Step Ascending Architectural Staircase (8 creation stages)
 * - stack: 3 Floating Isometric Tech Stack Layers (UI / Frontend / RF Server)
 * - lead: Precision Concentric Funnel & Target (module selection / calculator)
 * - footer: 3D Heartbeat EKG Pulse Wave ('ПУЛЬС' brand signature)
 */
export function buildSitesShapeTargets(
  variant: ParticleAnchorVariant,
  count: number
): ParticleTarget3D[] {
  const rng = mulberry32(variant.length * 977 + count * 13 + variant.charCodeAt(0) * 31);
  const pts: ParticleTarget3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    let nx = 0;
    let ny = 0;
    let nz = 0;
    let scale = 0.8 + rng() * 0.4;
    let rotZ = rng() * Math.PI * 2;

    if (variant === 'hero') {
      // Geodesic hollow 3D sphere
      const y = 1 - 2 * t;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * goldenAngle;
      nx = Math.cos(theta) * rAtY;
      ny = y;
      nz = Math.sin(theta) * rAtY;
      rotZ = Math.atan2(ny, nx) + Math.PI * 0.5;
    } else if (variant === 'packages') {
      // 3 Stepped Architectural Pillars (Vizitka < Landing < B2B Portal)
      const col = i % 3;
      const colCenters = [-0.62, 0.0, 0.62];
      const topYs = [0.14, -0.2, -0.56];
      const bottomY = 0.56;
      const cx = colCenters[col];
      const topY = topYs[col];
      const boxW = 0.36;
      const boxD = 0.36;
      const localY = topY + rng() * (bottomY - topY);
      const faceChoice = i % 4;
      let px = 0;
      let pz = 0;
      if (faceChoice === 0) {
        px = (rng() - 0.5) * boxW;
        pz = boxD * 0.5;
      } else if (faceChoice === 1) {
        px = boxW * 0.5;
        pz = (rng() - 0.5) * boxD;
      } else if (faceChoice === 2) {
        px = (rng() - 0.5) * boxW;
        pz = -boxD * 0.5;
      } else {
        // Crisp cap on top
        px = (rng() - 0.5) * boxW;
        pz = (rng() - 0.5) * boxD;
      }
      const p3 = tilt3D(cx + px, faceChoice === 3 ? topY : localY, pz, 0.38, 0.26);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      rotZ = 0;
    } else if (variant === 'standards') {
      // 3D Faceted Crest Shield (152-FZ Protection)
      const h = rng(); // 0 = top rim, 1 = bottom tip
      const halfWidthAtY =
        h < 0.38 ? 0.84 : Math.max(0.03, 0.84 * Math.pow(1 - (h - 0.38) / 0.62, 0.72));
      const y = -0.84 + h * 1.72;
      const onBorder = i % 5 === 0 || i % 5 === 1;
      const sign = i % 2 === 0 ? 1 : -1;
      const x = onBorder
        ? sign * halfWidthAtY * (0.94 + rng() * 0.06)
        : (rng() * 2 - 1) * halfWidthAtY * 0.9;
      // Convex armor bevel along center spine
      const spineDepth = (1 - Math.min(1, Math.abs(x) / Math.max(0.08, halfWidthAtY))) * 0.36;
      const p3 = tilt3D(x, y, spineDepth - 0.1, -0.26, 0.12);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      rotZ = Math.atan2(y, x);
    } else if (variant === 'cases') {
      // Cascade of 3 Floating 3D Browser Screens
      const card = i % 3;
      const offsets = [
        { ox: -0.34, oy: -0.26, oz: -0.36 },
        { ox: 0.0, oy: 0.0, oz: 0.0 },
        { ox: 0.34, oy: 0.26, oz: 0.36 },
      ];
      const o = offsets[card];
      const perimSample = sampleRectPerimeter(rng(), 0.56, 0.36);
      const isHeaderBar = i % 9 === 0;
      const lx = isHeaderBar ? (rng() - 0.5) * 1.06 : perimSample.x;
      const ly = isHeaderBar ? -0.22 : perimSample.y;
      const p3 = tilt3D(o.ox + lx, o.oy + ly, o.oz, 0.36, -0.2);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      rotZ = 0.18;
    } else if (variant === 'faq') {
      // Sculptural 3D Question Mark '?'
      let qx = 0;
      let qy = 0;
      let qz = (rng() - 0.5) * 0.16;
      if (i < count * 0.56) {
        // Upper hook sweep: -1.1pi -> +0.42pi
        const p = i / (count * 0.56);
        const ang = -Math.PI * 1.12 + p * Math.PI * 1.52;
        const r = 0.42 + (rng() - 0.5) * 0.1;
        qx = Math.cos(ang) * r;
        qy = -0.36 + Math.sin(ang) * r;
      } else if (i < count * 0.78) {
        // Connecting stem down toward dot
        const p = (i - count * 0.56) / (count * 0.22);
        qx = (1 - p) * 0.12 + (rng() - 0.5) * 0.09;
        qy = 0.06 + p * 0.34;
      } else {
        // Spherical dot at base
        const p = (i - count * 0.78) / (count * 0.22);
        const yS = 1 - 2 * p;
        const rAtY = Math.sqrt(Math.max(0, 1 - yS * yS));
        const th = i * goldenAngle;
        qx = Math.cos(th) * rAtY * 0.14;
        qy = 0.72 + yS * 0.14;
        qz = Math.sin(th) * rAtY * 0.14;
      }
      const p3 = tilt3D(qx, qy, qz, 0.25, -0.1);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      scale = 0.85;
    } else if (variant === 'process') {
      // 8-Step Ascending Architectural Staircase (01..08)
      const steps = 8;
      const stepIdx = i % steps;
      const stepNorm = stepIdx / (steps - 1);
      const treadW = 0.24;
      const sx = -0.82 + stepNorm * 1.56 + (rng() - 0.5) * treadW;
      const sy = 0.72 - stepNorm * 1.44 + (rng() < 0.35 ? rng() * 0.16 : (rng() - 0.5) * 0.05);
      const sz = (rng() - 0.5) * 0.34;
      const p3 = tilt3D(sx, sy, sz, -0.32, 0.22);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      rotZ = 0;
    } else if (variant === 'stack') {
      // 3 Floating Isometric Tech Stack Layers (UX / Frontend / RF Server)
      const layer = i % 3;
      const layerY = (layer - 1) * 0.54;
      const u = (rng() - 0.5) * 1.18;
      const v = (rng() - 0.5) * 1.18;
      const p3 = tilt3D(u, layerY, v, 0.72, 0.42);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      rotZ = 0.72;
    } else if (variant === 'lead') {
      // Precision Reticle + Converging Calculator Funnel
      if (i < count * 0.45) {
        const th = (i / (count * 0.45)) * Math.PI * 2;
        const r = 0.86 + (rng() - 0.5) * 0.08;
        nx = Math.cos(th) * r;
        ny = Math.sin(th) * r;
        nz = (rng() - 0.5) * 0.16;
        rotZ = th;
      } else {
        const h = Math.pow((i - count * 0.45) / (count * 0.55), 0.75);
        const th = i * goldenAngle * 1.5;
        const r = 0.1 + (1 - h) * 0.72;
        const p3 = tilt3D(Math.cos(th) * r, (h - 0.48) * 1.25, Math.sin(th) * r, 0.22, 0.32);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
        rotZ = th;
      }
    } else {
      // footer: 3D EKG Heartbeat Pulse Wave ('ПУЛЬС')
      const x = -1.04 + t * 2.08;
      const y = sampleEkgWaveY(x) + (rng() - 0.5) * 0.07;
      const z = (rng() - 0.5) * 0.34;
      const p3 = tilt3D(x, y, z, -0.18, 0.16);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
      rotZ = 0;
    }

    pts.push({ nx, ny, nz, rotZ, scale });
  }

  return pts;
}

/**
 * Generates deterministic, screen-semantic cosmic formations for the Marketing hub:
 * - hero: Dual-Arm Spiral Galaxy (traffic magnetism)
 * - packages: Triad of Linked Orbital Systems (Direct + Maps + FarPost/Calls)
 * - standards: Audio Oscilloscope Equalizer Wave (+7 423 Calltracking REC)
 * - cases: Ascending Exponential Growth Curve + Arrowhead (4.8x ROMI)
 * - faq: Glowing Starlight Question Mark '?' (pre-launch questions)
 * - process: 8-Node Ascending Campaign Path (8 marketing steps)
 * - stack: 3D Gravitational Conversion Funnel (traffic -> deal)
 * - lead: Concentric Lead Radar Beacon (diagnostic capture)
 * - footer: Cosmic Heartbeat EKG Pulse ('ПУЛЬС')
 */
export function buildMarketingShapeTargets(
  variant: ParticleAnchorVariant,
  count: number
): ParticleTarget3D[] {
  const rng = mulberry32(variant.length * 1307 + count * 29 + variant.charCodeAt(0) * 17);
  const pts: ParticleTarget3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    let nx = 0;
    let ny = 0;
    let nz = 0;
    let scale = 0.78 + rng() * 0.6;
    let rotZ = 0;

    if (variant === 'hero') {
      // Double-Arm Spiral Galaxy
      const arm = i % 2;
      const armT = Math.pow(t, 0.82);
      const radius = 0.08 + armT * 1.05;
      const theta = arm * Math.PI + armT * Math.PI * 3.1 + (rng() - 0.5) * 0.34;
      const rawX = Math.cos(theta) * radius;
      const rawY = Math.sin(theta) * radius * 0.72;
      nx = rawX * 0.94 - rawY * 0.26;
      ny = rawX * 0.26 + rawY * 0.94;
      nz = (rng() - 0.5) * 0.32 * (1 - armT * 0.5);
      rotZ = theta + Math.PI * 0.5;
    } else if (variant === 'packages') {
      // Triad of 3 Linked Orbital Systems (MKT 01 Direct, MKT 02 Maps, MKT 03 FarPost+Calls)
      const orbIdx = i % 3;
      const centers = [
        { cx: -0.58, cy: 0.28 },
        { cx: 0.0, cy: -0.44 },
        { cx: 0.58, cy: 0.28 },
      ];
      const c = centers[orbIdx];
      const isCore = i % 7 === 0;
      const r = isCore ? rng() * 0.1 : 0.34 + (rng() - 0.5) * 0.06;
      const th = (i / count) * Math.PI * 6 + rng() * 0.22;
      const lx = c.cx + Math.cos(th) * r;
      const ly = c.cy + Math.sin(th) * r * 0.68;
      const lz = Math.sin(th) * 0.28;
      const p3 = tilt3D(lx, ly, lz, 0.2, -0.15);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (variant === 'standards') {
      // Calltracking Audio Oscilloscope Equalizer (13 crisp harmonic vertical voice columns)
      const bars = 13;
      const bar = i % bars;
      const heights = [0.22, 0.54, 0.34, 0.84, 0.56, 0.34, 0.96, 0.62, 0.88, 0.42, 0.7, 0.32, 0.5];
      const bx = -0.88 + (bar / (bars - 1)) * 1.76 + (rng() - 0.5) * 0.014;
      const maxH = heights[bar] * 0.86;
      const slot = Math.floor(i / bars) / Math.max(1, Math.floor(count / bars) - 1);
      const by = (slot * 2 - 1) * maxH + (rng() - 0.5) * 0.03;
      const bz = (rng() - 0.5) * 0.14;
      const p3 = tilt3D(bx, by, bz, -0.18, 0.08);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (variant === 'cases') {
      // Exponential Growth Trajectory + Arrowhead (ROMI 4.8x skyrocket)
      if (i < count * 0.72) {
        const u = i / (count * 0.72);
        const gx = -0.9 + u * 1.68;
        const gy = 0.72 - Math.pow(u, 1.65) * 1.38 + (rng() - 0.5) * 0.12;
        const gz = (rng() - 0.5) * 0.25;
        const p3 = tilt3D(gx, gy, gz, 0.16, -0.12);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      } else if (i < count * 0.88) {
        // Arrowhead chevrons around (0.78, -0.66)
        const side = i % 2 === 0 ? 1 : -1;
        const k = rng() * 0.34;
        const ax = side === 1 ? 0.78 - k * 0.92 : 0.78 - k * 0.35;
        const ay = side === 1 ? -0.66 + k * 0.14 : -0.66 + k * 0.86;
        const p3 = tilt3D(ax, ay, (rng() - 0.5) * 0.14, 0.16, -0.12);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      } else {
        // Soft baseline reference axis
        const u = rng();
        nx = -0.9 + u * 1.75;
        ny = 0.76 + (rng() - 0.5) * 0.04;
        nz = -0.12;
      }
    } else if (variant === 'faq') {
      // Cosmic Starlight Question Mark '?'
      let qx = 0;
      let qy = 0;
      let qz = (rng() - 0.5) * 0.18;
      if (i < count * 0.58) {
        const p = i / (count * 0.58);
        const ang = -Math.PI * 1.12 + p * Math.PI * 1.52;
        const r = 0.42 + (rng() - 0.5) * 0.09;
        qx = Math.cos(ang) * r;
        qy = -0.36 + Math.sin(ang) * r;
      } else if (i < count * 0.78) {
        const p = (i - count * 0.58) / (count * 0.2);
        qx = (1 - p) * 0.12 + (rng() - 0.5) * 0.08;
        qy = 0.06 + p * 0.34;
      } else {
        const p = (i - count * 0.78) / (count * 0.22);
        const th = p * Math.PI * 2 * 3;
        const rad = Math.sqrt(rng()) * 0.15;
        qx = Math.cos(th) * rad;
        qy = 0.72 + Math.sin(th) * rad;
        qz = Math.cos(th) * 0.12;
      }
      const p3 = tilt3D(qx, qy, qz, 0.22, -0.1);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (variant === 'process') {
      // 8-Node Ascending Campaign Path (8 marketing checkpoints)
      const nodes = 8;
      const nIdx = i % nodes;
      const frac = nIdx / (nodes - 1);
      const cx = -0.82 + frac * 1.64;
      const cy = 0.68 - frac * 1.36 + Math.sin(frac * Math.PI * 2) * 0.14;
      const isBridge = i % 5 === 0 && nIdx < nodes - 1;
      let px = cx;
      let py = cy;
      if (isBridge) {
        const b = rng();
        const nextFrac = (nIdx + 1) / (nodes - 1);
        const nx2 = -0.82 + nextFrac * 1.64;
        const ny2 = 0.68 - nextFrac * 1.36 + Math.sin(nextFrac * Math.PI * 2) * 0.14;
        px = cx + (nx2 - cx) * b;
        py = cy + (ny2 - cy) * b;
      } else {
        const rad = Math.sqrt(rng()) * 0.12;
        const th = i * goldenAngle;
        px += Math.cos(th) * rad;
        py += Math.sin(th) * rad;
      }
      const p3 = tilt3D(px, py, (rng() - 0.5) * 0.22, 0.2, 0.1);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (variant === 'stack') {
      // 3D Gravitational Conversion Funnel (wide top -> tight closed-deal core)
      const depthT = t;
      const r = 0.14 + Math.pow(1 - depthT, 0.9) * 0.84;
      const th = depthT * Math.PI * 9 + (rng() - 0.5) * 0.3;
      const fx = Math.cos(th) * r;
      const fz = Math.sin(th) * r;
      const fy = -0.76 + depthT * 1.52;
      const p3 = tilt3D(fx, fy, fz, 0.15, 0.34);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (variant === 'lead') {
      // Concentric Radar Beacon + Radial Sweep Ray
      if (i < count * 0.78) {
        const ring = i % 3;
        const r = (0.3 + ring * 0.3) + (rng() - 0.5) * 0.04;
        const th = (i / count) * Math.PI * 8 + rng() * 0.1;
        nx = Math.cos(th) * r;
        ny = Math.sin(th) * r * 0.86;
        nz = (ring - 1) * 0.16;
      } else {
        // Sweep ray at 32 deg + central beacon
        const dist = rng() * 0.9;
        nx = Math.cos(-0.56) * dist;
        ny = Math.sin(-0.56) * dist * 0.86;
        nz = 0.12;
      }
    } else {
      // footer: Cosmic Heartbeat EKG Pulse ('ПУЛЬС')
      const x = -1.04 + t * 2.08;
      const y = sampleEkgWaveY(x) + (rng() - 0.5) * 0.07;
      const z = (rng() - 0.5) * 0.28;
      const p3 = tilt3D(x, y, z, -0.18, 0.14);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    }

    pts.push({ nx, ny, nz, rotZ, scale });
  }

  return pts;
}

export function smoothstep01(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/**
 * Computes which pair of ordered anchor screens `[fromIndex, toIndex]` frames the current
 * `focusDocY` scroll line, with a comfortable reading dwell plateau at both ends (`dwell`).
 */
export function computeContinuousParticleTimeline(
  focusDocY: number,
  anchorDocYs: number[],
  dwell = 0.16
): ParticleTimelineSegment {
  if (anchorDocYs.length <= 1) {
    return { fromIndex: 0, toIndex: 0, morphT: 0, burst: 0 };
  }

  if (focusDocY <= anchorDocYs[0]) {
    return { fromIndex: 0, toIndex: 0, morphT: 0, burst: 0 };
  }

  const last = anchorDocYs.length - 1;
  if (focusDocY >= anchorDocYs[last]) {
    return { fromIndex: last, toIndex: last, morphT: 0, burst: 0 };
  }

  for (let i = 0; i < last; i++) {
    const startY = anchorDocYs[i];
    const endY = anchorDocYs[i + 1];
    if (focusDocY >= startY && focusDocY <= endY) {
      const span = Math.max(1, endY - startY);
      const raw = (focusDocY - startY) / span;
      if (raw <= dwell) {
        return { fromIndex: i, toIndex: i + 1, morphT: 0, burst: 0 };
      }
      if (raw >= 1 - dwell) {
        return { fromIndex: i, toIndex: i + 1, morphT: 1, burst: 0 };
      }
      const morphT = smoothstep01((raw - dwell) / Math.max(0.01, 1 - 2 * dwell));
      const burst = Number(Math.pow(Math.sin(Math.PI * morphT), 0.9).toFixed(4));
      return { fromIndex: i, toIndex: i + 1, morphT, burst };
    }
  }

  return { fromIndex: last, toIndex: last, morphT: 0, burst: 0 };
}

/**
 * Resolves whether a given viewport Y coordinate sits over a 'dark' or 'light' surface band.
 */
export function resolveToneAtScreenY(
  screenY: number,
  bandZones: { top: number; bottom: number; tone: SurfaceTone }[]
): SurfaceTone {
  for (let i = 0; i < bandZones.length; i++) {
    const zone = bandZones[i];
    if (screenY >= zone.top && screenY <= zone.bottom) {
      return zone.tone;
    }
  }
  return 'dark';
}
