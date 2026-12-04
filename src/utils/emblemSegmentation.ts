export const EMBLEM_SRC_CENTER_X = 0.5;
export const EMBLEM_SRC_CENTER_Y = 0.525;
export const EMBLEM_DRAW_SCALE = 0.84;
export const EMBLEM_INNER_R_UV = 0.295 * EMBLEM_DRAW_SCALE; // ~0.2478 in centered canvas UV

export interface EmblemLoadPreset {
  src: string;
  fallbackSrc: string;
  size: number;
  particleCount: number;
}

export function selectOptimalEmblemPreset(params: {
  viewportWidth: number;
  isCoarsePointer: boolean;
  isSoftwareGl: boolean;
}): EmblemLoadPreset {
  const compact =
    params.viewportWidth < 768 || params.isCoarsePointer || params.isSoftwareGl;
  return {
    src: compact ? './assets/emblem-sculpt-512.webp' : './assets/emblem-sculpt-1024.webp',
    fallbackSrc: './assets/aistudio/Gemini_Generated_Image_44ug0044ug0044ug_1e042b6b.png',
    size: compact ? 512 : 1024,
    particleCount: compact ? 3600 : 7200,
  };
}

export interface SegmentedEmblemTextures {
  wolvesLeftCanvas: HTMLCanvasElement;
  wolvesRightCanvas: HTMLCanvasElement;
  dragonLeftCanvas: HTMLCanvasElement;
  dragonRightCanvas: HTMLCanvasElement;
  dragonFullCanvas: HTMLCanvasElement;
  particles: EmblemParticleSample[];
}

