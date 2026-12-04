import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildSegmentedEmblemFromImage,
  SegmentedEmblemTextures,
  selectOptimalEmblemPreset,
} from '../utils/emblemSegmentation';
import { SculptureMode } from '../utils/sculptureTargets';

export interface HeroInteractionState {
  nx: number;
  ny: number;
  targetMorph: number;
  targetLeftReveal: number;
  targetRightReveal: number;
  pullEnergy: number;
  dragRotY: number;
  dragRotX: number;
  portalProgress: number;
}

interface HeroCanvas3DProps {
  focusSide: SculptureMode | null;
  interactionRef: MutableRefObject<HeroInteractionState>;
}

const RELIEF_VERTEX_SHADER = `
  uniform sampler2D uMap;
  uniform float uReliefDepth;
  uniform float uPointerX;
  uniform float uPointerY;
  uniform float uOpenT;
  uniform float uPull;
  varying vec2 vUv;
  varying float vLum;

  void main() {
    vUv = uv;
    vec4 tex = texture2D(uMap, uv);
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vLum = lum;

    vec3 pos = position;
    vec2 centered = uv - vec2(0.5);
    float distCenter = length(centered);

    // 3D sculptural relief depth + subtle outward cursor wake
    pos.z += tex.a * (0.08 + lum * uReliefDepth);
    vec2 ptr = vec2(uPointerX * 0.42, -uPointerY * 0.36);
    float wake = smoothstep(0.32, 0.0, length(centered - ptr));
    pos.z += wake * 0.16 * tex.a;

    // Radial iris expansion during Stage 3 gate fly-through
    float radialGrow = mix(1.0, 2.75, uOpenT);
    vec2 outDir = distCenter > 0.001 ? centered / distCenter : vec2(0.0);
    pos.xy = pos.xy * radialGrow + outDir * (uOpenT * 1.45 + uPull * 0.16);
    pos.z += uOpenT * (1.2 + distCenter * 1.8);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RELIEF_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uAlpha;
  uniform float uReveal;
  uniform float uDissolve;
  uniform float uPointerX;
  uniform float uPointerY;
  uniform float uOrbitGlint;
  uniform float uHeadlineDim;
  uniform float uSideBias;
  uniform float uTexSize;
  varying vec2 vUv;
  varying float vLum;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise2(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.02 || uAlpha < 0.005 || uReveal < 0.005) discard;

    // Surface relief normal computed from texture luminance gradient
    float stepUv = 1.0 / max(uTexSize, 256.0);
    float lumR = dot(texture2D(uMap, vUv + vec2(stepUv * 2.0, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
    float lumU = dot(texture2D(uMap, vUv + vec2(0.0, stepUv * 2.0)).rgb, vec3(0.299, 0.587, 0.114));
    vec3 normal = normalize(vec3((vLum - lumR) * 3.8, (vLum - lumU) * 3.8, 0.85));

    vec3 lightDir = normalize(vec3(uPointerX * 0.7 + 0.38, -uPointerY * 0.55 + 0.52, 0.95));
    float diff = max(dot(normal, lightDir), 0.0);
    vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(normal, halfVec), 0.0), 22.0);

    // Organic noise crystallization on hover + particle erosion on scroll
    float n = fbm(vUv * 11.5 + vec2(uSideBias * 3.1, 1.7));
    float radNorm = clamp(length(vUv - 0.5) / 0.48, 0.0, 1.0);
    float revealThreshold = n * 0.52 + (1.0 - radNorm) * 0.16;
    float revealMask = smoothstep(revealThreshold - 0.12, revealThreshold + 0.08, uReveal * 1.28);

    float dissolveThreshold = n * 0.68 + radNorm * 0.24;
    float dissolveCut = smoothstep(dissolveThreshold - 0.12, dissolveThreshold + 0.1, uDissolve * 1.18);
    float finalMask = revealMask * (1.0 - dissolveCut);

    if (finalMask < 0.015) discard;

    // Glowing silver-gold metallic edge right along the eroding / crystallizing particle seam
    float seamEdge = clamp(
      smoothstep(0.015, 0.35, finalMask) * (1.0 - smoothstep(0.45, 0.98, finalMask)),
      0.0,
      1.0
    );

    // Subtle legibility soften behind white САЙТЫ / МАРКЕТИНГ typography without muddying art
    float band = max(0.0, 1.0 - abs(vUv.y - 0.5) / 0.095) * uHeadlineDim * (1.0 - uDissolve);
    float textProtect = 1.0 - band * 0.22;

    vec3 col = tex.rgb * (0.86 + diff * 0.28) + vec3(0.96, 0.92, 0.82) * spec * 0.24;
    col += vec3(0.92, 0.84, 0.66) * (seamEdge * 0.72 + uOrbitGlint * 0.26);
    col *= textProtect;

    gl_FragColor = vec4(col, tex.a * finalMask * uAlpha);
  }
`;

