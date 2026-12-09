import {
  buildParticleSeeds,
  type ParticleSeed,
  type ParticleTarget3D,
  type SurfaceTone,
} from './directionParticleEngine';

export type OverviewAnchorVariant =
  | 'hero-handoff'
  | 'manifesto'
  | 'capabilities'
  | 'cases-gallery'
  | 'services'
  | 'lead'
  | 'footer';

export type CapabilityCodeKey =
  | '(001)'
  | '(002)'
  | '(003)'
  | '(004)'
  | '(005)'
  | '(006)';

export type OverviewShapeKey =
  | 'hero-handoff'
  | 'manifesto'
  | 'cap-001'
  | 'cap-002'
  | 'cap-003'
  | 'cap-004'
  | 'cap-005'
  | 'cap-006'
  | 'cases-gallery'
  | 'services'
  | 'lead'
  | 'footer';

export interface OverviewAnchorSpec {
  variant: OverviewAnchorVariant;
  tone: SurfaceTone;
  desktopXRatio: number;
  mobileXRatio: number;
  stageYRatio: number;
  scaleFactor: number;
}

export interface ConfiguratorReactionPayload {
  channelsCount: number;
  marketingShare: number; // [0..1]
  nonce: number;
}

export const OVERVIEW_PARTICLE_COUNT = 210;

export const OVERVIEW_ANCHOR_LAYOUTS: Record<
  OverviewAnchorVariant,
  OverviewAnchorSpec
> = {
  'hero-handoff': {
    variant: 'hero-handoff',
    tone: 'dark',
    desktopXRatio: 0.5,
    mobileXRatio: 0.5,
    stageYRatio: 0.64,
    scaleFactor: 1.08,
  },
  manifesto: {
    variant: 'manifesto',
    tone: 'light',
    desktopXRatio: 0.84,
    mobileXRatio: 0.68,
    stageYRatio: 0.22,
    scaleFactor: 0.74,
  },
  capabilities: {
    variant: 'capabilities',
    tone: 'light',
    desktopXRatio: 0.16,
    mobileXRatio: 0.68,
    stageYRatio: 0.72,
    scaleFactor: 0.58,
  },
  'cases-gallery': {
    variant: 'cases-gallery',
    tone: 'light',
    desktopXRatio: 0.82,
    mobileXRatio: 0.68,
    stageYRatio: 0.14,
    scaleFactor: 0.72,
  },
  services: {
    variant: 'services',
    tone: 'dark',
    desktopXRatio: 0.78,
    mobileXRatio: 0.68,
    stageYRatio: 0.18,
    scaleFactor: 0.8,
  },
  lead: {
    variant: 'lead',
    tone: 'light',
    desktopXRatio: 0.5,
    mobileXRatio: 0.72,
    stageYRatio: 0.14,
    scaleFactor: 0.54,
  },
  footer: {
    variant: 'footer',
    tone: 'dark',
    desktopXRatio: 0.64,
    mobileXRatio: 0.62,
    stageYRatio: 0.54,
    scaleFactor: 0.78,
  },
};

const CAPABILITY_MAP: Record<CapabilityCodeKey, OverviewShapeKey> = {
  '(001)': 'cap-001',
  '(002)': 'cap-002',
  '(003)': 'cap-003',
  '(004)': 'cap-004',
  '(005)': 'cap-005',
  '(006)': 'cap-006',
};

export function capabilityCodeToShape(code: string): OverviewShapeKey {
  if (code in CAPABILITY_MAP) {
    return CAPABILITY_MAP[code as CapabilityCodeKey];
  }
  return 'cap-001';
}

// Lightweight SSR-safe event bus so React UI hovers/clicks animate the Canvas with 0 re-renders
type CapListener = (shapeKey: OverviewShapeKey) => void;
type CfgListener = (payload: ConfiguratorReactionPayload) => void;

const capListeners = new Set<CapListener>();
const cfgListeners = new Set<CfgListener>();

export function subscribeOverviewCapability(fn: CapListener): () => void {
  capListeners.add(fn);
  return () => capListeners.delete(fn);
}

