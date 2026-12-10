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
    mobileXRatio: 0.52,
    stageYRatio: 0.22,
    scaleFactor: 0.78,
  },
  capabilities: {
    variant: 'capabilities',
    tone: 'light',
    desktopXRatio: 0.16,
    mobileXRatio: 0.5,
    stageYRatio: 0.72,
    scaleFactor: 0.64,
  },
  'cases-gallery': {
    variant: 'cases-gallery',
    tone: 'light',
    desktopXRatio: 0.82,
    mobileXRatio: 0.52,
    stageYRatio: 0.14,
    scaleFactor: 0.76,
  },
  services: {
    variant: 'services',
    tone: 'dark',
    desktopXRatio: 0.78,
    mobileXRatio: 0.52,
    stageYRatio: 0.18,
    scaleFactor: 0.82,
  },
  lead: {
    variant: 'lead',
    tone: 'light',
    desktopXRatio: 0.5,
    mobileXRatio: 0.5,
    stageYRatio: 0.14,
    scaleFactor: 0.58,
  },
  footer: {
    variant: 'footer',
    tone: 'dark',
    desktopXRatio: 0.64,
    mobileXRatio: 0.5,
    stageYRatio: 0.54,
    scaleFactor: 0.82,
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
      nx = Math.cos(th) * rAtY * 0.94;
      ny = y * 0.88;
      nz = Math.sin(th) * rAtY * 0.94;
    } else if (shapeKey === 'manifesto') {
      // Tight DNA / Infinity ∞ Interweave: Code facets + Marketing crystal diamonds
      const th = t * Math.PI * 2;
      const strandOffset = isFacet ? 0.045 : -0.045;
      const denom = 1 + Math.sin(th) * Math.sin(th);
      const lx = (1.06 * Math.cos(th)) / denom;
      const ly = (0.9 * Math.sin(th) * Math.cos(th)) / denom + strandOffset;
      const lz = Math.sin(th * 2 + (isFacet ? 0 : Math.PI)) * 0.34;
      const p3 = tilt3D(lx, ly, lz, 0.24, -0.15);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (shapeKey === 'cap-001') {
      // (001) Fast Static Zero-CDN -> Geodesic Diamond Globe + Equatorial Orbit
      if (i < count * 0.78) {
        const idx = i;
        const n = Math.floor(count * 0.78);
        const y = 1 - 2 * ((idx + 0.5) / n);
        const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
        const th = idx * goldenAngle;
        nx = Math.cos(th) * rAtY * 0.88;
        ny = y * 0.88;
        nz = Math.sin(th) * rAtY * 0.88;
      } else {
        const th = ((i - count * 0.78) / (count * 0.22)) * Math.PI * 2;
        const p3 = tilt3D(Math.cos(th) * 1.04, 0, Math.sin(th) * 1.04, 0.22, 0.38);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else if (shapeKey === 'cap-002') {
      // (002) Compliance 152-FZ Shield — Sharp Rim Crest + Central Spine
      const h = (i % 42) / 41;
      const halfW =
        h < 0.36 ? 0.84 : Math.max(0.03, 0.84 * Math.pow(1 - (h - 0.36) / 0.64, 0.72));
      const y = -0.82 + h * 1.68;
      let x = 0;
      let depth = 0.26;
      if (i % 5 === 0) {
        // Central vertical spine & top rim
        if (i % 10 === 0) {
          x = (rng() * 2 - 1) * 0.82;
          const p3 = tilt3D(x, -0.82, 0.14, -0.24, 0.12);
          nx = p3.nx; ny = p3.ny; nz = p3.nz;
          pts.push({ nx, ny, nz, rotZ, scale });
          continue;
        }
        x = (rng() - 0.5) * 0.05;
        depth = 0.34;
      } else {
        const sign = i % 2 === 0 ? 1 : -1;
        const innerScale = i % 4 < 2 ? 0.98 : 0.64;
        x = sign * halfW * innerScale;
        depth = (1 - innerScale) * 0.3;
      }
      const p3 = tilt3D(x, y, depth - 0.08, -0.24, 0.12);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (shapeKey === 'cap-003') {
      // (003) GEO / AEO Neural AI Graph (Sharp Octahedral Hub + 6 Connected Nodes)
      if (i < count * 0.34) {
        const y = 1 - 2 * (i / (count * 0.34));
        const r = Math.sqrt(Math.max(0, 1 - y * y)) * 0.32;
        const th = i * goldenAngle;
        nx = Math.cos(th) * r;
        ny = y * 0.32;
        nz = Math.sin(th) * r;
      } else {
        const satIdx = i % 6;
        const angle = (satIdx / 6) * Math.PI * 2;
        const subSlot = Math.floor(i / 6) % 5;
        const dist = subSlot < 3 ? 0.36 + subSlot * 0.18 : 0.88 + (rng() - 0.5) * 0.05;
        const p3 = tilt3D(
          Math.cos(angle) * dist,
          Math.sin(angle) * dist * 0.86,
          Math.sin(satIdx * 1.7) * 0.3,
          0.26,
          0.2
        );
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      }
    } else if (shapeKey === 'cap-004') {
      // (004) Direct / 2GIS Maps / FarPost -> Sharp 3D Map Pin Silhouette + Radar Ring
      if (i < count * 0.3) {
        const ringR = 0.72 + (i % 2) * 0.14;
        const th = (i / (count * 0.3)) * Math.PI * 2;
        const p3 = tilt3D(Math.cos(th) * ringR, 0.68, Math.sin(th) * ringR, 0.18, 0.42);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      } else if (i < count * 0.72) {
        // Bold outer & inner pin head circle centered at (0, -0.28)
        const headT = (i - count * 0.3) / (count * 0.42);
        const ang = headT * Math.PI * 2;
        const r = i % 3 === 0 ? 0.2 : 0.44;
        const p3 = tilt3D(Math.cos(ang) * r, -0.28 + Math.sin(ang) * r, (i % 2 === 0 ? 1 : -1) * 0.06, 0.2, -0.08);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      } else {
        // Sharp pointed V-tip reaching cleanly to (0, +0.62)
        const p = (i - count * 0.72) / (count * 0.28);
        const w = (1 - p) * 0.38;
        const sign = i % 2 === 0 ? 1 : -1;
        const p3 = tilt3D(sign * w, -0.02 + p * 0.64, (rng() - 0.5) * 0.06, 0.2, -0.08);
        nx = p3.nx;
        ny = p3.ny;
        nz = p3.nz;
      }
    } else if (shapeKey === 'cap-005') {
      // (005) Calltracking +7 (423) -> Crisp 11-Bar Audio Waveform
      const bars = 11;
      const bar = i % bars;
      const heights = [0.24, 0.56, 0.36, 0.88, 0.58, 0.98, 0.64, 0.9, 0.44, 0.72, 0.36];
      const bx = -0.88 + (bar / (bars - 1)) * 1.76 + (rng() - 0.5) * 0.006;
      const maxH = heights[bar] * 0.86;
      const slot = Math.floor(i / bars) / Math.max(1, Math.floor(count / bars) - 1);
      const by = (slot * 2 - 1) * maxH;
      const p3 = tilt3D(bx, by, (rng() - 0.5) * 0.08, -0.16, 0.06);
      nx = p3.nx;
      ny = p3.ny;
      nz = p3.nz;
    } else if (shapeKey === 'cap-006') {
      // (006) CRM / Bots / EDO -> Sharp Edge-Traced Isometric Cube + Orbital Ring
      if (i < count * 0.74) {
        const edgeList: [[number, number, number], [number, number, number]][] = [
          [[-1, -1, -1], [1, -1, -1]], [[1, -1, -1], [1, 1, -1]], [[1, 1, -1], [-1, 1, -1]], [[-1, 1, -1], [-1, -1, -1]],
          [[-1, -1, 1], [1, -1, 1]], [[1, -1, 1], [1, 1, 1]], [[1, 1, 1], [-1, 1, 1]], [[-1, 1, 1], [-1, -1, 1]],
          [[-1, -1, -1], [-1, -1, 1]], [[1, -1, -1], [1, -1, 1]], [[1, 1, -1], [1, 1, 1]], [[-1, 1, -1], [-1, 1, 1]],
        ];
        const eIdx = i % edgeList.length;
        const u = ((Math.floor(i / edgeList.length) + 0.5) / Math.max(1, Math.floor((count * 0.74) / edgeList.length)));
        const [a, b] = edgeList[eIdx];
        const s = 0.52;
        const cx = (a[0] + (b[0] - a[0]) * u) * s;
        const cy = (a[1] + (b[1] - a[1]) * u) * s;
        const cz = (a[2] + (b[2] - a[2]) * u) * s;
        const p3 = tilt3D(cx, cy, cz, 0.58, 0.44);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      } else {
        const th = ((i - count * 0.74) / (count * 0.26)) * Math.PI * 2;
        const p3 = tilt3D(Math.cos(th) * 0.98, Math.sin(th) * 0.4, Math.sin(th) * 0.74, -0.25, 0.35);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else if (shapeKey === 'cases-gallery') {
      // Ascending 4-Column Crystal Histogram + Sharp Diagonal Growth Arrow ↗
      if (i < count * 0.52) {
        const cols = 4;
        const col = i % cols;
        const heights = [0.34, 0.58, 0.86, 1.18];
        const cx = -0.66 + col * 0.44;
        const h = heights[col];
        const bottom = 0.68;
        const top = bottom - h;
        const rowT = Math.floor(i / cols) / Math.max(1, Math.floor((count * 0.52) / cols) - 1);
        const side = i % 2 === 0 ? -0.1 : 0.1;
        const p3 = tilt3D(cx + side, top + rowT * h, (rng() - 0.5) * 0.12, 0.18, -0.1);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      } else if (i < count * 0.86) {
        const u = (i - count * 0.52) / (count * 0.34);
        const gx = -0.78 + u * 1.56;
        const gy = 0.48 - Math.pow(u, 1.35) * 1.18;
        const p3 = tilt3D(gx, gy, 0.2, 0.18, -0.1);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      } else {
        // Bold Arrowhead Chevron at top-right tip (0.78, -0.70)
        const side = i % 2 === 0 ? 1 : -1;
        const k = ((i - count * 0.86) / (count * 0.14)) * 0.36;
        const ax = side === 1 ? 0.78 - k * 0.96 : 0.78 - k * 0.38;
        const ay = side === 1 ? -0.7 + k * 0.16 : -0.7 + k * 0.92;
        const p3 = tilt3D(ax, ay, 0.2, 0.18, -0.1);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else if (shapeKey === 'services') {
      // 3 Flagship Stepped Monolith Pillars (01 < 02 < 03)
      const col = i % 3;
      const centers = [-0.64, 0.0, 0.64];
      const topYs = [0.16, -0.22, -0.6];
      const bottomY = 0.6;
      const boxW = 0.34;
      const boxD = 0.34;
      const localY = topYs[col] + ((Math.floor(i / 3) % 14) / 13) * (bottomY - topYs[col]);
      const edge = i % 4;
      const px = edge < 2 ? -boxW * 0.5 : boxW * 0.5;
      const pz = edge % 2 === 0 ? -boxD * 0.5 : boxD * 0.5;
      const isCap = i % 9 === 0;
      const p3 = tilt3D(
        centers[col] + (isCap ? (rng() - 0.5) * boxW : px),
        isCap ? topYs[col] : localY,
        isCap ? (rng() - 0.5) * boxD : pz,
        0.38,
        0.24
      );
      nx = p3.nx; ny = p3.ny; nz = p3.nz;
      rotZ = 0;
    } else if (shapeKey === 'lead') {
      // Crisp Concentric Radar Reticle + Converging Funnel
      if (i < count * 0.48) {
        const ring = i % 2;
        const r = ring === 0 ? 0.9 : 0.52;
        const th = (i / (count * 0.48)) * Math.PI * 4;
        nx = Math.cos(th) * r;
        ny = Math.sin(th) * r;
        nz = (ring - 0.5) * 0.12;
      } else {
        const h = Math.pow((i - count * 0.48) / (count * 0.52), 0.78);
        const th = i * goldenAngle * 1.4;
        const r = 0.1 + (1 - h) * 0.74;
        const p3 = tilt3D(Math.cos(th) * r, (h - 0.48) * 1.24, Math.sin(th) * r, 0.22, 0.32);
        nx = p3.nx; ny = p3.ny; nz = p3.nz;
      }
    } else {
      // footer: High-Definition Heartbeat EKG Pulse ('ПУЛЬС')
      const x = -1.04 + t * 2.08;
      const y = sampleEkgWaveY(x) + (rng() - 0.5) * 0.025;
      const z = (rng() - 0.5) * 0.16;
      const p3 = tilt3D(x, y, z, -0.16, 0.14);
      nx = p3.nx; ny = p3.ny; nz = p3.nz;
      rotZ = 0;
    }

    pts.push({ nx, ny, nz, rotZ, scale });
  }

  return pts;
}
