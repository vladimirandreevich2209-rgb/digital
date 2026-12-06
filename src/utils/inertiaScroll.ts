export function shouldEnableInertiaScroll(
  prefersReducedMotion: boolean,
  isCoarsePointer: boolean
): boolean {
  return !prefersReducedMotion && !isCoarsePointer;
}

export function normalizeWheelDelta(
  deltaY: number,
  deltaMode: number,
  viewportHeight = 800
): number {
  if (deltaMode === 1) {
    // DOM_DELTA_LINE
    return deltaY * 32;
  }
  if (deltaMode === 2) {
    // DOM_DELTA_PAGE
    return deltaY * Math.max(viewportHeight * 0.85, 320);
  }
  return deltaY;
}

export function stepInertiaLerp(
  currentY: number,
  targetY: number,
  factor = 0.11,
  epsilon = 0.45
): { nextY: number; settled: boolean } {
  const diff = targetY - currentY;
  if (Math.abs(diff) <= epsilon) {
    return { nextY: targetY, settled: true };
  }
  return { nextY: currentY + diff * factor, settled: false };
}

/**
 * Delta-time independent exponential damping (60Hz / 120Hz / 144Hz uniform feel).
 */
export function stepInertiaDamp(
  currentY: number,
  targetY: number,
  dtSeconds: number,
  lambda = 9.5,
  epsilon = 0.35
): { nextY: number; settled: boolean } {
  const diff = targetY - currentY;
  if (Math.abs(diff) <= epsilon) {
    return { nextY: targetY, settled: true };
  }
  const dt = Math.min(Math.max(dtSeconds, 0.001), 0.05);
  const alpha = 1 - Math.exp(-lambda * dt);
  return { nextY: currentY + diff * alpha, settled: false };
}

let externalSmoothScrollActive = false;

export function setExternalSmoothScrollActive(active: boolean): void {
  externalSmoothScrollActive = active;
}

export function isExternalSmoothScrollActive(): boolean {
  return externalSmoothScrollActive;
}

export function shouldInterceptInertiaWheel(
  ctrlKey: boolean,
  isPaused: boolean,
  hasModalOpen: boolean,
  isNativeScrollChild: boolean,
  externalActive = externalSmoothScrollActive
): boolean {
  return !ctrlKey && !isPaused && !hasModalOpen && !isNativeScrollChild && !externalActive;
}

export function mountInertiaScroll(
  isPaused: () => boolean,
  onProgress?: (ratio: number) => void
): () => void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isCoarse =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)').matches;

  let cachedMaxScroll =
    typeof document !== 'undefined'
      ? Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      : 0;

  const refreshMaxScroll = () => {
    cachedMaxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    if (onProgress) {
      const ratio =
        cachedMaxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll))
          : 0;
      onProgress(ratio);
    }
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(refreshMaxScroll)
      : null;
  resizeObserver?.observe(document.documentElement);
  window.addEventListener('resize', refreshMaxScroll, { passive: true });

  // Reduced-motion / touch devices keep native scrolling + cached-height progress bar
  if (!shouldEnableInertiaScroll(Boolean(prefersReduced), Boolean(isCoarse))) {
    const onScrollOnly = () => {
      if (!onProgress) return;
      const ratio =
        cachedMaxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll))
          : 0;
      onProgress(ratio);
    };
    refreshMaxScroll();
    window.addEventListener('scroll', onScrollOnly, { passive: true });
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', refreshMaxScroll);
      window.removeEventListener('scroll', onScrollOnly);
    };
  }

  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let lastWrittenY = Math.round(currentY);
  let lastFrameMs = performance.now();
  let rafId = 0;
  let active = false;
  let programmaticScroll = false;

  const emitProgress = (y: number) => {
    if (!onProgress) return;
    const ratio = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, y / cachedMaxScroll)) : 0;
    onProgress(ratio);
  };

  const writeScroll = (y: number) => {
    const rounded = Math.round(y);
    if (rounded !== lastWrittenY) {
      lastWrittenY = rounded;
      programmaticScroll = true;
      window.scrollTo({
        top: rounded,
        left: 0,
        behavior: 'instant' as ScrollBehavior,
      });
      programmaticScroll = false;
    }
    emitProgress(y);
  };

  const tick = (now: number) => {
    if (isPaused() || externalSmoothScrollActive) {
      rafId = 0;
      active = false;
      return;
    }

    const dt = (now - lastFrameMs) / 1000;
    lastFrameMs = now;

    const { nextY, settled } = stepInertiaDamp(currentY, targetY, dt, 9.5, 0.35);
    currentY = nextY;
    writeScroll(nextY);

    if (settled) {
      rafId = 0;
      active = false;
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (!active) {
      active = true;
      lastFrameMs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onWheel = (e: WheelEvent) => {
    const targetEl = e.target instanceof Element ? e.target : null;
    const hasModal = Boolean(document.querySelector('[aria-modal="true"]'));
    const nativeChild = Boolean(targetEl?.closest('[data-native-scroll="true"]'));
    if (!shouldInterceptInertiaWheel(e.ctrlKey, isPaused(), hasModal, nativeChild)) {
      return;
    }

    e.preventDefault();
    if (!active) {
      currentY = window.scrollY;
      targetY = window.scrollY;
      lastWrittenY = Math.round(currentY);
    }
    const deltaPx = normalizeWheelDelta(e.deltaY, e.deltaMode, window.innerHeight);
    targetY = Math.max(0, Math.min(cachedMaxScroll, targetY + deltaPx));
    startLoop();
  };

  const onNativeScroll = () => {
    if (programmaticScroll) return;
    const sy = window.scrollY;
    emitProgress(sy);
    if (externalSmoothScrollActive) {
      currentY = sy;
      targetY = sy;
      lastWrittenY = Math.round(sy);
      return;
    }
    // Only resync when external jump occurs (scrollbar drag, keyboard, anchor link)
    if (!active || Math.abs(sy - lastWrittenY) > 2) {
      currentY = sy;
      targetY = sy;
      lastWrittenY = Math.round(sy);
      if (active) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        active = false;
      }
    }
  };

  refreshMaxScroll();
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onNativeScroll, { passive: true });

  return () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
    resizeObserver?.disconnect();
    window.removeEventListener('resize', refreshMaxScroll);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scroll', onNativeScroll);
  };
}
