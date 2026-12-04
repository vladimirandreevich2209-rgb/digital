import { useRef, useState } from 'react';
import { SiteDirectionView } from '../utils/directionRouting';
import { SculptureMode } from '../utils/sculptureTargets';
import { HeroCanvas3D, HeroInteractionState } from './HeroCanvas3D';

interface HeroSectionProps {
  onSelectDirection: (view: SiteDirectionView) => void;
}

export function HeroSection({ onSelectDirection }: HeroSectionProps) {
  const [focusSide, setFocusSide] = useState<SculptureMode>('sites');

  const interactionRef = useRef<HeroInteractionState>({
    nx: -0.25,
    ny: 0,
    targetMorph: 0,
    pullEnergy: 0,
    dragRotY: 0,
    dragRotX: 0,
  });

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

    interactionRef.current.nx = nx;
    interactionRef.current.ny = ny;

    // Subtle pointer hysteresis so moving mouse left/right smoothly swaps assembled sculpture
    if (nx < -0.06 && focusSide !== 'sites') {
      setFocusSide('sites');
    } else if (nx > 0.06 && focusSide !== 'marketing') {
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

  const focusDirection = (side: SculptureMode) => {
    setFocusSide(side);
    interactionRef.current.targetMorph = side === 'marketing' ? 1 : 0;
  };

  return (
    <section
      id="top"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      className="relative flex h-[100svh] min-h-[620px] max-h-[960px] w-full flex-col justify-between overflow-hidden bg-[#050608] pt-16 select-none"
    >
      {/* Subtle architectural dark ambient glow */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          focusSide === 'sites' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(48% 58% at 32% 52%, rgba(37, 99, 235, 0.2) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          focusSide === 'marketing' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(48% 58% at 68% 52%, rgba(20, 184, 166, 0.22) 0%, rgba(14, 165, 233, 0.08) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Fullscreen Interactive 3D Origami Shard Sculpture Canvas */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <HeroCanvas3D focusSide={focusSide} interactionRef={interactionRef} />
      </div>

      {/* Center Minimalist Monumental Split Choice: САЙТЫ | МАРКЕТИНГ */}
      <div className="relative z-10 m-auto flex max-w-[1380px] flex-col items-center px-4 text-center">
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
            onMouseEnter={() => focusDirection('sites')}
            onFocus={() => focusDirection('sites')}
            onClick={(e) => {
              e.preventDefault();
              if (dragStateRef.current.moved) return;
              onSelectDirection('sites');
            }}
            className={`hero-split-word text-[3rem] sm:text-[5.25rem] md:text-[6.25rem] lg:text-[7.2rem] whitespace-nowrap cursor-pointer ${
              focusSide === 'sites' ? 'is-active' : 'is-inactive'
            }`}
          >
            САЙТЫ
          </a>

          <a
            href="#marketing"
            data-testid="hero-split-marketing"
            onMouseEnter={() => focusDirection('marketing')}
            onFocus={() => focusDirection('marketing')}
            onClick={(e) => {
              e.preventDefault();
              if (dragStateRef.current.moved) return;
              onSelectDirection('marketing');
            }}
            className={`hero-split-word text-[3rem] sm:text-[5.25rem] md:text-[6.25rem] lg:text-[7.2rem] whitespace-nowrap cursor-pointer ${
              focusSide === 'marketing' ? 'is-active' : 'is-inactive'
            }`}
          >
            МАРКЕТИНГ
          </a>
        </div>

        <p className="mt-5 rounded-full border border-white/10 bg-[#050608]/85 px-4 py-1.5 font-mono-tech text-[11px] tracking-wide text-zinc-300 sm:text-xs">
          Ведите или тяните курсор ← → для сборки 3D · Нажмите на направление
        </p>
      </div>

      {/* Minimalist Pitcher-style Corner Captions */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-2.5 px-5 pb-40 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-20">
        <div className="min-h-[42px] text-sm leading-snug text-zinc-200 sm:text-[15px]">
          {focusSide === 'sites' ? (
            <div data-testid="hero-corner-left">
              <div className="font-medium text-white">Быстрые сайты и сервисы по 152-ФЗ</div>
              <div className="text-zinc-400">с загрузкой за 0.28 сек</div>
            </div>
          ) : (
            <div data-testid="hero-corner-left">
              <div className="font-medium text-white">Директ, 2ГИС, FarPost и коллтрекинг</div>
              <div className="text-zinc-400">с окупаемостью в продажах</div>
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
