import { useEffect, useMemo, useRef } from 'react';
import {
  computeContinuousParticleTimeline,
  resolveToneAtScreenY,
  smoothstep01,
  type ParticleTarget3D,
  type SurfaceTone,
} from '../utils/directionParticleEngine';
import {
  buildOverviewParticleSeeds,
  buildOverviewShapeTargets,
  OVERVIEW_ANCHOR_LAYOUTS,
  OVERVIEW_PARTICLE_COUNT,
  subscribeConfiguratorReaction,
  subscribeOverviewCapability,
  type OverviewAnchorVariant,
  type OverviewShapeKey,
} from '../utils/overviewParticleEngine';

interface MeasuredOverviewAnchor {
  variant: OverviewAnchorVariant;
  tone: SurfaceTone;
  top: number;
  height: number;
  anchorScreenX: number;
  anchorScreenY: number;
  anchorDocY: number;
  radiusPx: number;
}

const VALID_OVERVIEW_ANCHORS = new Set<string>(Object.keys(OVERVIEW_ANCHOR_LAYOUTS));

function isOverviewAnchor(v: string | undefined): v is OverviewAnchorVariant {
  return Boolean(v && VALID_OVERVIEW_ANCHORS.has(v));
}

const ALL_SHAPE_KEYS: OverviewShapeKey[] = [
  'hero-handoff',
  'manifesto',
  'cap-001',
  'cap-002',
  'cap-003',
  'cap-004',
  'cap-005',
  'cap-006',
  'cases-gallery',
  'services',
  'lead',
  'footer',
];

/**
 * Unified Overview hybrid particle canvas (`#top`):
 * Fades in seamlessly as the user scrolls past HeroPulseSphere, blending 105 low-poly steel
 * facets (code / 152-FZ) with 105 luminous cosmic star nodes (traffic / marketing).
 * Reacts in real time to capability index hovers (001-006) and configurator toggles.
 */
