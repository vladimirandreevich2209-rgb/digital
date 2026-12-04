import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { SiteDirectionView } from '../utils/directionRouting';
import { SculptureMode } from '../utils/sculptureTargets';
import { setFloatingCursorLabel } from './CustomCursor';
import type { HeroInteractionState } from './HeroCanvas3D';

const HeroCanvas3D = lazy(() =>
  import('./HeroCanvas3D').then((m) => ({ default: m.HeroCanvas3D }))
);

interface HeroSectionProps {
  onSelectDirection: (view: SiteDirectionView) => void;
}

const PORTAL_DURATION_MS = 2150;
const VEIL_START_MS = 1890;
const VEIL_DURATION_MS = 260;

function isMobileLaunchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 768 ||
    (window.matchMedia?.('(pointer: coarse)').matches ?? false)
  );
}

export function HeroSection({ onSelectDirection }: HeroSectionProps) {
  // Desktop stays blank until hover; mobile/touch draws the first half ('sites') immediately on launch
  const initialMobileSideRef = useRef<SculptureMode | null>(
    isMobileLaunchViewport() ? 'sites' : null
  );
  const [focusSide, setFocusSide] = useState<SculptureMode | null>(
    () => initialMobileSideRef.current
  );
  const [portalLaunchingSide, setPortalLaunchingSide] = useState<SculptureMode | null>(null);

  const portalLaunchRef = useRef<SculptureMode | null>(null);
  const portalRafRef = useRef<number>(0);
  const veilRef = useRef<HTMLDivElement | null>(null);

  const interactionRef = useRef<HeroInteractionState>({
    nx: 0,
    ny: 0,
    targetMorph: 0,
    targetLeftReveal: initialMobileSideRef.current === 'sites' ? 1 : 0,
    targetRightReveal: 0,
    pullEnergy: 0,
    dragRotY: 0,
    dragRotX: 0,
    portalProgress: 0,
  });

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 767px)');
    if (mq) {
      const syncMobileDefault = () => {
        if (portalLaunchRef.current) return;
        if (mq.matches) {
          setFocusSide((prev) => {
            const next = prev ?? 'sites';
            if (next === 'sites') {
              interactionRef.current.targetMorph = 0;
              interactionRef.current.targetLeftReveal = 1;
              interactionRef.current.targetRightReveal = 0;
            }
            return next;
          });
        }
      };
      syncMobileDefault();
      mq.addEventListener?.('change', syncMobileDefault);
      return () => {
        mq.removeEventListener?.('change', syncMobileDefault);
        if (portalRafRef.current) {
          window.cancelAnimationFrame(portalRafRef.current);
        }
      };
    }

    return () => {
      if (portalRafRef.current) {
        window.cancelAnimationFrame(portalRafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (portalLaunchRef.current) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

    interactionRef.current.nx = nx;
    interactionRef.current.ny = ny;

    if (nx < -0.05 && focusSide !== 'sites') {
      setFocusSide('sites');
    } else if (nx > 0.05 && focusSide !== 'marketing') {
      setFocusSide('marketing');
    }

    if (dragStateRef.current.active) {
      const dx = e.clientX - dragStateRef.current.startX;
      const dy = e.clientY - dragStateRef.current.startY;
      if (Math.hypot(dx, dy) > 8) {
        dragStateRef.current.moved = true;
      }
      interactionRef.current.dragRotY = (dx / Math.max(rect.width, 1)) * 1.45;
      interactionRef.current.dragRotX = (dy / Math.max(rect.height, 1)) * 0.9;
      interactionRef.current.pullEnergy = Math.min(1.25, Math.hypot(dx, dy) / 220);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (portalLaunchRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handlePointerUpOrCancel = () => {
    dragStateRef.current.active = false;
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 80);
    interactionRef.current.dragRotY = 0;
    interactionRef.current.dragRotX = 0;
  };

  const handlePointerLeaveSection = (e: React.PointerEvent<HTMLElement>) => {
    handlePointerUpOrCancel();
    setFloatingCursorLabel(null);
    if (
      !portalLaunchRef.current &&
      e.pointerType === 'mouse' &&
      !isMobileLaunchViewport()
    ) {
      setFocusSide(null);
    }
  };

  const focusDirection = (side: SculptureMode | null) => {
    if (portalLaunchRef.current) return;
    setFocusSide(side);
    const st = interactionRef.current;
    if (side === 'sites') {
      st.targetMorph = 0;
      st.targetLeftReveal = 1;
      st.targetRightReveal = 0;
    } else if (side === 'marketing') {
      st.targetMorph = 1;
      st.targetLeftReveal = 0;
      st.targetRightReveal = 1;
    } else {
      st.targetLeftReveal = 0;
      st.targetRightReveal = 0;
    }
  };

  const launchPortalToDirection = (side: SculptureMode) => {
    if (portalLaunchRef.current) return;
    setFloatingCursorLabel(null);
    setFocusSide(side);
    interactionRef.current.targetMorph = side === 'marketing' ? 1 : 0;
    interactionRef.current.targetLeftReveal = 1;
    interactionRef.current.targetRightReveal = 1;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      onSelectDirection(side);
      return;
    }

    portalLaunchRef.current = side;
    setPortalLaunchingSide(side);

    const startTime = performance.now();
    const stepPortal = (now: number) => {
      const elapsedMs = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsedMs / PORTAL_DURATION_MS));
      interactionRef.current.portalProgress = progress;

      if (veilRef.current) {
        const veilProgress =
          elapsedMs <= VEIL_START_MS
            ? 0
            : Math.min(1, (elapsedMs - VEIL_START_MS) / VEIL_DURATION_MS);
        veilRef.current.style.opacity = String(veilProgress);
      }

      if (progress < 1) {
        portalRafRef.current = window.requestAnimationFrame(stepPortal);
      } else {
        onSelectDirection(side);
      }
    };

    portalRafRef.current = window.requestAnimationFrame(stepPortal);
  };

  const isLaunching = portalLaunchingSide !== null;

  return (
    <section
      id="top"
      data-hover-side={focusSide ?? 'none'}
      data-portal-state={portalLaunchingSide ?? 'idle'}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onPointerLeave={handlePointerLeaveSection}
      className="relative flex h-[100svh] min-h-[620px] max-h-[960px] w-full flex-col justify-between overflow-hidden bg-[#050608] pt-16 select-none"
    >
      {/* Fullscreen Interactive Monochrome 3D Sculpture Canvas (async WebGL chunk for sub-0.28s FCP) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Suspense fallback={null}>
          <HeroCanvas3D focusSide={focusSide} interactionRef={interactionRef} />
        </Suspense>
      </div>

      {/* Seamless dark transition veil over canvas for final 260ms before route switch */}
      <div
        ref={veilRef}
        className="pointer-events-none absolute inset-0 z-20 bg-[#0E0E10]"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      {/* Center Minimalist Monumental Split Choice: САЙТЫ | МАРКЕТИНГ */}
      <div
        className={`relative z-10 m-auto flex max-w-[1380px] flex-col items-center px-4 text-center transition-all duration-[360ms] ease-out ${
          isLaunching ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <h1 className="sr-only">
          ОРИЕНТИР — Разработка сайтов по 152-ФЗ и системный маркетинг в Приморском крае
        </h1>

        <div
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:gap-x-10 md:gap-x-14"
          role="navigation"
          aria-label="Выбор ключевого направления"
        >
          <a
            href="#sites"
            data-testid="hero-split-sites"
            onMouseEnter={() => {
              if (portalLaunchRef.current) return;
              focusDirection('sites');
              setFloatingCursorLabel('Открыть раздел ↗');
            }}
            onMouseLeave={() => setFloatingCursorLabel(null)}
            onFocus={() => focusDirection('sites')}
            onClick={(e) => {
              e.preventDefault();
              if (dragStateRef.current.moved || portalLaunchRef.current) return;
              launchPortalToDirection('sites');
            }}
            className={`hero-split-word text-[3rem] sm:text-[5.25rem] md:text-[6.25rem] lg:text-[7.2rem] whitespace-nowrap cursor-pointer ${
              focusSide === 'sites'
                ? 'is-active [text-shadow:0_2px_22px_rgba(5,6,8,0.92)]'
                : focusSide === null
                  ? 'is-inactive !text-[#F5F4F0]/55'
                  : 'is-inactive'
            }`}
          >
            САЙТЫ
          </a>

          <a
            href="#marketing"
            data-testid="hero-split-marketing"
            onMouseEnter={() => {
              if (portalLaunchRef.current) return;
              focusDirection('marketing');
              setFloatingCursorLabel('Открыть раздел ↗');
            }}
            onMouseLeave={() => setFloatingCursorLabel(null)}
            onFocus={() => focusDirection('marketing')}
            onClick={(e) => {
              e.preventDefault();
              if (dragStateRef.current.moved || portalLaunchRef.current) return;
              launchPortalToDirection('marketing');
            }}
            className={`hero-split-word text-[3rem] sm:text-[5.25rem] md:text-[6.25rem] lg:text-[7.2rem] whitespace-nowrap cursor-pointer ${
              focusSide === 'marketing'
                ? 'is-active [text-shadow:0_2px_22px_rgba(5,6,8,0.92)]'
                : focusSide === null
                  ? 'is-inactive !text-[#F5F4F0]/55'
                  : 'is-inactive'
            }`}
          >
            МАРКЕТИНГ
          </a>
        </div>
      </div>

      {/* Minimalist Pitcher-style Corner Captions */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-2.5 px-5 pb-40 transition-all duration-[360ms] ease-out sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-20 ${
          isLaunching ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="min-h-[42px] text-sm leading-snug text-zinc-200 sm:text-[15px]">
          {focusSide === 'marketing' ? (
            <div data-testid="hero-corner-left">
              <div className="font-medium text-white">Директ, 2ГИС, FarPost и коллтрекинг</div>
              <div className="text-zinc-400">с окупаемостью в продажах</div>
            </div>
          ) : focusSide === 'sites' ? (
            <div data-testid="hero-corner-left">
              <div className="font-medium text-white">Быстрые сайты и сервисы по 152-ФЗ</div>
              <div className="text-zinc-400">с загрузкой за 0.28 сек</div>
            </div>
          ) : (
            <div data-testid="hero-corner-left">
              <div className="font-medium text-white">Сайты по 152-ФЗ и системный трафик</div>
              <div className="text-zinc-400">наведите на направление для сборки</div>
            </div>
          )}
        </div>

        <div className="text-left text-sm leading-snug text-zinc-300 sm:text-right sm:text-[15px]">
          <div>Находка и Владивосток,</div>
          <div className="text-zinc-400">работаем вдолгую на результат</div>
        </div>
      </div>
    </section>
  );
}
