import { useEffect, useRef, useState } from 'react';
import { evaluateEkgSignal } from '../utils/pulseRhythm';
import { evaluateHeartbeatEnvelope, HEARTBEAT_PERIOD_SEC } from '../utils/pulseSphereMath';

/**
 * Full-width edge-to-edge animated Heartbeat / EKG Pulse Wave replacing the giant footer wordmark.
 * Synchronized to the site's 1.8s heartbeat cadence, DPR-sharp, IntersectionObserver-gated,
 * cursor-reactive, and respectful of prefers-reduced-motion.
 */
export function FooterPulseWave() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ xNorm: number; active: boolean }>({ xNorm: 0.5, active: false });
  const [spotlightActive, setSpotlightActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let width = Math.max(300, container.clientWidth || 1200);
    let height = Math.max(140, container.clientHeight || 220);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width) || 1200);
      height = Math.max(140, Math.round(rect.height) || 220);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let isVisible = true;
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.02 }
          )
        : null;
    observer?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(container);

    let rafId = 0;

    const sampleCombinedPulse = (u: number, phase: number, beat: number): number => {
      // Primary wave packet + harmonic secondary beat staggered by half width
      let d1 = u - phase;
      if (d1 > 0.5) d1 -= 1;
      if (d1 < -0.5) d1 += 1;

      const phase2 = (phase + 0.5) % 1;
      let d2 = u - phase2;
      if (d2 > 0.5) d2 -= 1;
      if (d2 < -0.5) d2 += 1;

      const primary = evaluateEkgSignal(d1) * (0.94 + beat * 0.24);
      const secondary = evaluateEkgSignal(d2) * 0.52;
      const microRipple = Math.sin(u * Math.PI * 10 - phase * Math.PI * 4) * 0.035;

      let pointerBoost = 1;
      if (pointerRef.current.active) {
        const dist = Math.abs(u - pointerRef.current.xNorm);
        pointerBoost += 0.36 * Math.exp(-Math.pow(dist / 0.08, 2));
      }

      return (primary + secondary + microRipple) * pointerBoost;
    };

    const drawFrame = (timeMs: number) => {
      const timeSec = timeMs * 0.001;
      const beat = prefersReduced ? 0.8 : evaluateHeartbeatEnvelope(timeSec);
      const phase = prefersReduced ? 0.52 : (timeSec / (HEARTBEAT_PERIOD_SEC * 2.1)) % 1;

      // Full DPR-safe wipe
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const baselineY = height * 0.62;
      const amplitudePx = height * 0.44;
      const sampleCount = Math.min(260, Math.max(140, Math.round(width / 5)));

      // 1. Subtle architectural baseline & horizontal voltage ticks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, baselineY);
      ctx.lineTo(width, baselineY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.setLineDash([2, 10]);
      ctx.beginPath();
      ctx.moveTo(0, baselineY - amplitudePx * 0.5);
      ctx.lineTo(width, baselineY - amplitudePx * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      // Build main path points
      const pts: { x: number; y: number; echoY: number }[] = [];
      const echoPhase = (phase - 0.045 + 1) % 1;
      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        const x = u * width;
        const sig = sampleCombinedPulse(u, phase, beat);
        const echoSig = sampleCombinedPulse(u, echoPhase, beat * 0.5) * 0.64;
        pts.push({
          x,
          y: baselineY - sig * amplitudePx,
          echoY: baselineY - echoSig * amplitudePx,
        });
      }

      // 2. Ambient gradient wash underneath the live waveform
      const areaGrad = ctx.createLinearGradient(0, baselineY - amplitudePx, 0, height);
      areaGrad.addColorStop(0, `rgba(56, 189, 248, ${0.14 + beat * 0.08})`);
      areaGrad.addColorStop(0.55, 'rgba(20, 184, 166, 0.06)');
      areaGrad.addColorStop(1, 'rgba(6, 7, 10, 0)');

      ctx.beginPath();
      ctx.moveTo(0, height);
      for (const p of pts) {
        ctx.lineTo(p.x, p.y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // 3. Soft trailing harmonic echo wave
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) ctx.moveTo(p.x, p.echoY);
        else ctx.lineTo(p.x, p.echoY);
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 4. Outer luminous atmospheric stroke (dual-hue Pacific Sky -> Emerald)
      const strokeGrad = ctx.createLinearGradient(0, 0, width, 0);
      strokeGrad.addColorStop(0, 'rgba(37, 99, 235, 0.45)');
      strokeGrad.addColorStop(0.32, 'rgba(56, 189, 248, 0.92)');
      strokeGrad.addColorStop(0.68, 'rgba(45, 212, 191, 0.95)');
      strokeGrad.addColorStop(1, 'rgba(16, 185, 129, 0.5)');

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = 4.5;
      ctx.globalAlpha = 0.24 + beat * 0.14;
      ctx.stroke();
      ctx.restore();

      // 5. Razor-sharp core EKG trace
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // 6. Luminous systolic tracer orb gliding along primary peak
      const headIdx = Math.min(
        pts.length - 1,
        Math.max(0, Math.round(phase * sampleCount))
      );
      const head = pts[headIdx];
      if (head) {
        const ringRadius = 7 + beat * 11;
        const orbGrad = ctx.createRadialGradient(
          head.x,
          head.y,
          0,
          head.x,
          head.y,
          ringRadius * 2.2
        );
        orbGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        orbGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.65)');
        orbGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(head.x, head.y, ringRadius * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Interactive cursor inspection crosshair when user moves mouse across wave
      if (pointerRef.current.active) {
        const px = pointerRef.current.xNorm * width;
        const cursorIdx = Math.min(
          pts.length - 1,
          Math.max(0, Math.round(pointerRef.current.xNorm * sampleCount))
        );
        const cp = pts[cursorIdx];
        if (cp) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, 12);
          ctx.lineTo(px, height - 10);
          ctx.stroke();

          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    drawFrame(performance.now());

    if (!prefersReduced) {
      const tick = (now: number) => {
        if (isVisible) {
          drawFrame(now);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xNorm = rect.width > 0 ? Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) : 0.5;
    pointerRef.current = { xNorm, active: true };
    if (!spotlightActive) setSpotlightActive(true);
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setSpotlightActive(false);
  };

  return (
    <div
      ref={containerRef}
      data-testid="footer-pulse-wave"
      data-spotlight={spotlightActive ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-[156px] w-full select-none overflow-hidden border-y border-white/[0.08] bg-white/[0.015] sm:h-[196px] lg:h-[224px]"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="ПУЛЬС — анимированная живая волна пульса"
        className="block h-full w-full"
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.12em] text-zinc-500">
        <span>ЖИВОЙ ПУЛЬС СИСТЕМЫ · 1.8 С ЦИКЛ</span>
        <span className="hidden sm:inline">СКОРОСТЬ КОДА × ТРАФИК</span>
      </div>
    </div>
  );
}
