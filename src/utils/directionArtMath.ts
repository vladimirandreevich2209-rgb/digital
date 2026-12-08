export interface ShardTriangle {
  points: string;
  strokeOpacity: number;
  fillOpacity: number;
}

export interface ShardNode {
  x: number;
  y: number;
  r: number;
  opacity: number;
}

export interface ShardCluster {
  id: string;
  triangles: ShardTriangle[];
  guides: { x1: number; y1: number; x2: number; y2: number; opacity: number }[];
  nodes: ShardNode[];
}

export interface CosmicStar {
  x: number;
  y: number;
  r: number;
  opacity: number;
  emerald: boolean;
}

export interface CosmicOrbitRing {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotationDeg: number;
  opacity: number;
  dashed: boolean;
}

export interface ScrollOrbitalTransform {
  rotationDeg: number;
  scale: number;
  driftY: number;
}

export interface PieceMorphTransform {
  dx: number;
  dy: number;
  dz: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  opacity: number;
}

export const BACKDROP_PIECE_COUNT = 5;

/**
 * Deterministic architectural wireframe shards representing the left geodesic crystal
 * of the Hero sphere fractured into modular engineering fragments for the "Sites" hub.
 */
export function buildFracturedShardClusters(): ShardCluster[] {
  return [
    {
      id: 'shard-primary',
      triangles: [
        { points: '910,95 1045,58 1005,198', strokeOpacity: 0.34, fillOpacity: 0.045 },
        { points: '1045,58 1175,132 1005,198', strokeOpacity: 0.28, fillOpacity: 0.03 },
        { points: '1005,198 1175,132 1142,276', strokeOpacity: 0.24, fillOpacity: 0.025 },
        { points: '910,95 1005,198 872,248', strokeOpacity: 0.22, fillOpacity: 0.02 },
      ],
      guides: [
        { x1: 810, y1: 185, x2: 1240, y2: 108, opacity: 0.16 },
        { x1: 1005, y1: 18, x2: 1005, y2: 315, opacity: 0.14 },
      ],
      nodes: [
        { x: 910, y: 95, r: 2.8, opacity: 0.65 },
        { x: 1045, y: 58, r: 3.2, opacity: 0.78 },
        { x: 1005, y: 198, r: 3.4, opacity: 0.85 },
        { x: 1175, y: 132, r: 2.6, opacity: 0.6 },
        { x: 1142, y: 276, r: 2.3, opacity: 0.5 },
        { x: 872, y: 248, r: 2.2, opacity: 0.48 },
      ],
    },
    {
      id: 'shard-upper-right',
      triangles: [
        { points: '1228,236 1352,194 1318,334', strokeOpacity: 0.26, fillOpacity: 0.03 },
        { points: '1352,194 1418,312 1318,334', strokeOpacity: 0.2, fillOpacity: 0.02 },
      ],
      guides: [{ x1: 1185, y1: 268, x2: 1412, y2: 222, opacity: 0.14 }],
      nodes: [
        { x: 1228, y: 236, r: 2.3, opacity: 0.52 },
        { x: 1352, y: 194, r: 2.7, opacity: 0.64 },
        { x: 1318, y: 334, r: 2.5, opacity: 0.58 },
      ],
    },
    {
      id: 'shard-lower-drift',
      triangles: [
        { points: '962,418 1086,386 1054,512', strokeOpacity: 0.24, fillOpacity: 0.03 },
        { points: '1086,386 1192,462 1054,512', strokeOpacity: 0.18, fillOpacity: 0.02 },
      ],
      guides: [{ x1: 912, y1: 454, x2: 1244, y2: 432, opacity: 0.12 }],
      nodes: [
        { x: 962, y: 418, r: 2.2, opacity: 0.5 },
        { x: 1086, y: 386, r: 2.6, opacity: 0.6 },
        { x: 1054, y: 512, r: 2.4, opacity: 0.54 },
        { x: 1192, y: 462, r: 2.0, opacity: 0.42 },
      ],
    },
  ];
}

/**
 * Generates deterministic cosmic spiral SVG paths, tilted elliptical orbital rings,
 * and sparse starfield dust for the "Marketing" hub (zero idle animation).
 */
