import { useEffect, useMemo, useRef } from 'react';
import {
  ANCHOR_LAYOUTS,
  buildMarketingShapeTargets,
  buildParticleSeeds,
  buildSitesShapeTargets,
  computeContinuousParticleTimeline,
  MARKETING_PARTICLE_COUNT,
  resolveToneAtScreenY,
  SEMANTIC_SHAPE_META,
  SITES_PARTICLE_COUNT,
  type MeasuredAnchorRect,
  type ParticleAnchorVariant,
  type ParticleTarget3D,
  type SurfaceTone,
} from '../utils/directionParticleEngine';

interface DirectionParticleCanvasProps {
  direction: 'sites' | 'marketing';
}

const VALID_VARIANTS = new Set<string>(Object.keys(ANCHOR_LAYOUTS));

function isAnchorVariant(value: string | undefined): value is ParticleAnchorVariant {
  return Boolean(value && VALID_VARIANTS.has(value));
}

/**
 * Single fixed-viewport HTML5 Canvas rendering a continuous 3D particle flock
 * across every screen inside the "Sites" (190 low-poly crystal shards) or
 * "Marketing" (230 glowing cosmic spiral/orbit particles) direction hub.
 * Sleeps at 0% idle CPU when settled; wakes up at 60 FPS on scroll/resize.
 */