export function emitOverviewCapabilityHover(code: string): void {
  const key = capabilityCodeToShape(code);
  capListeners.forEach((fn) => fn(key));
}

export function subscribeConfiguratorReaction(fn: CfgListener): () => void {
  cfgListeners.add(fn);
  return () => cfgListeners.delete(fn);
}

export function emitConfiguratorReaction(
  channelsCount: number,
  marketingShare: number,
  nonce: number
): void {
  cfgListeners.forEach((fn) =>
    fn({ channelsCount, marketingShare, nonce })
  );
}

export function buildOverviewParticleSeeds(
  count = OVERVIEW_PARTICLE_COUNT
): (ParticleSeed & { kind: 'facet' | 'star' })[] {
  return buildParticleSeeds(count, 613).map((s, idx) => ({
    ...s,
    kind: idx % 2 === 0 ? 'facet' : 'star',
  }));
}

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

function sampleEkgWaveY(xNorm: number): number {
  if (xNorm < -0.52) return 0.04;
  if (xNorm < -0.34) return 0.04 - Math.sin(((xNorm + 0.52) / 0.18) * Math.PI) * 0.14;
  if (xNorm < -0.22) return 0.04;
  if (xNorm < -0.14) return 0.04 + ((xNorm + 0.22) / 0.08) * 0.22;
  if (xNorm < 0.0) return 0.26 - ((xNorm + 0.14) / 0.14) * 1.08;
  if (xNorm < 0.12) return -0.82 + (xNorm / 0.12) * 1.44;
  if (xNorm < 0.22) return 0.62 - ((xNorm - 0.12) / 0.1) * 0.58;
  if (xNorm < 0.34) return 0.04;
  if (xNorm < 0.54) return 0.04 - Math.sin(((xNorm - 0.34) / 0.2) * Math.PI) * 0.2;
  return 0.04;
}

/**
 * Generates deterministic 3D hybrid particle targets for every anchor & interactive state
 * on the central Overview page.
 */