export function buildCosmicOrbitGeometry(
  cx = 1040,
  cy = 290
): {
  spiralPaths: string[];
  orbits: CosmicOrbitRing[];
  stars: CosmicStar[];
} {
  const spiralPaths: string[] = [];
  const arms = 2;
  const steps = 44;

  for (let arm = 0; arm < arms; arm++) {
    const baseAngle = arm * Math.PI + 0.35;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const radius = 26 + Math.pow(t, 1.15) * 345;
      const theta = baseAngle + t * Math.PI * 2.15;
      const x = Number((cx + Math.cos(theta) * radius).toFixed(1));
      const y = Number((cy + Math.sin(theta) * radius * 0.76).toFixed(1));
      pts.push(`${i === 0 ? 'M' : 'L'}${x} ${y}`);
    }
    spiralPaths.push(pts.join(' '));
  }

  const orbits: CosmicOrbitRing[] = [
    { cx, cy, rx: 145, ry: 96, rotationDeg: -16, opacity: 0.34, dashed: false },
    { cx, cy, rx: 245, ry: 162, rotationDeg: -16, opacity: 0.24, dashed: true },
    { cx, cy, rx: 355, ry: 234, rotationDeg: -16, opacity: 0.16, dashed: false },
  ];

  const stars: CosmicStar[] = [];
  const starCount = 46;
  for (let i = 0; i < starCount; i++) {
    // Golden-angle deterministic scattering around focal cosmos region
    const angle = i * 2.3999632;
    const dist = 38 + Math.sqrt((i + 1) / starCount) * 395;
    const x = Number((cx + Math.cos(angle) * dist * 1.12).toFixed(1));
    const y = Number((cy + Math.sin(angle) * dist * 0.82).toFixed(1));
    const r = Number((0.9 + ((i * 7) % 5) * 0.38).toFixed(2));
    const opacity = Number((0.24 + ((i * 11) % 6) * 0.1).toFixed(2));
    stars.push({
      x,
      y,
      r,
      opacity,
      emerald: i % 3 !== 0,
    });
  }

  return { spiralPaths, orbits, stars };
}

/**
 * Pure scroll-driven orbital transform for legacy callers.
 */
export function evaluateScrollOrbitalTransform(
  scrollRatio: number,
  prefersReducedMotion: boolean
): ScrollOrbitalTransform {
  if (prefersReducedMotion) {
    return { rotationDeg: 0, scale: 1, driftY: 0 };
  }
  const clamped = Math.min(1, Math.max(0, scrollRatio));
  return {
    rotationDeg: Number((clamped * 34).toFixed(2)),
    scale: Number((1 + clamped * 0.06).toFixed(4)),
    driftY: Number((-clamped * 22).toFixed(2)),
  };
}

/**
 * Maps a section container's bounding box against the viewport to normalized progress:
 * - [-1.25 .. -0.14): entering from below -> incoming pieces descend & snap into position
 * - [-0.14 .. +0.14]: focal reading zone -> fully assembled & locked in equilibrium
 * - (+0.14 .. +1.25]: leaving upward -> pieces unbolt in 3D and drift downward toward next block
 */
export function computeBandViewportProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number
): number {
  const safeHeight = Math.max(240, rectHeight);
  const safeViewport = Math.max(320, viewportHeight);
  // Anchor inside the top ~840px stage so tall multi-card bands still lock cleanly while reading the header
  const anchorOffset = Math.min(safeHeight, 840) * 0.48;
  const bandFocalY = rectTop + anchorOffset;
  const viewportCenter = safeViewport * 0.48;
  const span = Math.max(safeViewport * 0.85, Math.min(safeHeight, 920) * 0.72);
  const raw = (viewportCenter - bandFocalY) / span;
  return Number(Math.min(1.25, Math.max(-1.25, raw)).toFixed(4));
}