export function DirectionParticleCanvas({ direction }: DirectionParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const count =
    direction === 'sites' ? SITES_PARTICLE_COUNT : MARKETING_PARTICLE_COUNT;

  const seeds = useMemo(
    () => buildParticleSeeds(count, direction === 'sites' ? 409 : 887),
    [count, direction]
  );

  const shapeCache = useMemo(() => {
    const map = new Map<ParticleAnchorVariant, ParticleTarget3D[]>();
    (Object.keys(ANCHOR_LAYOUTS) as ParticleAnchorVariant[]).forEach((variant) => {
      map.set(
        variant,
        direction === 'sites'
          ? buildSitesShapeTargets(variant, count)
          : buildMarketingShapeTargets(variant, count)
      );
    });
    return map;
  }, [count, direction]);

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
    let rafId = 0;
    let lastTime = performance.now();

    const measureDom = (): {
      anchors: MeasuredAnchorRect[];
      bandZones: { top: number; bottom: number; tone: SurfaceTone }[];
    } => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-particle-anchor]')
      );
      const isMobile = width < 768;
      const baseRadius = isMobile
        ? Math.min(168, width * 0.4)
        : Math.min(232, width * 0.17);

      const anchors: MeasuredAnchorRect[] = [];
      const bandZones: { top: number; bottom: number; tone: SurfaceTone }[] = [];

      for (const el of nodes) {
        const variantRaw = el.dataset.particleAnchor;
        if (!isAnchorVariant(variantRaw)) continue;
        const spec = ANCHOR_LAYOUTS[variantRaw];
        const host = el.parentElement ?? el;
        const hostRect = host.getBoundingClientRect();
        const cappedStageH = Math.min(Math.max(320, hostRect.height), 840);
        const anchorScreenX =
          width * (isMobile ? spec.mobileXRatio : spec.desktopXRatio);
        const anchorScreenY = hostRect.top + cappedStageH * spec.stageYRatio;

        const readingCenterY =
          hostRect.top + Math.min(Math.max(280, hostRect.height), height) * 0.44;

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

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const { anchors, bandZones } = measureDom();
      if (anchors.length === 0) return;

      const anchorDocYs = anchors.map((a) => a.anchorDocY);
      const timeline = computeContinuousParticleTimeline(
        prefersReduced ? targetFocusDocY : currentFocusDocY,
        anchorDocYs,
        0.15
      );

      const effectiveBurst = prefersReduced ? 0 : timeline.burst;
      const effectiveT = prefersReduced
        ? timeline.morphT < 0.5
          ? 0
          : 1
        : timeline.morphT;

      const fromAnchor = anchors[timeline.fromIndex];
      const toAnchor = anchors[timeline.toIndex];
      const fromPts = shapeCache.get(fromAnchor.variant)!;
      const toPts = shapeCache.get(toAnchor.variant)!;

      // Full smartphone crispness + smooth desktop presence
      const isMobile = width < 768;
      const alphaGlobal = isMobile ? 0.96 : 1;

      const activeVariant = effectiveT < 0.5 ? fromAnchor.variant : toAnchor.variant;
      canvas.dataset.morphFrom = fromAnchor.variant;
      canvas.dataset.morphTo = toAnchor.variant;
      canvas.dataset.morphT = effectiveT.toFixed(3);
      canvas.dataset.morphBurst = effectiveBurst.toFixed(3);
      canvas.dataset.semanticShape = SEMANTIC_SHAPE_META[direction][activeVariant];

      const flowDeltaX = toAnchor.anchorScreenX - fromAnchor.anchorScreenX;
      const flowDeltaY = toAnchor.anchorScreenY - fromAnchor.anchorScreenY;
      const baseAnchorX = fromAnchor.anchorScreenX + flowDeltaX * effectiveT;
      const baseAnchorY = fromAnchor.anchorScreenY + flowDeltaY * effectiveT;
      const baseScaleR =
        fromAnchor.radiusPx + (toAnchor.radiusPx - fromAnchor.radiusPx) * effectiveT;

      // Subtle resting parallax yaw/pitch tilt
      const parallaxYaw = currentPtrX * 0.24;
      const parallaxPitch = currentPtrY * 0.2;
      const cosYaw = Math.cos(parallaxYaw);
      const sinYaw = Math.sin(parallaxYaw);
      const cosPitch = Math.cos(parallaxPitch);
      const sinPitch = Math.sin(parallaxPitch);

      if (direction === 'sites') {
        for (let i = 0; i < count; i++) {
          const seed = seeds[i];
          const p0 = fromPts[i];
          const p1 = toPts[i];

          // Base shape interpolation in normalized 3D
          const nxBase = p0.nx + (p1.nx - p0.nx) * effectiveT;
          const nyBase = p0.ny + (p1.ny - p0.ny) * effectiveT;
          const nzBase = p0.nz + (p1.nz - p0.nz) * effectiveT;

          // 3D pointer tilt around resting object
          const rx = nxBase * cosYaw + nzBase * sinYaw;
          const rz0 = -nxBase * sinYaw + nzBase * cosYaw;
          const ry = nyBase * cosPitch - rz0 * sinPitch;
          const rz = nyBase * sinPitch + rz0 * cosPitch;

          // Explosion + spiral vortex displacement during transition
          const burstSpread = effectiveBurst * seed.scatterRadius * baseScaleR * 1.45;
          const swirlAngle = seed.scatterAngle + effectiveT * seed.swirlSign * 1.65;
          const sx =
            baseAnchorX +
            rx * baseScaleR +
            Math.cos(swirlAngle) * burstSpread;
          const sy =
            baseAnchorY +
            ry * baseScaleR +
            Math.sin(swirlAngle) * burstSpread * 0.78;
          const sz = rz * baseScaleR + effectiveBurst * seed.scatterZ * baseScaleR * 0.8;

          if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

          const persp = 680 / Math.max(220, 680 - sz);
          const facetScale =
            (p0.scale + (p1.scale - p0.scale) * effectiveT) *
            seed.size *
            (0.84 + effectiveBurst * 0.52) *
            persp;
          const facetRadius = (isMobile ? 8.6 : 10.6) * facetScale;

          // Tumble angle around triangle centroid
          const rotZ =
            p0.rotZ + (p1.rotZ - p0.rotZ) * effectiveT + effectiveBurst * seed.spinZ;
          const pitchCos = Math.cos(effectiveBurst * seed.spinX + seed.shade * 0.5);
          const yawCos = Math.cos(effectiveBurst * seed.spinY + seed.shade * 0.4);

          const v1x = sx + Math.cos(rotZ) * facetRadius * yawCos;
          const v1y = sy + Math.sin(rotZ) * facetRadius * pitchCos;
          const v2x = sx + Math.cos(rotZ + 2.15) * facetRadius * 0.88 * yawCos;
          const v2y = sy + Math.sin(rotZ + 2.15) * facetRadius * 0.88 * pitchCos;
          const v3x = sx + Math.cos(rotZ + 4.35) * facetRadius * 0.78 * yawCos;
          const v3y = sy + Math.sin(rotZ + 4.35) * facetRadius * 0.78 * pitchCos;

          const tone = resolveToneAtScreenY(sy, bandZones);
          const depthAlpha = Math.min(1, Math.max(0.38, 0.62 + (sz / (baseScaleR + 1)) * 0.35));
          const finalAlpha = depthAlpha * alphaGlobal;

          ctx.beginPath();
          ctx.moveTo(v1x, v1y);
          ctx.lineTo(v2x, v2y);
          ctx.lineTo(v3x, v3y);
          ctx.closePath();

          if (tone === 'dark') {
            if (seed.isCyan) {
              ctx.fillStyle = `rgba(56, 189, 248, ${(0.34 * finalAlpha).toFixed(3)})`;
              ctx.strokeStyle = `rgba(125, 211, 252, ${(0.72 * finalAlpha).toFixed(3)})`;
            } else {
              const lum = Math.round(86 + seed.shade * 96);
              ctx.fillStyle = `rgba(${lum}, ${lum + 14}, ${lum + 30}, ${(0.48 * finalAlpha).toFixed(3)})`;
              ctx.strokeStyle = `rgba(226, 232, 240, ${(0.68 * finalAlpha).toFixed(3)})`;
            }
          } else {
            if (seed.isCyan) {
              ctx.fillStyle = `rgba(37, 99, 235, ${(0.26 * finalAlpha).toFixed(3)})`;
              ctx.strokeStyle = `rgba(2, 132, 199, ${(0.64 * finalAlpha).toFixed(3)})`;
            } else {
              const lum = Math.round(30 + seed.shade * 56);
              ctx.fillStyle = `rgba(${lum}, ${lum + 12}, ${lum + 26}, ${(0.28 * finalAlpha).toFixed(3)})`;
              ctx.strokeStyle = `rgba(15, 23, 42, ${(0.56 * finalAlpha).toFixed(3)})`;
            }
          }

          ctx.fill();
          ctx.lineWidth = effectiveBurst < 0.25 ? 1.1 : 0.82;
          ctx.stroke();
        }
      } else {
        // MARKETING: 230 Crisp cosmic crystal diamonds & starlight particles
        for (let i = 0; i < count; i++) {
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

          const burstSpread = effectiveBurst * seed.scatterRadius * baseScaleR * 1.55;
          const swirlAngle = seed.scatterAngle + effectiveT * seed.swirlSign * 2.2;
          const sx =
            baseAnchorX +
            rx * baseScaleR +
            Math.cos(swirlAngle) * burstSpread;
          const sy =
            baseAnchorY +
            ry * baseScaleR +
            Math.sin(swirlAngle) * burstSpread * 0.82;
          const sz = rz * baseScaleR + effectiveBurst * seed.scatterZ * baseScaleR * 0.85;

          if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

          const persp = 680 / Math.max(220, 680 - sz);
          const diamondRadius =
            (isMobile ? 4.3 : 5.2) *
            seed.size *
            (0.9 + effectiveBurst * 0.3) *
            persp;
          const dotRadius =
            (isMobile ? 2.1 : 2.5) *
            seed.size *
            (0.88 + effectiveBurst * 0.25) *
            persp;
          const tone = resolveToneAtScreenY(sy, bandZones);
          const depthAlpha = Math.min(1, Math.max(0.36, 0.6 + (sz / (baseScaleR + 1)) * 0.35));
          const finalAlpha = depthAlpha * alphaGlobal;

          const primaryColor =
            tone === 'dark'
              ? seed.isCyan
                ? `rgba(56, 189, 248, ${(0.9 * finalAlpha).toFixed(3)})`
                : `rgba(52, 211, 153, ${(0.92 * finalAlpha).toFixed(3)})`
              : seed.isCyan
                ? `rgba(2, 132, 199, ${(0.82 * finalAlpha).toFixed(3)})`
                : `rgba(13, 148, 136, ${(0.86 * finalAlpha).toFixed(3)})`;

          const crystalFill =
            tone === 'dark'
              ? seed.isCyan
                ? `rgba(56, 189, 248, ${(0.32 * finalAlpha).toFixed(3)})`
                : `rgba(16, 185, 129, ${(0.34 * finalAlpha).toFixed(3)})`
              : seed.isCyan
                ? `rgba(2, 132, 199, ${(0.24 * finalAlpha).toFixed(3)})`
                : `rgba(13, 148, 136, ${(0.26 * finalAlpha).toFixed(3)})`;

          if (effectiveBurst > 0.08) {
            const tx = Math.cos(swirlAngle + Math.PI * 0.42 * seed.swirlSign);
            const ty = Math.sin(swirlAngle + Math.PI * 0.42 * seed.swirlSign);
            const tailLen = (7 + seed.scatterRadius * 14) * effectiveBurst;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - tx * tailLen, sy - ty * tailLen);
            ctx.strokeStyle = primaryColor;
            ctx.lineWidth = Math.max(1.0, dotRadius * 0.85);
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          const spinAng = effectiveBurst * seed.spinZ * 0.6 + seed.shade * 1.5;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(spinAng) * diamondRadius, sy + Math.sin(spinAng) * diamondRadius);
          ctx.lineTo(sx + Math.cos(spinAng + 1.57) * diamondRadius * 0.65, sy + Math.sin(spinAng + 1.57) * diamondRadius * 0.65);
          ctx.lineTo(sx - Math.cos(spinAng) * diamondRadius, sy - Math.sin(spinAng) * diamondRadius);
          ctx.lineTo(sx - Math.cos(spinAng + 1.57) * diamondRadius * 0.65, sy - Math.sin(spinAng + 1.57) * diamondRadius * 0.65);
          ctx.closePath();
          ctx.fillStyle = crystalFill;
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 0.95;
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(sx, sy, dotRadius * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = primaryColor;
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const dampScroll = 1 - Math.exp(-3.4 * dt);
      const dampPtr = 1 - Math.exp(-4.2 * dt);

      currentFocusDocY += (targetFocusDocY - currentFocusDocY) * dampScroll;
      currentPtrX += (pointerNormX - currentPtrX) * dampPtr;
      currentPtrY += (pointerNormY - currentPtrY) * dampPtr;

      const scrollDiff = Math.abs(targetFocusDocY - currentFocusDocY);
      const ptrDiff =
        Math.abs(pointerNormX - currentPtrX) + Math.abs(pointerNormY - currentPtrY);

      if (scrollDiff < 0.35 && ptrDiff < 0.002) {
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

    // Initial crisp paint + re-sync once lazy sections (#lead-form, footer) finish hydrating
    drawFrame();
    const syncTimer1 = window.setTimeout(drawFrame, 180);
    const syncTimer2 = window.setTimeout(drawFrame, 600);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.clearTimeout(syncTimer1);
      window.clearTimeout(syncTimer2);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [count, direction, seeds, shapeCache]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={`direction-particle-canvas-${direction}`}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] select-none"
    />
  );
}