export function buildOverviewShapeTargets(
  shapeKey: OverviewShapeKey,
  count = OVERVIEW_PARTICLE_COUNT
): ParticleTarget3D[] {
  const rng = mulberry32(
    shapeKey.length * 1499 + count * 19 + shapeKey.charCodeAt(shapeKey.length - 1) * 41
  );
  const pts: ParticleTarget3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const isFacet = i % 2 === 0;
    let nx = 0;
    let ny = 0;
    let nz = 0;
    let rotZ = rng() * Math.PI * 2;
    let scale = 0.82 + rng() * 0.42;

    if (shapeKey === 'hero-handoff') {
      // Emerging split halo matching HeroPulseSphere left facets + right cosmic vortex
      const y = 1 - 2 * t;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * goldenAngle;
      nx = Math.cos(th) * rAtY * 0.92;
      ny = y * 0.85;
      nz = Math.sin(th) * rAtY * 0.92;
    } else if (shapeKey === 'manifesto') {
      // DNA / Infinity ∞ Interweave: Code facets + Marketing stars
      const th = t * Math.PI * 2;
      const strandOffset = isFacet ? 0.08 : -0.08;
      const denom = 1 + Math.sin(th) * Math.sin(th);
      const lx = (1.02 * Math.cos(th)) / denom;
      const ly = (0.88 * Math.sin(th) * Math.cos(th)) / denom + strandOffset;
      const lz = Math.sin(th * 2 + (isFacet ? 0 : Math.PI)) * 0.36;
      const p3 = tilt3D(lx, ly, lz, 0.22, -0.14);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (shapeKey === 'cap-001') {
      // (001) Fast Static Zero-CDN -> Geodesic Hyper-Sphere Crystal
      const y = 1 - 2 * t;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * goldenAngle;
      nx = Math.cos(th) * rAtY * 0.94;
      ny = y * 0.94;
      nz = Math.sin(th) * rAtY * 0.94;
    } else if (shapeKey === 'cap-002') {
      // (002) Compliance 152-FZ Shield
      const h = rng();
      const halfW =
        h < 0.38 ? 0.82 : Math.max(0.03, 0.82 * Math.pow(1 - (h - 0.38) / 0.62, 0.72));
      const y = -0.8 + h * 1.64;
      const onRim = i % 4 === 0 || i % 4 === 1;
      const sign = i % 2 === 0 ? 1 : -1;
      const x = onRim ? sign * halfW * (0.94 + rng() * 0.06) : (rng() * 2 - 1) * halfW * 0.88;
      const depth = (1 - Math.min(1, Math.abs(x) / Math.max(0.08, halfW))) * 0.32;
      const p3 = tilt3D(x, y, depth - 0.08, -0.24, 0.12);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (shapeKey === 'cap-003') {
      // (003) GEO / AEO Neural AI Graph (Octahedral hub + radiating satellite nodes)
      if (i < count * 0.4) {
        const y = 1 - 2 * (i / (count * 0.4));
        const r = Math.sqrt(Math.max(0, 1 - y * y)) * 0.34;
        const th = i * goldenAngle;
        nx = Math.cos(th) * r;
        ny = y * 0.34;
        nz = Math.sin(th) * r;
      } else {
        const satIdx = i % 6;
        const angle = (satIdx / 6) * Math.PI * 2;
        const isRay = i % 3 === 0;
        const dist = isRay ? 0.32 + rng() * 0.56 : 0.86 + (rng() - 0.5) * 0.1;
        const p3 = tilt3D(
          Math.cos(angle) * dist,
          Math.sin(angle) * dist * 0.82,
          Math.sin(satIdx * 1.7) * 0.35,
          0.26,
          0.22
        );
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      }
    } else if (shapeKey === 'cap-004') {
      // (004) Direct / 2GIS Maps / FarPost -> 3D Map Pin + Ground Radar Ring
      if (i < count * 0.34) {
        const ringR = 0.72 + (rng() - 0.5) * 0.06;
        const th = (i / (count * 0.34)) * Math.PI * 2;
        const p3 = tilt3D(Math.cos(th) * ringR, 0.66, Math.sin(th) * ringR, 0.2, 0.42);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      } else if (i < count * 0.76) {
        // Pin head ring/sphere centered at (0, -0.25)
        const headT = (i - count * 0.34) / (count * 0.42);
        const ang = headT * Math.PI * 2 * 3;
        const r = 0.22 + (i % 2 === 0 ? 0.22 : 0.05);
        const p3 = tilt3D(Math.cos(ang) * r, -0.24 + Math.sin(ang) * r, (rng() - 0.5) * 0.16, 0.22, -0.08);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      } else {
        // Pin pointed tip reaching down to (0, +0.62)
        const p = (i - count * 0.76) / (count * 0.24);
        const w = (1 - p) * 0.34;
        const sign = i % 2 === 0 ? 1 : -1;
        const p3 = tilt3D(sign * w, 0.08 + p * 0.54, (rng() - 0.5) * 0.12, 0.22, -0.08);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      }
    } else if (shapeKey === 'cap-005') {
      // (005) Calltracking +7 (423) -> 13-Bar Audio Oscilloscope
      const bars = 13;
      const bar = i % bars;
      const heights = [0.22, 0.54, 0.34, 0.84, 0.56, 0.34, 0.96, 0.62, 0.88, 0.42, 0.7, 0.32, 0.5];
      const bx = -0.88 + (bar / (bars - 1)) * 1.76 + (rng() - 0.5) * 0.014;
      const maxH = heights[bar] * 0.84;
      const slot = Math.floor(i / bars) / Math.max(1, Math.floor(count / bars) - 1);
      const by = (slot * 2 - 1) * maxH + (rng() - 0.5) * 0.03;
      const p3 = tilt3D(bx, by, (rng() - 0.5) * 0.14, -0.18, 0.08);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (shapeKey === 'cap-006') {
      // (006) CRM / Bots / EDO -> Dual Interlocking Precision Cube + Gateway Ring
      if (isFacet) {
        const face = Math.floor(i / 2) % 6;
        const u = (rng() - 0.5) * 0.96;
        const v = (rng() - 0.5) * 0.96;
        const s = 0.48;
        let cx = 0; let cy = 0; let cz = 0;
        if (face === 0) { cx = s; cy = u; cz = v; }
        else if (face === 1) { cx = -s; cy = u; cz = v; }
        else if (face === 2) { cy = s; cx = u; cz = v; }
        else if (face === 3) { cy = -s; cx = u; cz = v; }
        else if (face === 4) { cz = s; cx = u; cy = v; }
        else { cz = -s; cx = u; cy = v; }
        const p3 = tilt3D(cx, cy, cz, 0.52, 0.42);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      } else {
        const th = t * Math.PI * 2;
        const p3 = tilt3D(Math.cos(th) * 0.92, Math.sin(th) * 0.44, Math.sin(th) * 0.72, -0.25, 0.35);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else if (shapeKey === 'cases-gallery') {
      // Product Crystal Frame (facets) + Ascending ROMI Growth Trajectory (stars)
      if (isFacet) {
        const card = Math.floor(i / 2) % 2;
        const ox = card === 0 ? -0.28 : 0.12;
        const oy = card === 0 ? 0.14 : -0.06;
        const oz = card === 0 ? -0.16 : 0.16;
        const side = Math.floor(rng() * 4);
        const rx = side === 0 ? -0.44 : side === 1 ? 0.44 : (rng() - 0.5) * 0.88;
        const ry = side === 2 ? -0.3 : side === 3 ? 0.3 : (rng() - 0.5) * 0.6;
        const p3 = tilt3D(ox + rx, oy + ry, oz, 0.32, -0.18);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      } else {
        const u = t;
        const gx = -0.82 + u * 1.66;
        const gy = 0.68 - Math.pow(u, 1.55) * 1.38 + (rng() - 0.5) * 0.08;
        const p3 = tilt3D(gx, gy, (rng() - 0.5) * 0.2, 0.14, -0.1);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else if (shapeKey === 'services') {
      // 3 Flagship Monolith Tiers (Quick Start < Site+Leads < City Exclusive)
      const col = i % 3;
      const centers = [-0.62, 0.0, 0.62];
      const topYs = [0.14, -0.2, -0.56];
      const bottomY = 0.56;
      const boxW = 0.36;
      const boxD = 0.36;
      const localY = topYs[col] + rng() * (bottomY - topYs[col]);
      const face = i % 4;
      const px = face === 1 ? boxW * 0.5 : (rng() - 0.5) * boxW;
      const pz = face === 0 ? boxD * 0.5 : face === 2 ? -boxD * 0.5 : (rng() - 0.5) * boxD;
      const p3 = tilt3D(centers[col] + px, face === 3 ? topYs[col] : localY, pz, 0.38, 0.24);
      nx = p3.nx; ny = p3.ny; nz = p3.nz;
      rotZ = 0;
    } else if (shapeKey === 'lead') {
      // Precision Compass Reticle + Converging Calculator Funnel
      if (i < count * 0.42) {
        const th = (i / (count * 0.42)) * Math.PI * 2;
        const r = 0.88 + (rng() - 0.5) * 0.06;
        nx = Math.cos(th) * r;
        ny = Math.sin(th) * r;
        nz = (rng() - 0.5) * 0.14;
      } else {
        const h = Math.pow((i - count * 0.42) / (count * 0.58), 0.78);
        const th = i * goldenAngle * 1.4;
        const r = 0.1 + (1 - h) * 0.74;
        const p3 = tilt3D(Math.cos(th) * r, (h - 0.48) * 1.24, Math.sin(th) * r, 0.22, 0.32);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else {
      // footer: Dual-Texture Heartbeat EKG Pulse ('ПУЛЬС')
      const x = -1.04 + t * 2.08;
      const y = sampleEkgWaveY(x) + (rng() - 0.5) * 0.07;
      const z = (rng() - 0.5) * 0.3;
      const p3 = tilt3D(x, y, z, -0.18, 0.15);
      nx = p3.nx; ny = p3.ny; nz = p3.nz;
      rotZ = 0;
    }

    pts.push({ nx, ny, nz, rotZ, scale });
  }

  return pts;
}
