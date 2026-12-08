import { ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SiteDirectionView } from '../utils/directionRouting';
import { PORTAL_DURATION_MS, PulseDirectionMode } from '../utils/pulseSphereMath';
import { setFloatingCursorLabel } from './CustomCursor';
import { HeroPulseSphere, SpherePointerState } from './HeroPulseSphere';
import { KineticLabel } from './KineticLabel';

interface HeroSectionProps {
  onSelectDirection: (view: SiteDirectionView) => void;
}

const TRANSITION_DURATION_MS = PORTAL_DURATION_MS;

function isMobileLaunchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 768 ||
    (window.matchMedia?.('(pointer: coarse)').matches ?? false)
  );
}

export function HeroSection({ onSelectDirection }: HeroSectionProps) {
  const initialMobileSideRef = useRef<PulseDirectionMode | null>(
    isMobileLaunchViewport() ? 'sites' : null
  );
  const [focusSide, setFocusSide] = useState<PulseDirectionMode | null>(
    () => initialMobileSideRef.current
  );
  const [launchingSide, setLaunchingSide] = useState<PulseDirectionMode | null>(null);
  const [pillCenterX, setPillCenterX] = useState<number | null>(null);

  const rowRef = useRef<HTMLDivElement | null>(null);
  const sitesBtnRef = useRef<HTMLAnchorElement | null>(null);
  const marketingBtnRef = useRef<HTMLAnchorElement | null>(null);
  const launchTimerRef = useRef<number | null>(null);

  const pointerRef = useRef<SpherePointerState>({
    nx: 0,
    ny: 0,
    pointerActive: false,
  });

  const syncPillPosition = useCallback((side: PulseDirectionMode | null) => {
    if (!side) {
      setPillCenterX(null);
      return;
    }
    const row = rowRef.current;
    const target = side === 'sites' ? sitesBtnRef.current : marketingBtnRef.current;
    if (!row || !target) return;
    const center = target.offsetLeft + target.offsetWidth / 2;
    setPillCenterX(center);
  }, []);

  useLayoutEffect(() => {
    syncPillPosition(focusSide);
  }, [focusSide, syncPillPosition]);

  useEffect(() => {
    setFloatingCursorLabel(null);

    const onResize = () => {
      syncPillPosition(focusSide);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const mq = window.matchMedia?.('(max-width: 767px)');
    const syncMobileDefault = () => {
      if (mq?.matches) {
        setFocusSide((prev) => prev ?? 'sites');
      }
    };
    syncMobileDefault();
    mq?.addEventListener?.('change', syncMobileDefault);

    return () => {
      window.removeEventListener('resize', onResize);
      mq?.removeEventListener?.('change', syncMobileDefault);
    };
  }, [focusSide, syncPillPosition]);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (launchingSide) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

    pointerRef.current.nx = nx;
    pointerRef.current.ny = ny;
    pointerRef.current.pointerActive = true;

    if (e.pointerType === 'mouse' && window.innerWidth >= 768) {
      if (nx < -0.06 && focusSide !== 'sites') {
        setFocusSide('sites');
      } else if (nx > 0.06 && focusSide !== 'marketing') {
        setFocusSide('marketing');
      }
    }
  };

  const handlePointerLeaveSection = (e: React.PointerEvent<HTMLElement>) => {
    pointerRef.current.pointerActive = false;
    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;

    if (!launchingSide && e.pointerType === 'mouse' && !isMobileLaunchViewport()) {
      setFocusSide(null);
    }
  };

  const openDirection = (side: PulseDirectionMode) => {
    if (launchingSide) return;
    setFloatingCursorLabel(null);
    setFocusSide(side);
    setLaunchingSide(side);

    // Preload destination page chunk immediately so there is zero flash after portal dive
    void import('./DirectionHubPage').catch(() => {});

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      onSelectDirection(side);
      return;
    }

    launchTimerRef.current = window.setTimeout(() => {
      onSelectDirection(side);
    }, TRANSITION_DURATION_MS);
  };

  const handleTitleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    side: PulseDirectionMode
  ) => {
    e.preventDefault();
    if (isMobileLaunchViewport() && focusSide !== side) {
      setFocusSide(side);
      return;
    }
    openDirection(side);
  };

  const isLaunching = launchingSide !== null;

  const getWordClassName = (side: PulseDirectionMode) => {
    if (focusSide === side) {
      return 'font-display font-extrabold text-white opacity-100';
    }
    if (focusSide === null) {
      return 'font-display font-extrabold text-white/85 opacity-100 hover:text-white';
    }
    return 'font-display font-medium text-white opacity-[0.22] hover:opacity-55';
  };

  return (
    <section
      id="top"
      data-hover-side={focusSide ?? 'none'}
      data-portal-state={launchingSide ?? 'idle'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeaveSection}
      className="pulse-hero-surface relative flex h-[100svh] min-h-[620px] max-h-[960px] w-full flex-col justify-between overflow-hidden pt-16 select-none"
    >
      <div
        data-overview-anchor="hero-handoff"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none"
      />
      {/* Subtle Astrolabe Orbital Rings Backdrop */}
      <svg
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.18]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pulseRingLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#475569" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="pulseRingRight" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0.38" />
          </linearGradient>
        </defs>
        <circle
          cx="720"
          cy="432"
          r="250"
          fill="none"
          stroke="url(#pulseRingLeft)"
          strokeWidth="1"
          strokeDasharray="3 8"
        />
        <circle cx="720" cy="432" r="344" fill="none" stroke="url(#pulseRingRight)" strokeWidth="1" />
        <circle
          cx="720"
          cy="432"
          r="446"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="0.8"
          strokeDasharray="1 10"
        />
        <line
          x1="720"
          y1="64"
          x2="720"
          y2="824"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
          strokeDasharray="2 8"
        />
        <line
          x1="160"
          y1="432"
          x2="1280"
          y2="432"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="1"
          strokeDasharray="2 10"
        />
      </svg>

      {/* Procedural HTML5 Canvas Kinetic Sphere «ПУЛЬС» + Black Hole / Cosmic Spiral Portals */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isLaunching ? 'z-[25]' : 'z-[1]'
        }`}
      >
        <HeroPulseSphere
          focusSide={focusSide}
          launchingSide={launchingSide}
          pointerRef={pointerRef}
        />
      </div>

      {/* Soft Localized Vignette Behind Typography Band for High-Contrast Readability Without Dimming Sphere Center */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[5] transition-opacity duration-300 ${
          isLaunching ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 62% 15% at 50% 48%, rgba(7,9,13,0.48) 0%, rgba(7,9,13,0.16) 62%, transparent 100%)',
        }}
      />

      {/* Center Minimalist Monumental Split Choice: САЙТЫ | МАРКЕТИНГ + Sliding Accent CTA Below */}
      <div
        className={`relative z-10 m-auto flex w-full max-w-[1260px] flex-col items-center px-4 text-center transition-all duration-300 ease-out ${
          isLaunching ? 'pointer-events-none scale-90 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <h1 className="sr-only">
          ПУЛЬС (ООО «iPulse») — Разработка сайтов по 152-ФЗ и системный маркетинг в Приморском крае
        </h1>

        {/* Desktop Layout (>= 768px): Spaced Horizontal Split + Smooth Sliding CTA Strictly Below Active Word */}
        <div ref={rowRef} className="relative hidden w-full md:block">
          <nav
            aria-label="Выбор ключевого направления"
            className="grid grid-cols-2 items-baseline gap-x-14 lg:gap-x-24"
          >
            <div className="flex justify-end">
              <a
                ref={sitesBtnRef}
                href="#sites"
                data-testid="hero-split-sites"
                onMouseEnter={() => {
                  if (!launchingSide) setFocusSide('sites');
                }}
                onFocus={() => setFocusSide('sites')}
                onClick={(e) => handleTitleClick(e, 'sites')}
                className={`text-[4.75rem] leading-[0.94] tracking-[-0.045em] lg:text-[6.5rem] whitespace-nowrap transition-[color,opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${getWordClassName(
                  'sites'
                )}`}
              >
                САЙТЫ
              </a>
            </div>

            <div className="flex justify-start">
              <a
                ref={marketingBtnRef}
                href="#marketing"
                data-testid="hero-split-marketing"
                onMouseEnter={() => {
                  if (!launchingSide) setFocusSide('marketing');
                }}
                onFocus={() => setFocusSide('marketing')}
                onClick={(e) => handleTitleClick(e, 'marketing')}
                className={`text-[4.75rem] leading-[0.94] tracking-[-0.045em] lg:text-[6.5rem] whitespace-nowrap transition-[color,opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${getWordClassName(
                  'marketing'
                )}`}
              >
                МАРКЕТИНГ
              </a>
            </div>
          </nav>

          {/* Accent Pill Button Gliding Smoothly Below Active Heading */}
          <div className="relative mt-6 h-12 w-full">
            <button
              type="button"
              data-testid="hero-open-section-pill"
              disabled={!focusSide}
              onClick={() => focusSide && openDirection(focusSide)}
              style={{
                transform:
                  pillCenterX !== null
                    ? `translate3d(${pillCenterX}px, 0, 0) translateX(-50%)`
                    : 'translate3d(50vw, 0, 0) translateX(-50%) scale(0.94)',
              }}
              className={`group btn-pulse-aura absolute top-0 left-0 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[rgba(16,185,129,0.5)] bg-[#0A0D12]/92 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-[transform,opacity,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-emerald-400 hover:bg-emerald-500/15 cursor-pointer ${
                focusSide && pillCenterX !== null
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <KineticLabel
                trailing={
                  <ArrowUpRight size={14} className="text-emerald-300" aria-hidden="true" />
                }
              >
                Открыть раздел
              </KineticLabel>
            </button>
          </div>
        </div>

        {/* Mobile Layout (< 768px): Vertical Stack with Tap Switching + Accent Pill Directly Below Active Title */}
        <nav
          aria-label="Выбор ключевого направления (мобильная версия)"
          className="flex flex-col items-center gap-6 md:hidden"
        >
          <div className="flex flex-col items-center">
            <a
              href="#sites"
              data-testid="hero-mobile-sites"
              onClick={(e) => handleTitleClick(e, 'sites')}
              className={`text-[3rem] leading-[0.95] tracking-[-0.045em] whitespace-nowrap transition-[opacity,color] duration-300 cursor-pointer ${getWordClassName(
                'sites'
              )}`}
            >
              САЙТЫ
            </a>
            {focusSide === 'sites' && (
              <button
                type="button"
                data-testid="hero-mobile-open-btn"
                onClick={() => openDirection('sites')}
                className="group btn-pulse-aura mt-3.5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[rgba(16,185,129,0.5)] bg-[#0A0D12]/92 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:border-emerald-400 hover:bg-emerald-500/15 cursor-pointer"
              >
                <KineticLabel
                  trailing={
                    <ArrowUpRight size={14} className="text-emerald-300" aria-hidden="true" />
                  }
                >
                  Открыть раздел
                </KineticLabel>
              </button>
            )}
          </div>

          <div className="flex flex-col items-center">
            <a
              href="#marketing"
              data-testid="hero-mobile-marketing"
              onClick={(e) => handleTitleClick(e, 'marketing')}
              className={`text-[3rem] leading-[0.95] tracking-[-0.045em] whitespace-nowrap transition-[opacity,color] duration-300 cursor-pointer ${getWordClassName(
                'marketing'
              )}`}
            >
              МАРКЕТИНГ
            </a>
            {focusSide === 'marketing' && (
              <button
                type="button"
                data-testid="hero-mobile-open-btn"
                onClick={() => openDirection('marketing')}
                className="group btn-pulse-aura mt-3.5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[rgba(16,185,129,0.5)] bg-[#0A0D12]/92 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:border-emerald-400 hover:bg-emerald-500/15 cursor-pointer"
              >
                <KineticLabel
                  trailing={
                    <ArrowUpRight size={14} className="text-emerald-300" aria-hidden="true" />
                  }
                >
                  Открыть раздел
                </KineticLabel>
              </button>
            )}
          </div>
        </nav>
      </div>

      {/* Minimalist Corner Captions */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-2.5 px-5 pb-44 transition-all duration-200 ease-out sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-24 ${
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
              <div className="text-zinc-400">выберите направление в центре экрана</div>
            </div>
          )}
        </div>

        <div className="text-left text-sm leading-snug text-zinc-300 sm:text-right sm:text-[15px]">
          <div>Находка · Владивосток · Работаем по РФ (UTC+10)</div>
          <div className="text-zinc-400">будь в Пульсе — работай в плюсе</div>
        </div>
      </div>
    </section>
  );
}