const PARTICLE_VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aHalf;
  attribute float aIsDragon;
  attribute float aSeed;

  uniform float uTime;
  uniform float uLeftReveal;
  uniform float uRightReveal;
  uniform float uUnionT;
  uniform float uOrbitEased;
  uniform float uOpenT;
  uniform float uDissolve;
  uniform float uPointerX;
  uniform float uPointerY;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  float smooth01(float x) {
    float t = clamp(x, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    float rawReveal = aHalf < 0.5 ? uLeftReveal : uRightReveal;
    float reveal = smooth01(mix(rawReveal, 1.0, uUnionT));
    if (reveal < 0.005) {
      vAlpha = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      return;
    }

    vec3 pos = position;

    // Hover assembly swirl from scattered wings into crisp emblem
    float scatterT = 1.0 - reveal;
    float sideDir = aHalf < 0.5 ? -1.0 : 1.0;
    vec3 scatterOffset = vec3(
      sideDir * (1.35 + sin(aSeed * 7.0) * 0.75),
      cos(aSeed * 11.0) * 1.15,
      -1.8 - sin(aSeed * 5.0) * 0.7
    );
    pos += scatterOffset * scatterT;

    // Clockwise 360 dragon orbit matching dragonFullMesh during Stage 2
    if (aIsDragon > 0.5 && uOrbitEased > 0.0001) {
      float ang = -uOrbitEased * 6.2831853;
      float c = cos(ang);
      float s = sin(ang);
      pos.xy = vec2(pos.x * c - pos.y * s, pos.x * s + pos.y * c);
      pos.z += sin(uOrbitEased * 6.2831853 + aSeed) * 0.2;
    }

    // Scroll-driven organic 3D vortex dispersion when no portal direction is chosen
    float radNorm = clamp(length(position.xy) / 2.9, 0.0, 1.0);
    float bias = (aSeed / 6.2831853) * 0.36 + (1.0 - radNorm) * 0.14;
    float localDissolve = smooth01((uDissolve - bias * 0.52) / (1.0 - 0.52 * 0.48));

    if (localDissolve > 0.0001) {
      float dEase = localDissolve * localDissolve * (1.6 - 0.6 * localDissolve);
      vec2 pre = length(pos.xy) > 0.01 ? normalize(pos.xy) : vec2(0.0, 1.0);
      float drift = 1.65 + (sin(aSeed * 3.0) * 0.5 + 0.5) * 2.4;
      float swirlX = -pre.y * sin(dEase * 2.6 + aSeed) * 1.35;
      float swirlY = pre.x * cos(dEase * 2.3 + aSeed * 1.618) * 1.1;
      pos.x += (pre.x * drift + swirlX + cos(aSeed * 2.0) * 0.85) * dEase;
      pos.y += (pre.y * drift * 0.78 + 1.45 + swirlY) * dEase;
      pos.z += (sin(aSeed * 2.7) * 2.4 + 1.05) * dEase;
    }

    // Radial portal burst during Stage 3 gate fly-through
    vec2 outDir = length(pos.xy) > 0.01 ? normalize(pos.xy) : vec2(0.0, 1.0);
    float radialGrow = mix(1.0, 2.85, uOpenT);
    pos.xy = pos.xy * radialGrow + outDir * uOpenT * 1.75;
    pos.z += uOpenT * (1.6 + radNorm * 1.4);

    // Subtle cursor wake & breathing
    float ptrDist = length(pos.xy - vec2(uPointerX * 3.6, -uPointerY * 2.0));
    pos.z += smoothstep(1.3, 0.0, ptrDist) * 0.14 * reveal;
    pos.z += sin(uTime * 1.1 + aSeed) * 0.015 * reveal;

    // Particles intensify during crystallization, scroll dissolution, dragon orbit & gate flash
    float assembleGlow = sin(reveal * 3.14159265) * 0.9;
    float dissolveGlow = sin(localDissolve * 3.14159265) * 1.15;
    float orbitTrail = aIsDragon > 0.5 ? sin(uOrbitEased * 3.14159265) * 0.55 : 0.0;
    float gateBurst = uOpenT * 0.9;

    float activity = clamp(assembleGlow + dissolveGlow + orbitTrail + gateBurst, 0.0, 1.0);
    float shrink = 1.0 - pow(localDissolve, 1.45);
    vAlpha = activity * shrink * (1.0 - smooth01((uOpenT - 0.72) / 0.28));
    vColor = mix(aColor, vec3(0.95, 0.9, 0.76), activity * 0.28);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float baseSize = mix(24.0, 56.0, fract(aSeed * 3.17));
    gl_PointSize = clamp((baseSize * (0.55 + activity * 1.1) * shrink * uPixelRatio) / max(-mvPos.z, 1.5), 0.0, 28.0);
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.015) discard;
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r2 = dot(cxy, cxy);
    if (r2 > 1.0) discard;
    float soft = pow(1.0 - r2, 1.35);
    gl_FragColor = vec4(vColor, vAlpha * soft);
  }
