export type PulseDirectionMode = 'sites' | 'marketing';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SphereEdge {
  a: number;
  b: number;
}

export interface GeodesicMesh {
  vertices: Vec3[];
  edges: SphereEdge[];
}

export interface HarmonicParticle {
  theta: number;
  phi: number;
  layer: number;
  seed: number;
  band: number;
}

export const HEARTBEAT_PERIOD_SEC = 1.8;

/**
 * Computes a realistic cardiac double-beat envelope in [0, 1] with a 1.8s period.
 * Peak 1 (primary systole) around phase 0.10, Peak 2 (echo beat) around phase 0.28,
 * followed by smooth exponential relaxation.
 */
export function evaluateHeartbeatEnvelope(timeSeconds: number): number {
  const phase =
    (((timeSeconds % HEARTBEAT_PERIOD_SEC) + HEARTBEAT_PERIOD_SEC) %
      HEARTBEAT_PERIOD_SEC) /
    HEARTBEAT_PERIOD_SEC;

  const primary = Math.exp(-Math.pow((phase - 0.1) / 0.055, 2));
  const echo = 0.56 * Math.exp(-Math.pow((phase - 0.26) / 0.075, 2));
  return Math.min(1, Math.max(0, primary + echo));
}

/**
 * Computes normalized expansion progress [0, 1) of the subtle background pulse ring
 * emitted from the kinetic sphere once every 1.8 seconds.
 */
export function evaluateBackgroundRingProgress(timeSeconds: number): number {
  const shifted = timeSeconds - 0.15;
  return (
    (((shifted % HEARTBEAT_PERIOD_SEC) + HEARTBEAT_PERIOD_SEC) %
      HEARTBEAT_PERIOD_SEC) /
    HEARTBEAT_PERIOD_SEC
  );
}

/**
 * Smooth exponential approach toward target scalar state (frame-rate independent).
 */
export function dampScalar(
  current: number,
  target: number,
  dtSeconds: number,
  lambda = 6.5
): number {
  const dt = Math.min(Math.max(dtSeconds, 0.001), 0.05);
  const alpha = 1 - Math.exp(-lambda * dt);
  return current + (target - current) * alpha;
}

/**
 * Generates a geodesic sphere by subdividing a regular icosahedron.
 * subdivisions = 1 yields 42 vertices and 120 edges — ideal architectural density
 * matching clean wireframe crystals without visual noise.
 */
export function buildGeodesicSphereMesh(subdivisions = 1): GeodesicMesh {
  const t = (1 + Math.sqrt(5)) / 2;

  const rawVerts: Vec3[] = [
    { x: -1, y: t, z: 0 },
    { x: 1, y: t, z: 0 },
    { x: -1, y: -t, z: 0 },
    { x: 1, y: -t, z: 0 },
    { x: 0, y: -1, z: t },
    { x: 0, y: 1, z: t },
    { x: 0, y: -1, z: -t },
    { x: 0, y: 1, z: -t },
    { x: t, y: 0, z: -1 },
    { x: t, y: 0, z: 1 },
    { x: -t, y: 0, z: -1 },
    { x: -t, y: 0, z: 1 },
  ];

  const normalize = (v: Vec3): Vec3 => {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  };

  const vertices: Vec3[] = rawVerts.map(normalize);
  let faces: [number, number, number][] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];

  const midpointCache = new Map<string, number>();
  const getMidpoint = (i1: number, i2: number): number => {
    const key = i1 < i2 ? `${i1}_${i2}` : `${i2}_${i1}`;
    const existing = midpointCache.get(key);
    if (existing !== undefined) return existing;
    const v1 = vertices[i1];
    const v2 = vertices[i2];
    const mid = normalize({
      x: (v1.x + v2.x) * 0.5,
      y: (v1.y + v2.y) * 0.5,
      z: (v1.z + v2.z) * 0.5,
    });
    const idx = vertices.length;
    vertices.push(mid);
    midpointCache.set(key, idx);
    return idx;
  };

  for (let s = 0; s < subdivisions; s++) {
    const nextFaces: [number, number, number][] = [];
    for (const [a, b, c] of faces) {
      const ab = getMidpoint(a, b);
      const bc = getMidpoint(b, c);
      const ca = getMidpoint(c, a);
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nextFaces;
  }

  const edgeSet = new Set<string>();
  const edges: SphereEdge[] = [];
  const addEdge = (u: number, v: number) => {
    const key = u < v ? `${u}_${v}` : `${v}_${u}`;
    if (!edgeSet.has(key)) {
      edgeSet.add(key);
      edges.push({ a: u, b: v });
    }
  };

  for (const [a, b, c] of faces) {
    addEdge(a, b);
    addEdge(b, c);
    addEdge(c, a);
  }

  return { vertices, edges };
}

/**
 * Generates deterministic harmonic flow particles for the Marketing / Pulse side.
 */
export function buildHarmonicParticles(count = 520): HarmonicParticle[] {
  const particles: HarmonicParticle[] = new Array(count);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const phi = Math.acos(1 - 2 * t);
    const theta = (i * goldenAngle) % (Math.PI * 2);
    // Deterministic pseudo-random [0,1)
    const h = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const seed = h - Math.floor(h);
    const layer = 0.96 + (seed - 0.5) * 0.28;
    const band = i % 3;
    particles[i] = { theta, phi, layer, seed, band };
  }

  return particles;
}