function smoothstep01(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

interface PieceProfile {
  dxFactor: number;
  dyFactor: number;
  dzFactor: number;
  rotXFactor: number;
  rotYFactor: number;
  rotZFactor: number;
  scaleDelta: number;
  opacityDrop: number;
}

const SITES_PIECE_PROFILES: readonly PieceProfile[] = [
  // 0: Outer geodesic meridian circle / aura
  { dxFactor: -28, dyFactor: 118, dzFactor: -70, rotXFactor: 18, rotYFactor: -14, rotZFactor: -16, scaleDelta: -0.08, opacityDrop: 0.34 },
  // 1: Primary crystal shard (sharp forward titanium facet)
  { dxFactor: 42, dyFactor: 158, dzFactor: 54, rotXFactor: -24, rotYFactor: 22, rotZFactor: 14, scaleDelta: 0.05, opacityDrop: 0.24 },
  // 2: Adjacent secondary wing facet (counter-yaw peel)
  { dxFactor: 96, dyFactor: 192, dzFactor: 28, rotXFactor: 20, rotYFactor: -28, rotZFactor: -22, scaleDelta: -0.05, opacityDrop: 0.3 },
  // 3: Lower/flank anchor shard (deep fall)
  { dxFactor: -84, dyFactor: 218, dzFactor: -42, rotXFactor: -18, rotYFactor: 26, rotZFactor: 19, scaleDelta: -0.07, opacityDrop: 0.34 },
  // 4: Drafting blueprint vectors & vertex nodes (high speed scatter)
  { dxFactor: 24, dyFactor: 175, dzFactor: 82, rotXFactor: 12, rotYFactor: -16, rotZFactor: -9, scaleDelta: 0.08, opacityDrop: 0.42 },
];

const MARKETING_PIECE_PROFILES: readonly PieceProfile[] = [
  // 0: Radial nebula aura / halo
  { dxFactor: 0, dyFactor: 108, dzFactor: -60, rotXFactor: 10, rotYFactor: -8, rotZFactor: 18, scaleDelta: 0.08, opacityDrop: 0.3 },
  // 1: Inner orbital ellipse (gyroscope X/Z spin)
  { dxFactor: -36, dyFactor: 144, dzFactor: 36, rotXFactor: 28, rotYFactor: -20, rotZFactor: 38, scaleDelta: -0.06, opacityDrop: 0.26 },
  // 2: Outer dashed sky ellipse (counter-inclination gyroscope)
  { dxFactor: 52, dyFactor: 184, dzFactor: -38, rotXFactor: -26, rotYFactor: 28, rotZFactor: -42, scaleDelta: 0.06, opacityDrop: 0.32 },
  // 3: Logarithmic spiral arm arcs
  { dxFactor: 22, dyFactor: 162, dzFactor: 52, rotXFactor: 22, rotYFactor: 18, rotZFactor: 54, scaleDelta: -0.05, opacityDrop: 0.28 },
  // 4: Starlight constellation dust (parallax depth layer)
  { dxFactor: -58, dyFactor: 215, dzFactor: 88, rotXFactor: -16, rotYFactor: -22, rotZFactor: -24, scaleDelta: 0.1, opacityDrop: 0.38 },
];

/**
 * Evaluates a single fragment's 3D disassembly/assembly transform from normalized viewport progress.
 * Negative progress = fragments descend from the previous section & lock smoothly into assembly.
 * Positive progress = assembled figure unbolts into 3D shards/orbits & flows downward into next band.
 */
export function evaluateScrollPieceMorph(
  progress: number,
  pieceIndex: number,
  direction: 'sites' | 'marketing',
  prefersReducedMotion: boolean
): PieceMorphTransform {
  if (prefersReducedMotion) {
    return { dx: 0, dy: 0, dz: 0, rotX: 0, rotY: 0, rotZ: 0, scale: 1, opacity: 1 };
  }

  const deadzone = 0.14;
  const absP = Math.abs(progress);
  if (absP <= deadzone) {
    return { dx: 0, dy: 0, dz: 0, rotX: 0, rotY: 0, rotZ: 0, scale: 1, opacity: 1 };
  }

  const normalized = smoothstep01((absP - deadzone) / 0.88);
  const signed = (progress < 0 ? -1 : 1) * normalized;
  const profiles = direction === 'sites' ? SITES_PIECE_PROFILES : MARKETING_PIECE_PROFILES;
  const profile = profiles[Math.abs(pieceIndex) % profiles.length];

  return {
    dx: Number((signed * profile.dxFactor).toFixed(2)),
    dy: Number((signed * profile.dyFactor).toFixed(2)),
    dz: Number((signed * profile.dzFactor).toFixed(2)),
    rotX: Number((signed * profile.rotXFactor).toFixed(2)),
    rotY: Number((signed * profile.rotYFactor).toFixed(2)),
    rotZ: Number((signed * profile.rotZFactor).toFixed(2)),
    scale: Number((1 + normalized * profile.scaleDelta).toFixed(4)),
    opacity: Number(Math.max(0.25, 1 - normalized * profile.opacityDrop).toFixed(3)),
  };
}

export function formatPieceCssTransform(transform: PieceMorphTransform): string {
  return `translate3d(${transform.dx}px, ${transform.dy}px, ${transform.dz}px) rotateX(${transform.rotX}deg) rotateY(${transform.rotY}deg) rotateZ(${transform.rotZ}deg) scale(${transform.scale})`;
}