`;

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function makeCanvasTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

export function HeroCanvas3D({ focusSide, interactionRef }: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  // Sync hover/active focusSide into smooth independent left/right reveal targets
  useEffect(() => {
    const st = interactionRef.current;
    if (focusSide === 'sites') {
      st.targetMorph = 0;
      st.targetLeftReveal = 1;
      st.targetRightReveal = 0;
    } else if (focusSide === 'marketing') {
      st.targetMorph = 1;
      st.targetLeftReveal = 0;
      st.targetRightReveal = 1;
    } else {
      st.targetLeftReveal = 0;
      st.targetRightReveal = 0;
    }
  }, [focusSide, interactionRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(pixelRatio);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const getBaseFov = (w: number) => (w < 640 ? 55 : 45);
    let currentBaseFov = getBaseFov(width);
    const camera = new THREE.PerspectiveCamera(currentBaseFov, width / height, 0.1, 60);
    camera.position.set(0, 0.08, 9.5);

    const sculptureGroup = new THREE.Group();
    sculptureGroup.scale.setScalar(width < height ? 0.6 : 1);
    scene.add(sculptureGroup);

    const reliefGeo = new THREE.PlaneGeometry(6.0, 6.0, 36, 36);
    const placeholderTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    placeholderTex.needsUpdate = true;

    const isCoarsePointer =
      window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const emblemPreset = selectOptimalEmblemPreset({
      viewportWidth: width,
      isCoarsePointer,
      isSoftwareGl,
    });

    const createReliefMaterial = (sideBias: number, reliefDepth: number) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: placeholderTex },
          uAlpha: { value: 0 },
          uReveal: { value: 0 },
          uDissolve: { value: 0 },
          uReliefDepth: { value: reliefDepth },
          uPointerX: { value: 0 },
          uPointerY: { value: 0 },
          uOpenT: { value: 0 },
          uPull: { value: 0 },
          uOrbitGlint: { value: 0 },
          uHeadlineDim: { value: 1 },
          uSideBias: { value: sideBias },
          uTexSize: { value: emblemPreset.size },
        },
        vertexShader: RELIEF_VERTEX_SHADER,
        fragmentShader: RELIEF_FRAGMENT_SHADER,
      });

    const wolvesLeftMat = createReliefMaterial(0.0, 0.18);
    const wolvesRightMat = createReliefMaterial(1.0, 0.18);
    const dragonLeftMat = createReliefMaterial(0.3, 0.28);
    const dragonRightMat = createReliefMaterial(0.7, 0.28);
    const dragonFullMat = createReliefMaterial(0.5, 0.3);

    const wolvesLeftMesh = new THREE.Mesh(reliefGeo, wolvesLeftMat);
    const wolvesRightMesh = new THREE.Mesh(reliefGeo, wolvesRightMat);
    const dragonLeftMesh = new THREE.Mesh(reliefGeo, dragonLeftMat);
    const dragonRightMesh = new THREE.Mesh(reliefGeo, dragonRightMat);
    const dragonFullMesh = new THREE.Mesh(reliefGeo, dragonFullMat);

    wolvesLeftMesh.position.z = 0.02;
    wolvesRightMesh.position.z = 0.03;
    dragonLeftMesh.position.z = 0.12;
    dragonRightMesh.position.z = 0.13;
    dragonFullMesh.position.z = 0.15;

    sculptureGroup.add(
      wolvesLeftMesh,
      wolvesRightMesh,
      dragonLeftMesh,
      dragonRightMesh,
      dragonFullMesh
    );

    const particleGeo = new THREE.BufferGeometry();
    const particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLeftReveal: { value: 0 },
        uRightReveal: { value: 0 },
        uUnionT: { value: 0 },
        uOrbitEased: { value: 0 },
        uOpenT: { value: 0 },
        uDissolve: { value: 0 },
        uPointerX: { value: 0 },
        uPointerY: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
    });

    const particleCloud = new THREE.Points(particleGeo, particleMat);
    particleCloud.frustumCulled = false;
    sculptureGroup.add(particleCloud);

    let scrollProgress = Math.min(
      1.2,
      Math.max(0, window.scrollY / Math.max(window.innerHeight, 600))
    );
    const onScroll = () => {
      scrollProgress = Math.min(
        1.2,
        Math.max(0, window.scrollY / Math.max(window.innerHeight, 600))
      );
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    let currentLeftReveal = interactionRef.current.targetLeftReveal;
    let currentRightReveal = interactionRef.current.targetRightReveal;
    let currentPull = 0;
    let currentPortal = interactionRef.current.portalProgress || 0;
    let currentDissolve =
      currentPortal > 0.001
        ? 0
        : THREE.MathUtils.clamp((scrollProgress - 0.03) / 0.52, 0, 1);

    let disposed = false;
    let isVisible = true;
    let emblemReady = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0.6;
    const createdTextures: THREE.Texture[] = [];

    let triedFallback = false;
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = 'high';
    img.src = emblemPreset.src;
    img.onerror = () => {
      if (disposed || triedFallback) return;
      triedFallback = true;
      img.src = emblemPreset.fallbackSrc;
    };
    img.onload = () => {
      if (disposed) return;
      const segmented: SegmentedEmblemTextures = buildSegmentedEmblemFromImage(
        img,
        emblemPreset.size,
        emblemPreset.particleCount
      );
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      const tWolvesL = makeCanvasTexture(segmented.wolvesLeftCanvas, maxAniso);
      const tWolvesR = makeCanvasTexture(segmented.wolvesRightCanvas, maxAniso);
      const tDragonL = makeCanvasTexture(segmented.dragonLeftCanvas, maxAniso);
      const tDragonR = makeCanvasTexture(segmented.dragonRightCanvas, maxAniso);
      const tDragonF = makeCanvasTexture(segmented.dragonFullCanvas, maxAniso);
      createdTextures.push(tWolvesL, tWolvesR, tDragonL, tDragonR, tDragonF);

      wolvesLeftMat.uniforms.uMap.value = tWolvesL;
      wolvesRightMat.uniforms.uMap.value = tWolvesR;
      dragonLeftMat.uniforms.uMap.value = tDragonL;
      dragonRightMat.uniforms.uMap.value = tDragonR;
      dragonFullMat.uniforms.uMap.value = tDragonF;

      const count = segmented.particles.length;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const halves = new Float32Array(count);
      const dragons = new Float32Array(count);
      const seeds = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const pt = segmented.particles[i];
        positions[i * 3] = pt.x;
        positions[i * 3 + 1] = pt.y;
        positions[i * 3 + 2] = pt.z;
        colors[i * 3] = pt.r;
        colors[i * 3 + 1] = pt.g;
        colors[i * 3 + 2] = pt.b;
        halves[i] = pt.half;
        dragons[i] = pt.isDragon ? 1 : 0;
        seeds[i] = pt.seed;
      }

      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      particleGeo.setAttribute('aHalf', new THREE.BufferAttribute(halves, 1));
      particleGeo.setAttribute('aIsDragon', new THREE.BufferAttribute(dragons, 1));
      particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
      particleGeo.computeBoundingSphere();

      emblemReady = true;
      renderSingleFrame(0.016);
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const st = interactionRef.current;
      const targetDissolveNow =
        st.portalProgress > 0.001
          ? 0
          : THREE.MathUtils.clamp((scrollProgress - 0.03) / 0.52, 0, 1);
      const isAnimating =
        !emblemReady ||
        st.portalProgress > 0.001 ||
        Math.abs(currentLeftReveal - st.targetLeftReveal) > 0.015 ||
        Math.abs(currentRightReveal - st.targetRightReveal) > 0.015 ||
        Math.abs(currentDissolve - targetDissolveNow) > 0.01;
      const delayMs = isAnimating ? 20 : 85;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, delayMs);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 4);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, delayMs);
        }
      };
      frameId = window.setTimeout(poll, 4);
    }

    const renderSingleFrame = (dt: number) => {
      elapsed += dt;
      const st = interactionRef.current;

      currentLeftReveal = THREE.MathUtils.damp(
        currentLeftReveal,
        st.targetLeftReveal,
        st.targetLeftReveal > currentLeftReveal ? 2.2 : 2.9,
        dt
      );
      currentRightReveal = THREE.MathUtils.damp(
        currentRightReveal,
        st.targetRightReveal,
        st.targetRightReveal > currentRightReveal ? 2.2 : 2.9,
        dt
      );
      currentPull = THREE.MathUtils.damp(currentPull, st.pullEnergy, 6.0, dt);
      st.pullEnergy = THREE.MathUtils.damp(st.pullEnergy, 0, 3.5, dt);

      if (st.portalProgress > 0) {
        currentPortal = st.portalProgress;
      } else {
        currentPortal = THREE.MathUtils.damp(currentPortal, 0, 8, dt);
      }

      const targetDissolve =
        currentPortal > 0.001
          ? 0
          : THREE.MathUtils.clamp((scrollProgress - 0.03) / 0.52, 0, 1);
      currentDissolve = THREE.MathUtils.damp(currentDissolve, targetDissolve, 5.8, dt);

      // 3-Stage Portal Choreography
      const unionRaw = THREE.MathUtils.clamp(currentPortal / 0.28, 0, 1);
      const unionT = unionRaw * unionRaw * (3 - 2 * unionRaw);
      const orbitRaw = THREE.MathUtils.clamp((currentPortal - 0.28) / 0.4, 0, 1);
      const orbitEased =
        orbitRaw * orbitRaw * orbitRaw * (orbitRaw * (orbitRaw * 6 - 15) + 10);
      const openRaw = THREE.MathUtils.clamp((currentPortal - 0.68) / 0.32, 0, 1);
      const openT = openRaw * openRaw * (2.2 - 1.2 * openRaw);

      // Camera fly-through only after dragon completes full 360 orbit (0.68..1.0)
      const easeInCubic = openRaw * openRaw * openRaw;
      const restingCamZ = 9.5 + scrollProgress * 2.2;
      const targetCamZ = THREE.MathUtils.lerp(restingCamZ, 1.85, easeInCubic);

      camera.position.z =
        openRaw > 0.001
          ? targetCamZ
          : THREE.MathUtils.damp(camera.position.z, restingCamZ, 6.0, dt);

      const targetFov = THREE.MathUtils.lerp(currentBaseFov, currentBaseFov + 16, easeInCubic);
      if (Math.abs(camera.fov - targetFov) > 0.04) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      sculptureGroup.position.y = THREE.MathUtils.damp(
        sculptureGroup.position.y,
        scrollProgress * 0.65 * (1 - currentPortal),
        6.0,
        dt
      );
      sculptureGroup.rotation.z = THREE.MathUtils.damp(
        sculptureGroup.rotation.z,
        -scrollProgress * 0.14 * (1 - currentPortal),
        6.0,
        dt
      );

      const isPortrait = camera.aspect < 1;
      const portraitScale = isPortrait ? THREE.MathUtils.lerp(0.6, 0.9, currentPortal) : 1;
      sculptureGroup.scale.setScalar(
        THREE.MathUtils.damp(sculptureGroup.scale.x, portraitScale, 6, dt)
      );

      // Cursor tilt + 3D banking during Dragon Ouroboros 360-degree sweep
      const pointerDamp = 1 - Math.min(1, currentPortal * 1.4);
      const orbitBankY = Math.sin(orbitRaw * Math.PI * 2) * 0.22;
      const orbitBankX = Math.sin(orbitRaw * Math.PI) * 0.14;

      sculptureGroup.rotation.y = THREE.MathUtils.damp(
        sculptureGroup.rotation.y,
        (st.nx * 0.2 + st.dragRotY) * pointerDamp + scrollProgress * 0.22 + orbitBankY,
        4.8,
        dt
      );
      sculptureGroup.rotation.x = THREE.MathUtils.damp(
        sculptureGroup.rotation.x,
        (-st.ny * 0.14 + st.dragRotX) * pointerDamp + orbitBankX,
        4.8,
        dt
      );

      // Gentle horizontal framing bias on single-side hover, centering seamlessly on union
      const shiftLeftX = -0.22 * (1 - unionT) * currentLeftReveal;
      const shiftRightX = 0.22 * (1 - unionT) * currentRightReveal;
      wolvesLeftMesh.position.x = shiftLeftX;
      dragonLeftMesh.position.x = shiftLeftX;
      wolvesRightMesh.position.x = shiftRightX;
      dragonRightMesh.position.x = shiftRightX;

      // Smooth crossfade to unified 360-rotating dragon mesh once halves lock together
      const fullDragonMix = THREE.MathUtils.clamp((unionT - 0.65) / 0.35, 0, 1);
      dragonFullMesh.rotation.z = -orbitEased * Math.PI * 2;
      dragonFullMesh.position.z = 0.15 + Math.sin(orbitEased * Math.PI * 2) * 0.18 * (1 - openT);

      const effectiveLeft = THREE.MathUtils.lerp(currentLeftReveal, 1, unionT);
      const effectiveRight = THREE.MathUtils.lerp(currentRightReveal, 1, unionT);
      const gateUnlockFlash = Math.exp(-Math.pow((currentPortal - 0.68) / 0.08, 2));
      const fadeOutGate = 1 - Math.pow(openT, 1.8);
      const baseAlpha = emblemReady ? fadeOutGate : 0;

      const updateReliefUniforms = (
        mat: THREE.ShaderMaterial,
        reveal: number,
        alphaMul: number
      ) => {
        const u = mat.uniforms;
        u.uAlpha.value = baseAlpha * alphaMul;
        u.uReveal.value = reveal;
        u.uDissolve.value = currentDissolve;
        u.uPointerX.value = st.nx;
        u.uPointerY.value = st.ny;
        u.uOpenT.value = openT;
        u.uPull.value = currentPull;
        u.uOrbitGlint.value = gateUnlockFlash;
        u.uHeadlineDim.value = 1 - unionT;
      };

      updateReliefUniforms(wolvesLeftMat, effectiveLeft, 1);
      updateReliefUniforms(wolvesRightMat, effectiveRight, 1);
      updateReliefUniforms(dragonLeftMat, effectiveLeft, 1 - fullDragonMix);
      updateReliefUniforms(dragonRightMat, effectiveRight, 1 - fullDragonMix);
      updateReliefUniforms(dragonFullMat, Math.min(effectiveLeft, effectiveRight), fullDragonMix);

      const pu = particleMat.uniforms;
      pu.uTime.value = elapsed;
      pu.uLeftReveal.value = emblemReady ? currentLeftReveal : 0;
      pu.uRightReveal.value = emblemReady ? currentRightReveal : 0;
      pu.uUnionT.value = unionT;
      pu.uOrbitEased.value = orbitEased;
      pu.uOpenT.value = openT;
      pu.uDissolve.value = currentDissolve;
      pu.uPointerX.value = st.nx;
      pu.uPointerY.value = st.ny;

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, isSoftwareGl ? 0.22 : 0.05);
      lastTime = now;

      renderSingleFrame(dt);

      if (prefersReduced) {
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisible = entry.isIntersecting;
              if (isVisible && !prefersReduced && !frameId) {
                lastTime = performance.now();
                tick();
              } else if (!isVisible && frameId) {
                window.cancelAnimationFrame(frameId);
                window.clearTimeout(frameId);
                frameId = 0;
              }
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer) {
      observer.observe(container);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      currentBaseFov = getBaseFov(w);
      camera.aspect = w / h;
      camera.fov = currentBaseFov;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      sculptureGroup.scale.setScalar(
        w < h ? THREE.MathUtils.lerp(0.6, 0.9, currentPortal) : 1
      );
      renderSingleFrame(0);
    };
    window.addEventListener('resize', onResize);

    renderSingleFrame(0.016);
    if (!prefersReduced) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      reliefGeo.dispose();
      wolvesLeftMat.dispose();
      wolvesRightMat.dispose();
      dragonLeftMat.dispose();
      dragonRightMat.dispose();
      dragonFullMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      placeholderTex.dispose();
      createdTextures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactionRef]);

  if (fallbackActive) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        {focusSide && (
          <div
            className={`h-64 w-64 rounded-full bg-white/10 blur-3xl transition-transform duration-700 ${
              focusSide === 'sites' ? '-translate-x-24' : 'translate-x-24'
            }`}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="h-full w-full"
      aria-hidden="true"
    />
  );
}