/**
 * Evaluates morph blend factors from focusSide:
 * neutral -> split mode (wireframeFactor=0.5 left, waveFactor=0.5 right)
 * sites -> full crystal wireframe (sitesStrength=1, marketingStrength=0)
 * marketing -> full emerald wave flow (sitesStrength=0, marketingStrength=1)
 */
export function getModeTargets(focusSide: PulseDirectionMode | null): {
  sitesTarget: number;
  marketingTarget: number;
} {
  if (focusSide === 'sites') {
    return { sitesTarget: 1, marketingTarget: 0 };
  }
  if (focusSide === 'marketing') {
    return { sitesTarget: 0, marketingTarget: 1 };
  }
  return { sitesTarget: 0.5, marketingTarget: 0.5 };
}

export const PORTAL_DURATION_MS = 780;

export interface AccretionParticle {
  angle: number;
  radiusNorm: number;
  tiltOffset: number;
  speed: number;
  size: number;
  band: number;
}

export interface BlackHolePortalState {
  progress: number;
  horizonRadiusScale: number;
  spinAngleOffset: number;
  wirePullFactor: number;
  lensingRingOpacity: number;
  blackoutAlpha: number;
}

export interface CosmicSpiralPortalState {
  progress: number;
  twistAngle: number;
  tunnelZoom: number;
  inwardSuction: number;
  streakIntensity: number;
  coreGlowOpacity: number;
  settleBlackAlpha: number;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/**
 * Deterministic orbital dust particles for the Black Hole accretion disk & photon ring.
 */
export function buildAccretionParticles(count = 200): AccretionParticle[] {
  const out: AccretionParticle[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 19.31 + 3.17) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 71.13 + 9.41) * 29431.7123;
    const r2 = h2 - Math.floor(h2);

    out[i] = {
      angle: ((i / count) + r1 * 0.08) * Math.PI * 2,
      radiusNorm: 0.92 + r2 * 1.45,
      tiltOffset: (r1 - 0.5) * 0.26,
      speed: 1.15 + (1 - r2) * 1.85,
      size: 0.9 + r1 * 1.5,
      band: i % 2,
    };
  }
  return out;
}

/**
 * Evaluates Black Hole singularity suction state at normalized progress p in [0, 1].
 * Phase 1 (0..0.46): Geodesic sphere compresses & spirals around dark Schwarzschild horizon + photon ring.
 * Phase 2 (0.46..1): Event horizon rapidly expands past the photon ring as the viewport falls inside.
 */
export function evaluateBlackHolePortal(rawProgress: number): BlackHolePortalState {
  const p = clamp01(rawProgress);

  let horizonRadiusScale: number;
  if (p <= 0.46) {
    const t = p / 0.46;
    horizonRadiusScale = 0.78 - t * t * 0.24;
  } else {
    const t = (p - 0.46) / 0.54;
    horizonRadiusScale = 0.54 + Math.pow(t, 2.3) * 5.8;
  }

  const spinAngleOffset = p * p * 7.8;
  const wirePullFactor = Math.max(0.04, 1 - Math.pow(p, 1.55) * 0.96);
  const lensingRingOpacity =
    p < 0.75
      ? Math.min(0.92, 0.22 + Math.sin(Math.min(1, p / 0.72) * Math.PI) * 0.72)
      : Math.max(0, (1 - (p - 0.75) / 0.25) * 0.45);
  const blackoutAlpha =
    p >= 1 ? 1 : p < 0.74 ? 0 : Math.pow((p - 0.74) / 0.26, 1.35);

  return {
    progress: p,
    horizonRadiusScale,
    spinAngleOffset,
    wirePullFactor,
    lensingRingOpacity,
    blackoutAlpha: clamp01(blackoutAlpha),
  };
}

/**
 * Evaluates Cosmic Emerald Spiral galaxy vortex dive state at normalized progress p in [0, 1].
 */
export function evaluateCosmicSpiralPortal(rawProgress: number): CosmicSpiralPortalState {
  const p = clamp01(rawProgress);
  const twistAngle = Math.pow(p, 1.45) * Math.PI * 4.2;
  const tunnelZoom = 1 + Math.pow(p, 2.05) * 5.2;
  const inwardSuction = Math.pow(p, 1.32);
  const streakIntensity = p < 0.9 ? Math.sin(Math.min(1, p / 0.88) * Math.PI) * 0.95 : 0;
  const coreGlowOpacity =
    p < 0.82
      ? 0.24 + Math.sin(Math.min(1, p / 0.8) * Math.PI) * 0.56
      : Math.max(0, (1 - (p - 0.82) / 0.18) * 0.35);
  const settleBlackAlpha =
    p >= 1 ? 1 : p < 0.78 ? 0 : Math.pow((p - 0.78) / 0.22, 1.3);

  return {
    progress: p,
    twistAngle,
    tunnelZoom,
    inwardSuction,
    streakIntensity,
    coreGlowOpacity,
    settleBlackAlpha: clamp01(settleBlackAlpha),
  };
}

