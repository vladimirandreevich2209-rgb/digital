import { useEffect, useRef } from 'react';
import { SiteDirectionView } from '../utils/directionRouting';
import { evaluateSitePulseState } from '../utils/pulseRhythm';

interface SitePulseEngineProps {
  activeDirection: SiteDirectionView;
}

/**
 * Lightweight event-driven pulse coordinator (0% idle CPU/GPU overhead).
 * Updates --pulse-rgb only across discrete scroll chapters / direction switches
 * and spawns a tactile click-pulse ring strictly on user pointer interaction.
 */
export function SitePulseEngine({ activeDirection }: SitePulseEngineProps) {
  const dirRef = useRef<SiteDirectionView>(activeDirection);
  dirRef.current = activeDirection;
  const rippleHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    let lastBucket = '';

    const syncAccentFromScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / max));
      const bucketKey = `${dirRef.current}:${Math.round(scrollRatio * 10)}`;
      if (bucketKey === lastBucket) return;
      lastBucket = bucketKey;

      const state = evaluateSitePulseState(0.18, scrollRatio, dirRef.current);
      rootStyle.setProperty('--pulse-rgb', state.accentRgb);
    };

    syncAccentFromScroll();
    window.addEventListener('scroll', syncAccentFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncAccentFromScroll);
  }, [activeDirection]);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target?.closest('button, a, [role="tab"]')) return;
      const host = rippleHostRef.current;
      if (!host) return;

      const ring = document.createElement('span');
      ring.className = 'site-click-pulse-ring';
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      host.appendChild(ring);
      window.setTimeout(() => {
        ring.remove();
      }, 480);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <div
      ref={rippleHostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
    />
  );
}