export function OverviewParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const seeds = useMemo(() => buildOverviewParticleSeeds(OVERVIEW_PARTICLE_COUNT), []);

  const shapeCache = useMemo(() => {
    const map = new Map<OverviewShapeKey, ParticleTarget3D[]>();
    for (const key of ALL_SHAPE_KEYS) {
      map.set(key, buildOverviewShapeTargets(key, OVERVIEW_PARTICLE_COUNT));
    }
    return map;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let width = window.innerWidth || 1440;
    let height = window.innerHeight || 900;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.35);

    const resizeCanvas = () => {
      width = window.innerWidth || 1440;
      height = window.innerHeight || 900;
      dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    let currentFocusDocY = window.scrollY + height * 0.44;
    let targetFocusDocY = currentFocusDocY;
    let pointerNormX = 0;
    let pointerNormY = 0;
    let currentPtrX = 0;
    let currentPtrY = 0;

    // Interactive Capability Morph State ((001)-(006))
    let prevCapKey: OverviewShapeKey = 'cap-001';
    let targetCapKey: OverviewShapeKey = 'cap-001';
    let capMorphProgress = 1;

    // Configurator Funnel Pulse State
    let cfgPulseProgress = 1;
    let cfgMarketingShare = 0.5;

    let rafId = 0;
    let lastTime = performance.now();

    const measureDom = (): {
      anchors: MeasuredOverviewAnchor[];
      bandZones: { top: number; bottom: number; tone: SurfaceTone }[];
    } => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-overview-anchor]')
      );
      const isMobile = width < 768;
      const baseRadius = isMobile
        ? Math.min(168, width * 0.4)
        : Math.min(228, width * 0.165);

      const anchors: MeasuredOverviewAnchor[] = [];
      const bandZones: { top: number; bottom: number; tone: SurfaceTone }[] = [];

      for (const el of nodes) {
        const variantRaw = el.dataset.overviewAnchor;
        if (!isOverviewAnchor(variantRaw)) continue;
        const spec = OVERVIEW_ANCHOR_LAYOUTS[variantRaw];
        const host = el.parentElement ?? el;
        const hostRect = host.getBoundingClientRect();
        const cappedStageH = Math.min(Math.max(280, hostRect.height), 840);
        const anchorScreenX =
          width * (isMobile ? spec.mobileXRatio : spec.desktopXRatio);
        const stageRatio =
          isMobile && variantRaw === 'capabilities' ? 0.31 : spec.stageYRatio;
        const anchorScreenY = hostRect.top + cappedStageH * stageRatio;

        const readingCenterY =
          variantRaw === 'hero-handoff'
            ? hostRect.top + hostRect.height * 0.62
            : variantRaw === 'footer'
              ? hostRect.top + Math.min(hostRect.height * 0.16, 110)
              : hostRect.top + Math.min(Math.max(280, hostRect.height), height) * 0.44;

        anchors.push({
          variant: variantRaw,
          tone: spec.tone,
          top: hostRect.top,
          height: hostRect.height,
          anchorScreenX,
          anchorScreenY,
          anchorDocY: readingCenterY + window.scrollY,
          radiusPx: baseRadius * spec.scaleFactor,
        });

        bandZones.push({
          top: hostRect.top,
          bottom: hostRect.bottom,
          tone: spec.tone,
        });
      }

      anchors.sort((a, b) => a.anchorDocY - b.anchorDocY);
      bandZones.sort((a, b) => a.top - b.top);
      return { anchors, bandZones };
    };

    const resolveAnchorPoints = (
      variant: OverviewAnchorVariant,
      capEase: number
    ): ParticleTarget3D[] => {
      if (variant !== 'capabilities') {
        return shapeCache.get(variant as OverviewShapeKey)!;
      }
      if (capEase >= 0.999 || prevCapKey === targetCapKey) {
        return shapeCache.get(targetCapKey)!;
      }
      const pA = shapeCache.get(prevCapKey)!;
      const pB = shapeCache.get(targetCapKey)!;
      const blended: ParticleTarget3D[] = new Array(OVERVIEW_PARTICLE_COUNT);
      for (let i = 0; i < OVERVIEW_PARTICLE_COUNT; i++) {
        const a = pA[i];
        const b = pB[i];
        blended[i] = {
          nx: a.nx + (b.nx - a.nx) * capEase,
          ny: a.ny + (b.ny - a.ny) * capEase,
          nz: a.nz + (b.nz - a.nz) * capEase,
          rotZ: a.rotZ + (b.rotZ - a.rotZ) * capEase,
          scale: a.scale + (b.scale - a.scale) * capEase,
        };
      }
      return blended;
    };

    const drawFrame = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { anchors, bandZones } = measureDom();
      if (anchors.length === 0) return;

      const anchorDocYs = anchors.map((a) => a.anchorDocY);
      const timeline = computeContinuousParticleTimeline(
        prefersReduced ? targetFocusDocY : currentFocusDocY,
        anchorDocYs,
        0.14
      );

      const effectiveBurst = prefersReduced ? 0 : timeline.burst;
      const effectiveT = prefersReduced
        ? timeline.morphT < 0.5
          ? 0
          : 1
        : timeline.morphT;

      const fromAnchor = anchors[timeline.fromIndex];
      const toAnchor = anchors[timeline.toIndex];

      // Fade out seamlessly at top of Hero (#top) so HeroPulseSphere owns initial viewport
      let heroFade = 1;
      if (fromAnchor.variant === 'hero-handoff') {
        heroFade =
          toAnchor.variant === 'hero-handoff'
            ? 0
            : Math.min(1, Math.max(0, effectiveT * 1.65));
      }

      const capEase = prefersReduced ? 1 : smoothstep01(capMorphProgress);
      const cfgEnvelope = prefersReduced
        ? 0
        : Math.sin(Math.PI * Math.min(1, cfgPulseProgress));

      canvas.dataset.morphFrom = fromAnchor.variant;
      canvas.dataset.morphTo = toAnchor.variant;
      canvas.dataset.morphT = effectiveT.toFixed(3);
      canvas.dataset.morphBurst = effectiveBurst.toFixed(3);
      canvas.dataset.capabilityShape = targetCapKey;
      canvas.dataset.configShare = cfgMarketingShare.toFixed(2);

      if (heroFade <= 0.01) return;

      const fromPts = resolveAnchorPoints(fromAnchor.variant, capEase);
      const toPts = resolveAnchorPoints(toAnchor.variant, capEase);

      const isMobile = width < 768;
      const alphaGlobal = (isMobile ? 0.96 : 1) * heroFade;

      const capSwitchBurst =
        (fromAnchor.variant === 'capabilities' || toAnchor.variant === 'capabilities') &&
        capMorphProgress < 1
          ? Math.sin(Math.PI * capMorphProgress) * 0.28
          : 0;

      const cfgLeadPulse =
        (fromAnchor.variant === 'lead' || toAnchor.variant === 'lead')
          ? cfgEnvelope * 0.24
          : 0;

      const totalBurst = Math.min(1.15, effectiveBurst + capSwitchBurst + cfgLeadPulse);

      const baseAnchorX =
        fromAnchor.anchorScreenX +
        (toAnchor.anchorScreenX - fromAnchor.anchorScreenX) * effectiveT;
      const baseAnchorY =
        fromAnchor.anchorScreenY +
        (toAnchor.anchorScreenY - fromAnchor.anchorScreenY) * effectiveT;
      const baseScaleR =
        (fromAnchor.radiusPx + (toAnchor.radiusPx - fromAnchor.radiusPx) * effectiveT) *
        (1 + cfgLeadPulse * 0.22);

      const parallaxYaw = currentPtrX * 0.24;
      const parallaxPitch = currentPtrY * 0.2;
      const cosYaw = Math.cos(parallaxYaw);
      const sinYaw = Math.sin(parallaxYaw);
      const cosPitch = Math.cos(parallaxPitch);
      const sinPitch = Math.sin(parallaxPitch);

      for (let i = 0; i < OVERVIEW_PARTICLE_COUNT; i++) {
        const seed = seeds[i];
        const p0 = fromPts[i];
        const p1 = toPts[i];

        const nxBase = p0.nx + (p1.nx - p0.nx) * effectiveT;
        const nyBase = p0.ny + (p1.ny - p0.ny) * effectiveT;
        const nzBase = p0.nz + (p1.nz - p0.nz) * effectiveT;

        const rx = nxBase * cosYaw + nzBase * sinYaw;
        const rz0 = -nxBase * sinYaw + nzBase * cosYaw;
        const ry = nyBase * cosPitch - rz0 * sinPitch;
        const rz = nyBase * sinPitch + rz0 * cosPitch;

        const burstSpread = totalBurst * seed.scatterRadius * baseScaleR * 1.42;
        const swirlAngle = seed.scatterAngle + effectiveT * seed.swirlSign * 1.85;
        const sx = baseAnchorX + rx * baseScaleR + Math.cos(swirlAngle) * burstSpread;
        const sy =
          baseAnchorY + ry * baseScaleR + Math.sin(swirlAngle) * burstSpread * 0.8;
        const sz = rz * baseScaleR + totalBurst * seed.scatterZ * baseScaleR * 0.8;

        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

        const persp = 680 / Math.max(220, 680 - sz);
        const tone = resolveToneAtScreenY(sy, bandZones);
        const depthAlpha = Math.min(
          1,
          Math.max(0.28, 0.56 + (sz / (baseScaleR + 1)) * 0.35)
        );
        const finalAlpha = depthAlpha * alphaGlobal;

        if (seed.kind === 'facet') {
          const facetScale =
            (p0.scale + (p1.scale - p0.scale) * effectiveT) *
            seed.size *
            (0.9 + totalBurst * 0.56) *
            persp;
          const facetRadius = (isMobile ? 8.4 : 10.6) * facetScale;
          const rotZ =
            p0.rotZ + (p1.rotZ - p0.rotZ) * effectiveT + totalBurst * seed.spinZ;
          const pitchCos = Math.cos(totalBurst * seed.spinX + seed.shade * 0.5);
          const yawCos = Math.cos(totalBurst * seed.spinY + seed.shade * 0.4);

          const v1x = sx + Math.cos(rotZ) * facetRadius * yawCos;
          const v1y = sy + Math.sin(rotZ) * facetRadius * pitchCos;
          const v2x = sx + Math.cos(rotZ + 2.15) * facetRadius * 0.88 * yawCos;
          const v2y = sy + Math.sin(rotZ + 2.15) * facetRadius * 0.88 * pitchCos;
          const v3x = sx + Math.cos(rotZ + 4.35) * facetRadius * 0.78 * yawCos;
          const v3y = sy + Math.sin(rotZ + 4.35) * facetRadius * 0.78 * pitchCos;

          ctx.beginPath();
          ctx.moveTo(v1x, v1y);
          ctx.lineTo(v2x, v2y);
          ctx.lineTo(v3x, v3y);
          ctx.closePath();

          if (tone === 'dark') {
            const lum = Math.round(88 + seed.shade * 96);
            ctx.fillStyle = `rgba(${lum}, ${lum + 16}, ${lum + 34}, ${(0.52 * finalAlpha).toFixed(3)})`;
            ctx.strokeStyle = `rgba(226, 232, 240, ${(0.72 * finalAlpha).toFixed(3)})`;
          } else {
            const lum = Math.round(28 + seed.shade * 52);
            ctx.fillStyle = `rgba(${lum}, ${lum + 12}, ${lum + 26}, ${(0.28 * finalAlpha).toFixed(3)})`;
            ctx.strokeStyle = `rgba(15, 23, 42, ${(0.56 * finalAlpha).toFixed(3)})`;
          }

          ctx.fill();
          ctx.lineWidth = totalBurst < 0.25 ? 1.1 : 0.82;
          ctx.stroke();
        } else {
          // Crisp crystalline diamond facet + bright cosmic core node + tapered flow trail
          const mktBoost = 0.88 + cfgMarketingShare * 0.34;
          const diamondRadius =
            (isMobile ? 4.4 : 5.4) *
            seed.size *
            mktBoost *
            (0.88 + totalBurst * 0.32) *
            persp;
          const dotRadius =
            (isMobile ? 2.1 : 2.55) *
            seed.size *
            mktBoost *
            persp;

          const primaryColor =
            tone === 'dark'
              ? seed.isCyan
                ? `rgba(56, 189, 248, ${(0.92 * finalAlpha).toFixed(3)})`
                : `rgba(52, 211, 153, ${(0.92 * finalAlpha).toFixed(3)})`
              : seed.isCyan
                ? `rgba(2, 132, 199, ${(0.82 * finalAlpha).toFixed(3)})`
                : `rgba(13, 148, 136, ${(0.84 * finalAlpha).toFixed(3)})`;

          const diamondFill =
            tone === 'dark'
              ? seed.isCyan
                ? `rgba(56, 189, 248, ${(0.34 * finalAlpha).toFixed(3)})`
                : `rgba(16, 185, 129, ${(0.36 * finalAlpha).toFixed(3)})`
              : seed.isCyan
                ? `rgba(2, 132, 199, ${(0.26 * finalAlpha).toFixed(3)})`
                : `rgba(13, 148, 136, ${(0.28 * finalAlpha).toFixed(3)})`;

          if (totalBurst > 0.08) {
            const tx = Math.cos(swirlAngle + Math.PI * 0.42 * seed.swirlSign);
            const ty = Math.sin(swirlAngle + Math.PI * 0.42 * seed.swirlSign);
            const tailLen = (7 + seed.scatterRadius * 14) * totalBurst;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - tx * tailLen, sy - ty * tailLen);
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = Math.max(1.0, dotRadius * 0.85);
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          // Sharp 4-facet crystal diamond
          const spinAng = p0.rotZ + (p1.rotZ - p0.rotZ) * effectiveT + totalBurst * seed.spinZ * 0.6;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(spinAng) * diamondRadius, sy + Math.sin(spinAng) * diamondRadius);
          ctx.lineTo(sx + Math.cos(spinAng + 1.57) * diamondRadius * 0.65, sy + Math.sin(spinAng + 1.57) * diamondRadius * 0.65);
          ctx.lineTo(sx - Math.cos(spinAng) * diamondRadius, sy - Math.sin(spinAng) * diamondRadius);
          ctx.lineTo(sx - Math.cos(spinAng + 1.57) * diamondRadius * 0.65, sy - Math.sin(spinAng + 1.57) * diamondRadius * 0.65);
          ctx.closePath();
          ctx.fillStyle = diamondFill;
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 0.95;
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(sx, sy, dotRadius * 0.62, 0, Math.PI * 2);
          ctx.fillStyle = primaryColor;
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      // Slower, weighty cinematic damping so disassembly & reassembly stay clearly visible
      const dampScroll = 1 - Math.exp(-3.4 * dt);
      const dampPtr = 1 - Math.exp(-4.2 * dt);

      currentFocusDocY += (targetFocusDocY - currentFocusDocY) * dampScroll;
      currentPtrX += (pointerNormX - currentPtrX) * dampPtr;
      currentPtrY += (pointerNormY - currentPtrY) * dampPtr;

      if (capMorphProgress < 1) {
        capMorphProgress = Math.min(1, capMorphProgress + dt / 1.25);
      }
      if (cfgPulseProgress < 1) {
        cfgPulseProgress = Math.min(1, cfgPulseProgress + dt / 1.25);
      }

      const scrollDiff = Math.abs(targetFocusDocY - currentFocusDocY);
      const ptrDiff =
        Math.abs(pointerNormX - currentPtrX) + Math.abs(pointerNormY - currentPtrY);

      if (
        scrollDiff < 0.35 &&
        ptrDiff < 0.002 &&
        capMorphProgress >= 1 &&
        cfgPulseProgress >= 1
      ) {
        currentFocusDocY = targetFocusDocY;
        currentPtrX = pointerNormX;
        currentPtrY = pointerNormY;
        drawFrame();
        rafId = 0;
        return;
      }

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (prefersReduced) {
        currentFocusDocY = window.scrollY + height * 0.44;
        targetFocusDocY = currentFocusDocY;
        capMorphProgress = 1;
        cfgPulseProgress = 1;
        drawFrame();
        return;
      }
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetFocusDocY = window.scrollY + height * 0.44;
      scheduleTick();
    };

    const onResize = () => {
      resizeCanvas();
      targetFocusDocY = window.scrollY + height * 0.44;
      currentFocusDocY = targetFocusDocY;
      drawFrame();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced || width < 768) return;
      pointerNormX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(1, height) - 0.5) * 2;
      scheduleTick();
    };

    const unsubCap = subscribeOverviewCapability((nextKey) => {
      if (nextKey === targetCapKey) return;
      prevCapKey = targetCapKey;
      targetCapKey = nextKey;
      capMorphProgress = 0;
      scheduleTick();
    });

    const unsubCfg = subscribeConfiguratorReaction((payload) => {
      cfgMarketingShare = payload.marketingShare;
      cfgPulseProgress = 0;
      scheduleTick();
    });

    drawFrame();
    const syncTimer1 = window.setTimeout(drawFrame, 220);
    const syncTimer2 = window.setTimeout(drawFrame, 680);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      unsubCap();
      unsubCfg();
      window.clearTimeout(syncTimer1);
      window.clearTimeout(syncTimer2);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [seeds, shapeCache]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="overview-particle-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] select-none"
    />
  );
}
