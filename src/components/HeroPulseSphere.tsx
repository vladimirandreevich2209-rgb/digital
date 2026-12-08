import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import {
  buildAccretionParticles,
  buildGeodesicSphereMesh,
  buildHarmonicParticles,
  dampScalar,
  evaluateBackgroundRingProgress,
  evaluateBlackHolePortal,
  evaluateCosmicSpiralPortal,
  evaluateHeartbeatEnvelope,
  getModeTargets,
  PORTAL_DURATION_MS,
  PulseDirectionMode,
} from '../utils/pulseSphereMath';

export interface SpherePointerState {
  nx: number;
  ny: number;
  pointerActive: boolean;
}

interface HeroPulseSphereProps {
  focusSide: PulseDirectionMode | null;
  launchingSide?: PulseDirectionMode | null;
  pointerRef: MutableRefObject<SpherePointerState>;
}

const PARTICLE_BUCKET_COUNT = 4;
const PARTICLE_BAND_COUNT = 3;
const PARTICLE_BUCKET_ALPHAS = [0.16, 0.28, 0.41, 0.56] as const;

export function HeroPulseSphere({
  focusSide,
  launchingSide = null,
  pointerRef,
}: HeroPulseSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const focusSideRef = useRef<PulseDirectionMode | null>(focusSide);
  focusSideRef.current = focusSide;

  const launchingSideRef = useRef<PulseDirectionMode | null>(launchingSide);
  const portalTriggerRef = useRef<((side: PulseDirectionMode | null) => void) | null>(null);

  const mesh = useMemo(() => buildGeodesicSphereMesh(1), []);
  const particles = useMemo(() => buildHarmonicParticles(260), []);
  const accretionDust = useMemo(() => buildAccretionParticles(150), []);

  useEffect(() => {
    const prev = launchingSideRef.current;
    launchingSideRef.current = launchingSide;
    if (launchingSide && prev !== launchingSide) {
      portalTriggerRef.current?.(launchingSide);
    } else if (!launchingSide && prev) {
      portalTriggerRef.current?.(null);
    }
  }, [launchingSide]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const vertCount = mesh.vertices.length;
    const vxArr = new Float32Array(vertCount);
    const vyArr = new Float32Array(vertCount);
    const vzArr = new Float32Array(vertCount);
    const vOrigX = new Float32Array(vertCount);

    const pCount = particles.length;
    const totalBuckets = PARTICLE_BUCKET_COUNT * PARTICLE_BAND_COUNT;
    const bucketXs: number[][] = Array.from({ length: totalBuckets }, () => []);
    const bucketYs: number[][] = Array.from({ length: totalBuckets }, () => []);
    const bucketRs: number[][] = Array.from({ length: totalBuckets }, () => []);

    const coreCache = document.createElement('canvas');
    const coreCtx = coreCache.getContext('2d');
    let cachedCoreRadius = 0;

    let width = 1280;
    let height = 720;
    let dpr = 1;
    let portalStartTime: number | null = null;

    const rebuildCoreCache = (coreR: number) => {
      if (!coreCtx) return;
      const pad = Math.ceil(coreR * 0.75);
      const size = Math.ceil((coreR + pad) * 2);
      coreCache.width = Math.max(2, Math.round(size * dpr));
      coreCache.height = Math.max(2, Math.round(size * dpr));
      coreCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      coreCtx.clearRect(0, 0, size, size);

      const mid = size * 0.5;
      const leftAura = coreCtx.createRadialGradient(
        mid - coreR * 0.45,
        mid,
        coreR * 0.25,
        mid - coreR * 0.25,
        mid,
        coreR * 1.72
      );
      leftAura.addColorStop(0, 'rgba(148, 163, 184, 0.11)');
      leftAura.addColorStop(1, 'rgba(7, 9, 13, 0)');
      coreCtx.fillStyle = leftAura;
      coreCtx.beginPath();
      coreCtx.arc(mid, mid, coreR * 1.72, 0, Math.PI * 2);
      coreCtx.fill();

      const rightAura = coreCtx.createRadialGradient(
        mid + coreR * 0.45,
        mid,
        coreR * 0.2,
        mid + coreR * 0.25,
        mid,
        coreR * 1.72
      );
      rightAura.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
      rightAura.addColorStop(0.55, 'rgba(52, 211, 153, 0.045)');
      rightAura.addColorStop(1, 'rgba(7, 9, 13, 0)');
      coreCtx.fillStyle = rightAura;
      coreCtx.beginPath();
      coreCtx.arc(mid, mid, coreR * 1.72, 0, Math.PI * 2);
      coreCtx.fill();

      const coreGrad = coreCtx.createRadialGradient(
        mid - coreR * 0.36,
        mid - coreR * 0.34,
        coreR * 0.06,
        mid,
        mid,
        coreR
      );
      coreGrad.addColorStop(0, '#323C4D');
      coreGrad.addColorStop(0.42, '#161C26');
      coreGrad.addColorStop(0.82, '#0A0D13');
      coreGrad.addColorStop(1, '#06080C');
      coreCtx.fillStyle = coreGrad;
      coreCtx.beginPath();
      coreCtx.arc(mid, mid, coreR, 0, Math.PI * 2);
      coreCtx.fill();

      cachedCoreRadius = coreR;
    };

    const computeLayout = (w: number, h: number, fullViewport: boolean) => {
      const isCompact = w < 768;
      const baseR = isCompact
        ? Math.min(w * 0.41, h * 0.27)
        : Math.min(w * 0.23, h * 0.34, 278);
      const boxW = fullViewport ? w : Math.min(w, Math.ceil(baseR * 3.55));
      const boxH = fullViewport ? h : Math.min(h, Math.ceil(baseR * 3.55));
      return { baseR, boxW, boxH };
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const isLaunching = Boolean(launchingSideRef.current);
      const layout = computeLayout(Math.max(w, 280), Math.max(h, 320), isLaunching);
      width = layout.boxW;
      height = layout.boxH;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      rebuildCoreCache(layout.baseR * 0.78);
    };
    resize();

    let sitesAmount = 0.5;
    let marketingAmount = 0.5;
    let tiltX = 0;
    let tiltY = 0;
    let rotAngle = 0.35;
    let scrollDissolve = 0;
    let targetScrollDissolve = 0;
    let rafId = 0;
    let paceTimerId = 0;
    let isVisible = true;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const updateScrollDissolve = () => {
      const sy = window.scrollY;
      targetScrollDissolve = Math.min(
        1,
        Math.max(0, sy / Math.max(window.innerHeight * 0.72, 360))
      );
    };
    updateScrollDissolve();
    window.addEventListener('scroll', updateScrollDissolve, { passive: true });
    window.addEventListener('resize', resize);

    const drawBlackHolePortal = (
      cx: number,
      cy: number,
      baseR: number,
      p: number,
      dt: number
    ) => {
      const bh = evaluateBlackHolePortal(p);
      rotAngle += dt * (0.45 + p * 3.4);

      const horizonR = baseR * bh.horizonRadiusScale;
      const maxSpan = Math.hypot(width, height);

      // Subtle space-time gravitational darkening backdrop tightening around the vortex
      const spaceGrad = ctx.createRadialGradient(
        cx,
        cy,
        horizonR * 0.85,
        cx,
        cy,
        Math.max(horizonR * 3.1, maxSpan * 0.75)
      );
      spaceGrad.addColorStop(0, 'rgba(4, 6, 9, 0.95)');
      spaceGrad.addColorStop(0.32, `rgba(15, 23, 42, ${(0.42 * bh.lensingRingOpacity).toFixed(2)})`);
      spaceGrad.addColorStop(0.7, 'rgba(7, 9, 13, 0.65)');
      spaceGrad.addColorStop(1, 'rgba(7, 9, 13, 0.92)');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // Accretion disk rings & streaking matter spiralling steeply into the singularity
      ctx.save();
      const tiltCos = 0.38 - p * 0.14;
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const ringRadius =
          horizonR * (1.28 + rIdx * 0.42) + baseR * (1 - p) * (0.35 + rIdx * 0.25);
        const alpha = bh.lensingRingOpacity * (0.42 - rIdx * 0.1);
        if (alpha <= 0.01) continue;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          ringRadius,
          ringRadius * Math.max(0.18, tiltCos),
          -0.24 + p * 0.18,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle =
          rIdx === 0
            ? `rgba(226, 232, 240, ${alpha.toFixed(2)})`
            : `rgba(148, 163, 184, ${alpha.toFixed(2)})`;
        ctx.lineWidth = rIdx === 0 ? 2.4 : 1.2;
        ctx.stroke();
      }

      // Accretion dust trails spiraling inward
      ctx.beginPath();
      for (let i = 0; i < accretionDust.length; i++) {
        const d = accretionDust[i];
        const pull = Math.pow(p, 1.35);
        const rOrb =
          baseR *
            (d.radiusNorm * (1 - pull * 0.72)) *
            (1 + Math.pow(p, 2.2) * 1.35) +
          horizonR * 0.92;
        const aNow = d.angle + bh.spinAngleOffset * d.speed;
        const aPrev = aNow - (0.14 + p * 0.42) * d.speed;

        const rotTilt = -0.24 + d.tiltOffset;
        const cosT = Math.cos(rotTilt);
        const sinT = Math.sin(rotTilt);

        const lx1 = Math.cos(aPrev) * rOrb;
        const ly1 = Math.sin(aPrev) * rOrb * 0.38;
        const lx2 = Math.cos(aNow) * rOrb;
        const ly2 = Math.sin(aNow) * rOrb * 0.38;

        const sx1 = cx + lx1 * cosT - ly1 * sinT;
        const sy1 = cy + lx1 * sinT + ly1 * cosT;
        const sx2 = cx + lx2 * cosT - ly2 * sinT;
        const sy2 = cy + lx2 * sinT + ly2 * cosT;

        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx2, sy2);
      }
      ctx.strokeStyle = `rgba(203, 213, 225, ${(0.48 * bh.lensingRingOpacity).toFixed(2)})`;
      ctx.lineWidth = 1.35;
      ctx.stroke();
      ctx.restore();

      // Geodesic Wireframe Crystal sucked & shear-twisted into the Black Hole
      const cosX = Math.cos(0.32 + p * 0.8);
      const sinX = Math.sin(0.32 + p * 0.8);
      const cameraDive = 1 + Math.pow(p, 2.4) * 3.1;
      const wireRadius = baseR * 1.12 * bh.wirePullFactor * cameraDive;

      for (let i = 0; i < vertCount; i++) {
        const v = mesh.vertices[i];
        // Relativistic frame-dragging: equator twists faster than poles
        const twist = bh.spinAngleOffset * (1.25 - Math.abs(v.y) * 0.45);
        const cosY = Math.cos(rotAngle + twist);
        const sinY = Math.sin(rotAngle + twist);

        const rx = v.x * cosY + v.z * sinY;
        const rz1 = -v.x * sinY + v.z * cosY;
        const ry = v.y * cosX - rz1 * sinX;
        const rz = v.y * sinX + rz1 * cosX;

        const persp = 3.2 / Math.max(0.45, 3.2 - rz * 0.85);
        vxArr[i] = cx + rx * wireRadius * persp;
        vyArr[i] = cy + ry * wireRadius * persp;
        vzArr[i] = rz;
      }

      const wireFade = Math.max(0, 1 - Math.max(0, p - 0.65) / 0.35);
      if (wireFade > 0.02) {
        ctx.beginPath();
        for (let e = 0; e < mesh.edges.length; e++) {
          const { a, b } = mesh.edges[e];
          ctx.moveTo(vxArr[a], vyArr[a]);
          ctx.lineTo(vxArr[b], vyArr[b]);
        }
        ctx.strokeStyle = `rgba(148, 163, 184, ${(0.62 * wireFade).toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i < vertCount; i++) {
          const rDot = 2.0 + Math.max(0, vzArr[i]) * 1.8;
          ctx.moveTo(vxArr[i] + rDot, vyArr[i]);
          ctx.arc(vxArr[i], vyArr[i], rDot, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(226, 232, 240, ${(0.75 * wireFade).toFixed(2)})`;
        ctx.fill();
      }

      // Gravitational Photon Ring (bright silver-steel halo curving around Schwarzschild Void)
      if (bh.lensingRingOpacity > 0.02) {
        const haloGrad = ctx.createRadialGradient(
          cx,
          cy,
          horizonR * 0.9,
          cx,
          cy,
          horizonR * 1.48
        );
        haloGrad.addColorStop(0, 'rgba(4, 6, 9, 1)');
        haloGrad.addColorStop(
          0.16,
          `rgba(226, 232, 240, ${(bh.lensingRingOpacity * 0.78).toFixed(2)})`
        );
        haloGrad.addColorStop(
          0.38,
          `rgba(148, 163, 184, ${(bh.lensingRingOpacity * 0.32).toFixed(2)})`
        );
        haloGrad.addColorStop(1, 'rgba(7, 9, 13, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, horizonR * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pitch-black Event Horizon Singularity Core swallowing the camera
      ctx.beginPath();
      ctx.arc(cx, cy, horizonR * 0.98, 0, Math.PI * 2);
      ctx.fillStyle = '#05070B';
      ctx.fill();

      // Razor-thin inner photon ring border + asymmetric relativistic Doppler arc
      if (bh.lensingRingOpacity > 0.04) {
        ctx.beginPath();
        ctx.arc(cx, cy, horizonR * 1.02, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(226, 232, 240, ${(bh.lensingRingOpacity * 0.88).toFixed(2)})`;
        ctx.lineWidth = 2.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          horizonR * 1.05,
          Math.PI * 0.92 + p * 0.8,
          Math.PI * 1.72 + p * 0.8
        );
        ctx.strokeStyle = `rgba(248, 250, 252, ${(bh.lensingRingOpacity * 0.92).toFixed(2)})`;
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }

      // Seamless final settle into DirectionHub obsidian backdrop
      if (bh.blackoutAlpha > 0.01) {
        ctx.fillStyle = `rgba(7, 9, 13, ${bh.blackoutAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawCosmicSpiralPortal = (
      cx: number,
      cy: number,
      baseR: number,
      p: number
    ) => {
      const sp = evaluateCosmicSpiralPortal(p);
      const maxSpan = Math.hypot(width, height);

      // Deep space + luminous emerald spiral nebula core
      ctx.fillStyle = 'rgba(7, 9, 13, 0.88)';
      ctx.fillRect(0, 0, width, height);

      const nebulaGrad = ctx.createRadialGradient(
        cx,
        cy,
        baseR * 0.05,
        cx,
        cy,
        Math.max(baseR * 1.85, maxSpan * 0.55)
      );
      nebulaGrad.addColorStop(
        0,
        `rgba(167, 243, 208, ${(0.34 * sp.coreGlowOpacity).toFixed(2)})`
      );
      nebulaGrad.addColorStop(
        0.24,
        `rgba(52, 211, 153, ${(0.36 * sp.coreGlowOpacity).toFixed(2)})`
      );
      nebulaGrad.addColorStop(
        0.55,
        `rgba(16, 185, 129, ${(0.16 * sp.coreGlowOpacity).toFixed(2)})`
      );
      nebulaGrad.addColorStop(1, 'rgba(7, 9, 13, 0)');
      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, width, height);

      // Twisting logarithmic galaxy spiral arms (3 architectural curves pulling inward)
      ctx.save();
      for (let arm = 0; arm < 3; arm++) {
        const armOffset = (arm * Math.PI * 2) / 3;
        ctx.beginPath();
        const steps = 84;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const rArm =
            (baseR * 0.14 + u * maxSpan * 0.62) * (1 - sp.inwardSuction * 0.28);
          const theta = armOffset + u * Math.PI * 2.5 - sp.twistAngle * (1.2 - u * 0.45);
          const ax = cx + Math.cos(theta) * rArm;
          const ay = cy + Math.sin(theta) * rArm * 0.88;
          if (s === 0) ctx.moveTo(ax, ay);
          else ctx.lineTo(ax, ay);
        }
        ctx.strokeStyle = `rgba(52, 211, 153, ${(0.34 * sp.coreGlowOpacity).toFixed(2)})`;
        ctx.lineWidth = 3.0;
        ctx.stroke();
      }
      ctx.restore();

      // 3-Arm Cosmic Spiral Particle Vortex & Hyperspace Warp Streaks
      for (let b = 0; b < bucketXs.length; b++) {
        bucketXs[b].length = 0;
        bucketYs[b].length = 0;
        bucketRs[b].length = 0;
      }

      const streakFade = sp.streakIntensity;
      ctx.beginPath();
      for (let i = 0; i < pCount; i++) {
        const pt = particles[i];
        const armIndex = i % 3;
        const armAngle = (armIndex * Math.PI * 2) / 3;

        // Blend spherical position cleanly into 3 swirling logarithmic galaxy spiral arms
        const radialNorm = 0.22 + (pt.phi / Math.PI) * 1.45 + pt.seed * 0.28;
        const rBase =
          baseR * radialNorm * (1 - sp.inwardSuction * 0.42) * (0.65 + sp.tunnelZoom * 0.26);
        const spiralAngle =
          armAngle +
          radialNorm * 2.45 +
          (pt.theta - Math.PI) * (0.45 * (1 - p * 0.72)) -
          sp.twistAngle * (1.35 - radialNorm * 0.24);

        const prevAngle = spiralAngle + 0.18 + streakFade * 0.34;
        const prevRadius = rBase * (0.86 - streakFade * 0.12);

        const x2 = cx + Math.cos(spiralAngle) * rBase;
        const y2 = cy + Math.sin(spiralAngle) * rBase * 0.9;
        const x1 = cx + Math.cos(prevAngle) * prevRadius;
        const y1 = cy + Math.sin(prevAngle) * prevRadius * 0.9;

        if (streakFade > 0.08) {
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }

        const band = Math.min(PARTICLE_BAND_COUNT - 1, Math.max(0, pt.band));
        const level = pt.seed > 0.65 ? 3 : pt.seed > 0.32 ? 2 : 1;
        const bIdx = band * PARTICLE_BUCKET_COUNT + level;
        bucketXs[bIdx].push(x2);
        bucketYs[bIdx].push(y2);
        bucketRs[bIdx].push(1.1 + pt.seed * 1.65 + p * 0.8);
      }

      if (streakFade > 0.08) {
        ctx.strokeStyle = `rgba(52, 211, 153, ${(0.52 * streakFade).toFixed(2)})`;
        ctx.lineWidth = 1.45;
        ctx.stroke();
      }

      const particleFade = Math.max(0.15, 1 - sp.settleBlackAlpha * 0.85);
      for (let b = 0; b < bucketXs.length; b++) {
        const xs = bucketXs[b];
        const len = xs.length;
        if (len === 0) continue;
        const ys = bucketYs[b];
        const rs = bucketRs[b];
        const band = Math.floor(b / PARTICLE_BUCKET_COUNT);
        const level = b % PARTICLE_BUCKET_COUNT;
        const alpha = Math.min(0.9, PARTICLE_BUCKET_ALPHAS[level] * 1.45 * particleFade);

        ctx.beginPath();
        for (let j = 0; j < len; j++) {
          const x = xs[j];
          const y = ys[j];
          const r = rs[j];
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fillStyle =
          band === 0
            ? `rgba(110, 231, 183, ${alpha.toFixed(2)})`
            : band === 1
              ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
              : `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
        ctx.fill();
      }

      // Deep spiraling core depth rings pulled straight past the viewer
      for (let r = 0; r < 6; r++) {
        const loopProg = (r / 6 + p * 2.1) % 1;
        const ringR = baseR * (0.12 + Math.pow(loopProg, 1.6) * 2.6);
        const ringAlpha = (1 - loopProg) * 0.45 * sp.coreGlowOpacity;
        if (ringAlpha <= 0.02) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${ringAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Smooth final settle into DirectionHub obsidian backdrop
      if (sp.settleBlackAlpha > 0.01) {
        ctx.fillStyle = `rgba(7, 9, 13, ${sp.settleBlackAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawFrame = (dt: number) => {
      elapsed += dt;
      const parent = canvas.parentElement;
      const vw = parent ? parent.clientWidth : window.innerWidth;
      const vh = parent ? parent.clientHeight : window.innerHeight;
      const baseR =
        vw < 768
          ? Math.min(vw * 0.41, vh * 0.27)
          : Math.min(vw * 0.23, vh * 0.34, 278);

      const activeLaunch = launchingSideRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (activeLaunch && portalStartTime !== null) {
        const portalProgress = Math.min(
          1,
          (performance.now() - portalStartTime) / PORTAL_DURATION_MS
        );
        const cx = width * 0.5;
        const cy = height * 0.48;
        ctx.globalAlpha = 1;
        if (activeLaunch === 'sites') {
          drawBlackHolePortal(cx, cy, baseR, portalProgress, dt);
        } else {
          drawCosmicSpiralPortal(cx, cy, baseR, portalProgress);
        }
        return;
      }

      const targets = getModeTargets(focusSideRef.current);
      sitesAmount = dampScalar(sitesAmount, targets.sitesTarget, dt, 5.4);
      marketingAmount = dampScalar(marketingAmount, targets.marketingTarget, dt, 5.4);
      scrollDissolve = dampScalar(scrollDissolve, targetScrollDissolve, dt, 7.2);

      const ptr = pointerRef.current;
      const targetTiltY = ptr.pointerActive ? ptr.nx * 0.34 : 0;
      const targetTiltX = ptr.pointerActive ? -ptr.ny * 0.24 : 0;
      tiltY = dampScalar(tiltY, targetTiltY, dt, 5.0);
      tiltX = dampScalar(tiltX, targetTiltX, dt, 5.0);

      rotAngle += dt * (0.24 + sitesAmount * 0.16);

      const beat = evaluateHeartbeatEnvelope(elapsed);
      const ringProg = evaluateBackgroundRingProgress(elapsed);

      const cx = width * 0.5;
      const cy = height * 0.5;

      const fade = Math.max(0, 1 - scrollDissolve * 1.15);
      if (fade <= 0.01) return;
      ctx.globalAlpha = fade;

      const coreR = baseR * 0.78;
      if (Math.abs(coreR - cachedCoreRadius) > 1) {
        rebuildCoreCache(coreR);
      }
      const shellR = baseR * (1.06 + beat * 0.025 * marketingAmount);

      // 1. Subtle expanding background pulse ring every 1.8s (opacity 0.15 -> 0)
      const pulseRingR = baseR * (1.02 + ringProg * 0.68);
      const pulseRingAlpha = (1 - ringProg) * 0.15;
      if (pulseRingAlpha > 0.005) {
        ctx.beginPath();
        ctx.arc(cx, cy, pulseRingR, 0, Math.PI * 2);
        const isSitesFocused = sitesAmount > 0.72;
        ctx.strokeStyle = isSitesFocused
          ? `rgba(148, 163, 184, ${pulseRingAlpha.toFixed(3)})`
          : `rgba(16, 185, 129, ${pulseRingAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // 2. Blit cached matte graphite core + ambient dual halo
      const cacheCssSize = coreCache.width / dpr;
      ctx.drawImage(
        coreCache,
        cx - cacheCssSize * 0.5 + tiltY * 8,
        cy - cacheCssSize * 0.5 - tiltX * 6,
        cacheCssSize,
        cacheCssSize
      );

      // Split rim highlight around core
      ctx.beginPath();
      ctx.arc(cx + tiltY * 8, cy - tiltX * 6, coreR, Math.PI * 0.5, Math.PI * 1.5);
      ctx.strokeStyle = `rgba(148, 163, 184, ${(0.12 + sitesAmount * 0.2).toFixed(2)})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx + tiltY * 8, cy - tiltX * 6, coreR, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.strokeStyle = `rgba(16, 185, 129, ${(0.14 + marketingAmount * (0.2 + beat * 0.08)).toFixed(2)})`;
      ctx.lineWidth = 1.35;
      ctx.stroke();

      // Subtle central vertical divider hairline in neutral dual mode
      const splitBalance = Math.max(0, 1 - Math.abs(sitesAmount - 0.5) * 2.4);
      if (splitBalance > 0.04) {
        ctx.beginPath();
        ctx.moveTo(cx + tiltY * 10, cy - coreR * 0.9);
        ctx.lineTo(cx + tiltY * 10, cy + coreR * 0.9);
        ctx.strokeStyle = `rgba(148, 163, 184, ${(0.15 * splitBalance).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 3. Emerald concentric heartbeat radar waves (Right hemisphere -> Full orb in Marketing mode)
      if (marketingAmount > 0.03) {
        ctx.save();
        const openRatio = Math.max(0, Math.min(1, (marketingAmount - 0.5) * 2));
        const clipLeftX = cx - baseR * 1.45 * openRatio - 4 * (1 - openRatio);
        ctx.beginPath();
        ctx.rect(clipLeftX, cy - baseR * 1.5, baseR * 3.1, baseR * 3.0);
        ctx.clip();

        const waveCenterX = cx + tiltY * 14;
        const waveCenterY = cy + tiltX * 12;
        const ringCount = 7;

        for (let i = 0; i < ringCount; i++) {
          const tNorm = i / (ringCount - 1);
          const waveRipple = Math.sin(elapsed * 3.4 - i * 0.85) * 0.024 + beat * 0.038;
          const rRing = coreR * (0.26 + tNorm * 0.74 + waveRipple);
          const intensity =
            marketingAmount * (0.24 + (1 - tNorm * 0.32) * 0.28 + beat * 0.16);

          ctx.beginPath();
          ctx.arc(waveCenterX, waveCenterY, rRing, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(16, 185, 129, ${Math.min(0.18, intensity * 0.32).toFixed(2)})`;
          ctx.lineWidth = i >= ringCount - 3 ? 5.2 : 3.8;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(waveCenterX, waveCenterY, rRing, 0, Math.PI * 2);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(52, 211, 153, ${Math.min(0.62, intensity).toFixed(2)})`
              : `rgba(16, 185, 129, ${Math.min(0.54, intensity * 0.92).toFixed(2)})`;
          ctx.lineWidth = i === ringCount - 2 ? 2.2 : 1.45;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Geodesic 3D Wireframe Crystal (Left hemisphere -> Full 3D crystal in Sites mode)
      if (sitesAmount > 0.03) {
        const cosY = Math.cos(rotAngle + tiltY);
        const sinY = Math.sin(rotAngle + tiltY);
        const cosX = Math.cos(0.26 + tiltX);
        const sinX = Math.sin(0.26 + tiltX);

        const crystalExpand = 1 + (1 - sitesAmount) * 0.08 * (1 - sitesAmount);
        const wireframeR = shellR * 1.04 * crystalExpand;

        for (let i = 0; i < vertCount; i++) {
          const v = mesh.vertices[i];
          const rx = v.x * cosY + v.z * sinY;
          const rz1 = -v.x * sinY + v.z * cosY;
          const ry = v.y * cosX - rz1 * sinX;
          const rz = v.y * sinX + rz1 * cosX;

          const persp = 3.2 / (3.2 - rz * 0.72);
          vxArr[i] = cx + rx * wireframeR * persp;
          vyArr[i] = cy + ry * wireframeR * persp;
          vzArr[i] = rz;
          vOrigX[i] = rx;
        }

        const splitExpand =
          sitesAmount <= 0.5
            ? 0.14 - (0.5 - sitesAmount) * 0.85
            : 0.14 + (sitesAmount - 0.5) * 2.25;
        const wireAlphaGlobal = Math.min(1, sitesAmount * 1.45);

        ctx.beginPath();
        for (let e = 0; e < mesh.edges.length; e++) {
          const { a, b } = mesh.edges[e];
          const mx = (vOrigX[a] + vOrigX[b]) * 0.5;
          if (mx > splitExpand) continue;
          const depthAvg = (vzArr[a] + vzArr[b]) * 0.5;
          if (depthAvg > 0.1) continue;
          ctx.moveTo(vxArr[a], vyArr[a]);
          ctx.lineTo(vxArr[b], vyArr[b]);
        }
        ctx.strokeStyle = `rgba(71, 85, 105, ${(0.26 * wireAlphaGlobal).toFixed(2)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        ctx.beginPath();
        for (let e = 0; e < mesh.edges.length; e++) {
          const { a, b } = mesh.edges[e];
          const mx = (vOrigX[a] + vOrigX[b]) * 0.5;
          if (mx > splitExpand) continue;
          const depthAvg = (vzArr[a] + vzArr[b]) * 0.5;
          if (depthAvg <= 0.1) continue;
          ctx.moveTo(vxArr[a], vyArr[a]);
          ctx.lineTo(vxArr[b], vyArr[b]);
        }
        ctx.strokeStyle = `rgba(148, 163, 184, ${(0.42 * wireAlphaGlobal).toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i < vertCount; i++) {
          if (vOrigX[i] > splitExpand || vzArr[i] < -0.45) continue;
          const radius = 2.0 + Math.max(0, vzArr[i]) * 1.65;
          ctx.moveTo(vxArr[i] + radius, vyArr[i]);
          ctx.arc(vxArr[i], vyArr[i], radius, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(148, 163, 184, ${(0.56 * wireAlphaGlobal).toFixed(2)})`;
        ctx.fill();
      }

      // 5. Emerald Harmonic Flowing Particles
      if (marketingAmount > 0.03) {
        const streamCosY = Math.cos(-elapsed * 0.28 + tiltY);
        const streamSinY = Math.sin(-elapsed * 0.28 + tiltY);
        const streamCosX = Math.cos(tiltX * 0.8);
        const streamSinX = Math.sin(tiltX * 0.8);

        const particleMinX =
          marketingAmount <= 0.5
            ? -0.06 + (0.5 - marketingAmount) * 0.75
            : -0.06 - (marketingAmount - 0.5) * 2.25;
        const pAlphaGlobal = Math.min(1, marketingAmount * 1.45);

        for (let b = 0; b < bucketXs.length; b++) {
          bucketXs[b].length = 0;
          bucketYs[b].length = 0;
          bucketRs[b].length = 0;
        }

        for (let i = 0; i < pCount; i++) {
          const p = particles[i];
          const wave =
            Math.sin(p.phi * 3.4 + elapsed * 1.85 + p.seed * 6.28) * 0.075 +
            Math.cos(p.theta * 2.6 - elapsed * 1.45) * 0.055;
          const rUnit = p.layer + wave + beat * 0.045;

          const sinPhi = Math.sin(p.phi);
          const ux = sinPhi * Math.cos(p.theta) * rUnit;
          const uy = Math.cos(p.phi) * rUnit;
          const uz = sinPhi * Math.sin(p.theta) * rUnit;

          const rx = ux * streamCosY + uz * streamSinY;
          if (rx < particleMinX) continue;

          const rz1 = -ux * streamSinY + uz * streamCosY;
          const ry = uy * streamCosX - rz1 * streamSinX;
          const rz = uy * streamSinX + rz1 * streamCosX;

          const persp = 3.2 / (3.2 - rz * 0.65);
          const px = cx + rx * shellR * 1.07 * persp;
          const py = cy + ry * shellR * 1.07 * persp;

          const distFromCenterRatio = Math.hypot(px - cx, py - cy) / Math.max(baseR, 1);
          const depthNorm = Math.max(0, Math.min(1, (rz + 1.0) * 0.5));
          const bucketLevel =
            distFromCenterRatio > 0.85
              ? Math.min(3, Math.floor(depthNorm * 3.99))
              : Math.min(2, Math.floor(depthNorm * 2.99));

          const band = Math.min(PARTICLE_BAND_COUNT - 1, Math.max(0, p.band));
          const bIdx = band * PARTICLE_BUCKET_COUNT + bucketLevel;
          const dotSize = (0.95 + p.seed * 1.2 + (rz > 0.25 ? 0.45 : 0)) * (0.88 + beat * 0.18);

          bucketXs[bIdx].push(px);
          bucketYs[bIdx].push(py);
          bucketRs[bIdx].push(dotSize);
        }

        for (let b = 0; b < bucketXs.length; b++) {
          const xs = bucketXs[b];
          const len = xs.length;
          if (len === 0) continue;

          const ys = bucketYs[b];
          const rs = bucketRs[b];
          const band = Math.floor(b / PARTICLE_BUCKET_COUNT);
          const level = b % PARTICLE_BUCKET_COUNT;
          const alpha = PARTICLE_BUCKET_ALPHAS[level] * pAlphaGlobal;
          if (alpha < 0.03) continue;

          ctx.beginPath();
          for (let j = 0; j < len; j++) {
            const x = xs[j];
            const y = ys[j];
            const r = rs[j];
            if (r < 1.35) {
              ctx.rect(x - r, y - r, r * 2, r * 2);
            } else {
              ctx.moveTo(x + r, y);
              ctx.arc(x, y, r, 0, Math.PI * 2);
            }
          }
          ctx.fillStyle =
            band === 0
              ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
              : band === 1
                ? `rgba(16, 185, 129, ${alpha.toFixed(2)})`
                : `rgba(5, 150, 105, ${alpha.toFixed(2)})`;
          ctx.fill();
        }
      }
    };

    const scheduleNextFrame = (delayMs: number) => {
      if (disposed || prefersReduced || !isVisible || document.hidden) return;
      if (delayMs > 0) {
        paceTimerId = window.setTimeout(() => {
          paceTimerId = 0;
          if (!disposed && isVisible && !document.hidden && !rafId) {
            rafId = window.requestAnimationFrame(tick);
          }
        }, delayMs);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      rafId = 0;
      if (disposed || !isVisible || document.hidden) return;
      const tStart = performance.now();
      const dt = Math.min((tStart - lastTime) / 1000, 0.05);
      lastTime = tStart;
      drawFrame(dt);
      const renderMs = performance.now() - tStart;
      // During launch portal animation stay full throttle; otherwise gentle pacing on software rasterizers
      const delay = launchingSideRef.current
        ? 0
        : renderMs > 7
          ? Math.min(48, Math.round(renderMs * 2))
          : 0;
      scheduleNextFrame(delay);
    };

    portalTriggerRef.current = (side: PulseDirectionMode | null) => {
      portalStartTime = side ? performance.now() : null;
      resize();
      if (paceTimerId) {
        window.clearTimeout(paceTimerId);
        paceTimerId = 0;
      }
      // Render initial launch frame synchronously so resizing the canvas never flashes blank
      drawFrame(0.016);
      if (!rafId && !disposed && !prefersReduced) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisible = entry.isIntersecting;
              if (isVisible && !prefersReduced && !rafId && !paceTimerId) {
                lastTime = performance.now();
                rafId = window.requestAnimationFrame(tick);
              } else if (!isVisible) {
                if (rafId) {
                  window.cancelAnimationFrame(rafId);
                  rafId = 0;
                }
                if (paceTimerId) {
                  window.clearTimeout(paceTimerId);
                  paceTimerId = 0;
                }
              }
            },
            { threshold: 0.03 }
          )
        : null;
    const observedTarget = canvas.parentElement ?? canvas;
    observer?.observe(observedTarget);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !prefersReduced && !rafId && !paceTimerId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    drawFrame(0.016);
    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      portalTriggerRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (paceTimerId) window.clearTimeout(paceTimerId);
      window.removeEventListener('scroll', updateScrollDissolve);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, [accretionDust, mesh, particles, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-pulse-sphere"
      aria-hidden="true"
      className={`pointer-events-none block ${
        launchingSide
          ? 'absolute inset-0'
          : 'absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2'
      }`}
    />
  );
}