export interface EmblemParticleSample {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  half: 0 | 1;
  isDragon: boolean;
  seed: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Returns true for warm tan parchment background pixels outside the Ouroboros Dragon border.
 */
export function isParchmentTone(r: number, g: number, b: number): boolean {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  // Parchment is mid-to-bright warm beige/tan: low green excess, warm red > blue
  if (lum < 114) return false;
  if (g > r * 0.96 && r < 168) return false; // Emerald dragon scales
  return r > 120 && g > 92 && b > 52 && r - b >= 14 && g >= b + 4;
}

/**
 * Classifies a pixel inside the centered UV square [0, 1]^2 into:
 * - whether it belongs to the inner Wolves disc vs outer Ouroboros Dragon ring
 * - soft split weights [leftWeight (White Wolf / Sites), rightWeight (Black Wolf / Marketing)]
 * - lifted contrast RGB for the Black Wolf so fur strands pop cleanly on #050608
 */
export function classifyCenteredPixel(
  u: number,
  v: number,
  r: number,
  g: number,
  b: number
): {
  isDragon: boolean;
  leftWeight: number;
  rightWeight: number;
  outR: number;
  outG: number;
  outB: number;
} {
  const dx = u - 0.5;
  const dy = 0.5 - v; // +dy is up
  const rad = Math.hypot(dx, dy);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const isWhiteWolfEarTip =
    dx > -0.1 && dx < 0.08 && dy > 0.24 && dy < 0.315 && lum > 122;

  if (rad <= EMBLEM_INNER_R_UV || isWhiteWolfEarTip) {
    const nx = dx / EMBLEM_INNER_R_UV;
    const ny = dy / EMBLEM_INNER_R_UV;

    const moonDist = Math.hypot(nx - 0.54, ny + 0.19);
    const blackEyeDist = Math.hypot(nx + 0.37, ny + 0.22);
    const sunDist = Math.hypot(nx + 0.54, ny - 0.19);

    const moonMask = 1 - smoothstep(0.24, 0.285, moonDist);
    const blackEyeMask = 1 - smoothstep(0.09, 0.13, blackEyeDist);
    const sunMask = 1 - smoothstep(0.32, 0.37, sunDist);

    // Organic luminance-based fur separation cleanly preserves every silky strand
    let whiteProb = smoothstep(66, 112, lum);

    // Protect dark shoulder shading on far upper-left White Wolf and nose tip/snout bridge
    if (nx < -0.42 && ny > -0.15) {
      whiteProb = Math.max(whiteProb, 0.92);
    }
    const snoutNose = 1 - smoothstep(0.11, 0.18, Math.hypot(nx - 0.58, ny - 0.17));
    whiteProb = Math.max(whiteProb, snoutNose * 0.95);
    whiteProb = Math.max(whiteProb, sunMask);

    // Protect Black Wolf Moon & White Eye cleanly inside right half
    whiteProb *= 1 - moonMask;
    whiteProb *= 1 - blackEyeMask;

    const leftWeight = clamp(whiteProb, 0, 1);
    const rightWeight = 1 - leftWeight;

    let outR = r;
    let outG = g;
    let outB = b;

    if (rightWeight > 0.28 && moonMask < 0.2 && blackEyeMask < 0.2) {
      const nLum = lum / 255;
      const lifted = Math.pow(nLum, 0.68) * 1.48;
      const factor = nLum > 0.01 ? lifted / nLum : 1;
      outR = clamp(r * factor * 0.96 + 4, 10, 224);
      outG = clamp(g * factor * 0.98 + 5, 11, 228);
      outB = clamp(b * factor * 1.08 + 8, 13, 236);

      if (rad > EMBLEM_INNER_R_UV * 0.93) {
        const edgeBoost = smoothstep(EMBLEM_INNER_R_UV * 0.93, EMBLEM_INNER_R_UV, rad);
        outR = clamp(outR + edgeBoost * 46, 0, 255);
        outG = clamp(outG + edgeBoost * 48, 0, 255);
        outB = clamp(outB + edgeBoost * 54, 0, 255);
      }
    }

    return {
      isDragon: false,
      leftWeight,
      rightWeight,
      outR,
      outG,
      outB,
    };
  }

  // Outer Ouroboros Dragon Ring: keep entire roaring Dragon Head & jaws on right half, swept horns on left half
  let rightWeight: number;
  if (dy > 0.11) {
    rightWeight = smoothstep(-0.16, -0.06, dx);
  } else if (dy < -0.14) {
    rightWeight = smoothstep(-0.05, 0.05, dx);
  } else {
    rightWeight = dx >= 0 ? 1 : 0;
  }

  return {
    isDragon: true,
    leftWeight: 1 - rightWeight,
    rightWeight,
    outR: r,
    outG: g,
    outB: b,
  };
}

/**
 * Loads the raw emblem artwork, runs perimeter BFS flood-fill to strip parchment & corner watermark
 * cleanly, splits into Wolves & Dragon layers, and samples 3D colored particles for scroll dissolution.
 */
export function buildSegmentedEmblemFromImage(
  img: HTMLImageElement,
  size = 1024,
  particleTargetCount = 7200
): SegmentedEmblemTextures {
  const master = document.createElement('canvas');
  master.width = size;
  master.height = size;
  const mCtx = master.getContext('2d', { willReadFrequently: true });
  if (!mCtx) {
    throw new Error('2D canvas unavailable for emblem segmentation');
  }

  // Draw emblem so circular center (0.5, 0.535) sits dead-center at (0.5, 0.5)
  const drawW = size * EMBLEM_DRAW_SCALE;
  const drawH = size * EMBLEM_DRAW_SCALE * (img.naturalHeight / Math.max(1, img.naturalWidth));
  const offsetX = size * 0.5 - EMBLEM_SRC_CENTER_X * drawW;
  const offsetY = size * 0.5 - EMBLEM_SRC_CENTER_Y * drawH;
  mCtx.clearRect(0, 0, size, size);
  mCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const imgData = mCtx.getImageData(0, 0, size, size);
  const px = imgData.data;
  const totalPixels = size * size;

  // Step 1: Remove faint Gemini star watermark & image edge padding without clipping Dragon horns
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = x / size;
      const v = y / size;
      const dx = u - 0.5;
      const dy = 0.5 - v;
      const rad = Math.hypot(dx, dy);
      if (u < 0.04 || u > 0.96 || v < 0.02 || v > 0.96 || (u > 0.82 && v > 0.82 && rad > 0.37)) {
        px[idx * 4 + 3] = 0;
      }
    }
  }

  // Step 2: Perimeter BFS flood-fill removing outer warm parchment background cleanly
  const visited = new Uint8Array(totalPixels);
  const bgMask = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let qHead = 0;
  let qTail = 0;

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    queue[qTail++] = idx;
  };

  for (let x = 0; x < size; x++) {
    enqueue(x);
    enqueue((size - 1) * size + x);
  }
  for (let y = 0; y < size; y++) {
    enqueue(y * size);
    enqueue(y * size + size - 1);
  }

  const protectedCoreR = EMBLEM_INNER_R_UV + 0.045;
  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % size;
    const y = (idx / size) | 0;
    const u = x / size;
    const v = y / size;
    const rad = Math.hypot(u - 0.5, 0.5 - v);

    // Shield inner wolves circle strictly against flood-fill intrusion
    if (rad < protectedCoreR) continue;

    const p4 = idx * 4;
    const alpha = px[p4 + 3];
    const isOuterVoid = alpha === 0;
    if (!isOuterVoid && !isParchmentTone(px[p4], px[p4 + 1], px[p4 + 2])) {
      continue;
    }

    bgMask[idx] = 1;
    if (x > 0) enqueue(idx - 1);
    if (x + 1 < size) enqueue(idx + 1);
    if (y > 0) enqueue(idx - size);
    if (y + 1 < size) enqueue(idx + size);
  }

  // Step 3: Clean stray isolated parchment pockets strictly outside the Dragon coil (e.g. whisker loops)
  for (let i = 0; i < totalPixels; i++) {
    if (bgMask[i]) continue;
    const x = i % size;
    const y = (i / size) | 0;
    const rad = Math.hypot(x / size - 0.5, 0.5 - y / size);
    if (rad > 0.385 && isParchmentTone(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])) {
      bgMask[i] = 1;
    }
  }

  // Soft 1-pixel fringe feather so dragon outline blends cleanly on dark obsidian background
  const alphaOut = new Uint8ClampedArray(totalPixels);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      if (bgMask[idx] || px[idx * 4 + 3] === 0) {
        alphaOut[idx] = 0;
        continue;
      }
      let bgNeighbors = 0;
      if (x > 0 && bgMask[idx - 1]) bgNeighbors++;
      if (x + 1 < size && bgMask[idx + 1]) bgNeighbors++;
      if (y > 0 && bgMask[idx - size]) bgNeighbors++;
      if (y + 1 < size && bgMask[idx + size]) bgNeighbors++;
      alphaOut[idx] = bgNeighbors > 0 ? Math.max(40, 255 - bgNeighbors * 55) : 255;
    }
  }

  // Step 4: Emit 5 segmented RGBA canvases + sample high-detail colored 3D particles
  const mkCanvas = () => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  };

  const wolvesLeftCanvas = mkCanvas();
  const wolvesRightCanvas = mkCanvas();
  const dragonLeftCanvas = mkCanvas();
  const dragonRightCanvas = mkCanvas();
  const dragonFullCanvas = mkCanvas();

  const wlImg = new ImageData(size, size);
  const wrImg = new ImageData(size, size);
  const dlImg = new ImageData(size, size);
  const drImg = new ImageData(size, size);
  const dfImg = new ImageData(size, size);

  const wlD = wlImg.data;
  const wrD = wrImg.data;
  const dlD = dlImg.data;
  const drD = drImg.data;
  const dfD = dfImg.data;

  const opaqueCandidates: number[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const a = alphaOut[idx];
      if (a === 0) continue;

      const p4 = idx * 4;
      const u = x / size;
      const v = y / size;
      const cls = classifyCenteredPixel(u, v, px[p4], px[p4 + 1], px[p4 + 2]);

      if (!cls.isDragon) {
        const aL = Math.round(a * cls.leftWeight);
        const aR = Math.round(a * cls.rightWeight);
        if (aL > 0) {
          wlD[p4] = cls.outR;
          wlD[p4 + 1] = cls.outG;
          wlD[p4 + 2] = cls.outB;
          wlD[p4 + 3] = aL;
        }
        if (aR > 0) {
          wrD[p4] = cls.outR;
          wrD[p4 + 1] = cls.outG;
          wrD[p4 + 2] = cls.outB;
          wrD[p4 + 3] = aR;
        }
      } else {
        dfD[p4] = cls.outR;
        dfD[p4 + 1] = cls.outG;
        dfD[p4 + 2] = cls.outB;
        dfD[p4 + 3] = a;

        const aL = Math.round(a * cls.leftWeight);
        const aR = Math.round(a * cls.rightWeight);
        if (aL > 0) {
          dlD[p4] = cls.outR;
          dlD[p4 + 1] = cls.outG;
          dlD[p4 + 2] = cls.outB;
          dlD[p4 + 3] = aL;
        }
        if (aR > 0) {
          drD[p4] = cls.outR;
          drD[p4 + 1] = cls.outG;
          drD[p4 + 2] = cls.outB;
          drD[p4 + 3] = aR;
        }
      }

      // Coarse stride sampling candidate for 3D scroll particles (~1 every 4px grid)
      if ((x & 3) === 0 && (y & 3) === 0 && a > 120) {
        opaqueCandidates.push(idx);
      }
    }
  }

  wolvesLeftCanvas.getContext('2d')?.putImageData(wlImg, 0, 0);
  wolvesRightCanvas.getContext('2d')?.putImageData(wrImg, 0, 0);
  dragonLeftCanvas.getContext('2d')?.putImageData(dlImg, 0, 0);
  dragonRightCanvas.getContext('2d')?.putImageData(drImg, 0, 0);
  dragonFullCanvas.getContext('2d')?.putImageData(dfImg, 0, 0);

  // Sample exact target number of true-color 3D particles deterministically
  const particles: EmblemParticleSample[] = [];
  const totalCand = opaqueCandidates.length;
  const step = Math.max(1, totalCand / Math.max(1, particleTargetCount));
  for (let i = 0; i < totalCand && particles.length < particleTargetCount; i += step) {
    const idx = opaqueCandidates[Math.floor(i)];
    const x = idx % size;
    const y = (idx / size) | 0;
    const p4 = idx * 4;
    const u = x / size;
    const v = y / size;
    const cls = classifyCenteredPixel(u, v, px[p4], px[p4 + 1], px[p4 + 2]);
    const lum = (0.299 * cls.outR + 0.587 * cls.outG + 0.114 * cls.outB) / 255;

    particles.push({
      x: (u - 0.5) * 6.0,
      y: (0.5 - v) * 6.0,
      z: (cls.isDragon ? 0.14 : 0.04) + lum * 0.14,
      r: cls.outR / 255,
      g: cls.outG / 255,
      b: cls.outB / 255,
      half: cls.rightWeight >= cls.leftWeight ? 1 : 0,
      isDragon: cls.isDragon,
      seed: ((particles.length * 0.6180339887498949) % 1) * Math.PI * 2,
    });
  }

  return {
    wolvesLeftCanvas,
    wolvesRightCanvas,
    dragonLeftCanvas,
    dragonRightCanvas,
    dragonFullCanvas,
    particles,
  };
}
