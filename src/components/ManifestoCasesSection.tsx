import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DUAL_LAYER_CASES,
  DualLayerCase,
  MANIFESTO_STATS,
  ManifestoStat,
} from '../data/orientirData';
import { CaseFilterTag, filterCasesByTag } from '../utils/caseFilter';
import {
  CasesChoreographyHandle,
  mountCasesChoreography,
} from '../utils/casesChoreography';
import { setFloatingCursorLabel } from './CustomCursor';

interface ManifestoCasesSectionProps {
  onSelectCase: (item: DualLayerCase) => void;
}

const MANIFESTO_TEXT =
  'Дизайн без выручки ничего не стоит. Мы связываем скорость кода, трафик и отдел продаж.';
const MANIFESTO_WORDS = MANIFESTO_TEXT.split(' ');

const FILTER_OPTIONS: { id: CaseFilterTag; label: string }[] = [
  { id: 'all', label: `Все проекты (${DUAL_LAYER_CASES.length})` },
  { id: 'site-traffic', label: 'Сайты 152-ФЗ и трафик' },
  { id: 'calltracking', label: 'Коллтрекинг и звонки' },
  { id: 'b2b', label: 'B2B и ЭДО' },
];

function AnimatedStatValue({ stat, active }: { stat: ManifestoStat; active: boolean }) {
  const [display, setDisplay] = useState<string>(() => {
    const val = stat.decimals ? stat.numericEnd.toFixed(stat.decimals) : String(stat.numericEnd);
    return `${stat.prefix ?? ''}${val}${stat.suffix}`;
  });

  useEffect(() => {
    if (!active) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let startTs = 0;
    let rafId = 0;
    const duration = 780;

    const tick = (ts: number) => {
      if (!startTs) startTs = ts;
      const progress = Math.min(1, (ts - startTs) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = stat.numericEnd * eased;
      const formatted = stat.decimals
        ? current.toFixed(stat.decimals)
        : String(Math.round(current));
      setDisplay(`${stat.prefix ?? ''}${formatted}${stat.suffix}`);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        const finalVal = stat.decimals
          ? stat.numericEnd.toFixed(stat.decimals)
          : String(stat.numericEnd);
        setDisplay(`${stat.prefix ?? ''}${finalVal}${stat.suffix}`);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, stat]);

  return <span className="tabular-nums">{display}</span>;
}

function getAsymmetricGridClass(total: number, idx: number): string {
  if (total === 1) return 'lg:col-span-8';
  if (total === 2) {
    return idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5 lg:mt-14';
  }
  const mod = idx % 4;
  if (mod === 0) return 'lg:col-span-7';
  if (mod === 1) return 'lg:col-span-5 lg:mt-14';
  if (mod === 2) return 'lg:col-span-5';
  return 'lg:col-span-7 lg:mt-14';
}

export function ManifestoCasesSection({ onSelectCase }: ManifestoCasesSectionProps) {
  const [activeTag, setActiveTag] = useState<CaseFilterTag>('all');
  const [countersTriggered, setCountersTriggered] = useState(false);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLHeadingElement | null>(null);
  const choreographyRef = useRef<CasesChoreographyHandle | null>(null);

  useEffect(() => {
    const el = statsRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setCountersTriggered(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setCountersTriggered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Deferred Lenis + GSAP ScrollTrigger choreography scoped specifically to Cases & Manifesto
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    let active = true;
    let handle: CasesChoreographyHandle | null = null;

    mountCasesChoreography(root, manifestoRef.current).then((res) => {
      if (!active) {
        res.destroy();
        return;
      }
      handle = res;
      choreographyRef.current = res;
    });

    return () => {
      active = false;
      choreographyRef.current = null;
      handle?.destroy();
    };
  }, []);

  // Recalculate ScrollTrigger heights & card reveals cleanly whenever case filter changes
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      choreographyRef.current?.refreshCases();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTag]);

  const visibleCases = useMemo(
    () => filterCasesByTag(DUAL_LAYER_CASES, activeTag),
    [activeTag]
  );

  return (
    <section
      id="cases"
      ref={sectionRef}
      className="pulse-stone-surface relative border-t border-black/10 py-24 text-[#111214] sm:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Part 1: Scroll-Scrubbed Editorial Manifesto + Oversized Counters */}
        <div className="grid grid-cols-1 gap-10 border-b border-black/12 pb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
              [ 01 ]
            </p>
            <h2
              ref={manifestoRef}
              aria-label={MANIFESTO_TEXT}
              className="heading-editorial mt-5 text-3xl font-extrabold leading-[1.02] tracking-tight text-[#111214] sm:text-5xl lg:text-6xl"
            >
              {MANIFESTO_WORDS.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="js-manifesto-word inline-block will-change-[opacity,transform]"
                >
                  {word}
                  {index < MANIFESTO_WORDS.length - 1 ? '\u00A0' : ''}
                </span>
              ))}
            </h2>
          </div>
          <div className="space-y-3 lg:col-span-3">
            <p className="text-sm leading-relaxed text-[#555861]">
              В компаниях Приморья бюджет сгорает не из-за «плохого рынка», а на стыке медленной CMS,
              неотслеженных источников и потерянных звонков.
            </p>
            <p
              data-testid="manifesto-slogan"
              className="border-t border-black/12 pt-3 font-mono-tech text-[11px] leading-relaxed text-[#111214]"
            >
              «Держи рынок в пульсе — каждый клик в плюсе» · ООО «iPulse»
            </p>
          </div>
        </div>

        <div
          ref={statsRef}
          className="grid grid-cols-2 gap-8 border-b border-black/12 py-12 lg:grid-cols-4 lg:gap-10"
        >
          {MANIFESTO_STATS.map((stat) => (
            <div key={stat.id} className="space-y-2">
              <div className="font-display text-4xl font-extrabold tracking-tight text-[#111214] sm:text-5xl">
                <AnimatedStatValue stat={stat} active={countersTriggered} />
              </div>
              <div className="text-sm font-semibold text-[#111214]">{stat.label}</div>
              <p className="text-xs leading-relaxed text-[#555861]">{stat.sublabel}</p>
            </div>
          ))}
        </div>

        {/* Part 2: Asymmetric Editorial Case Gallery (Pitcher Layout) */}
        <div className="mt-20 flex flex-col gap-6 sm:mt-24 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
              [ 02 ]
            </p>
            <h3 className="heading-editorial mt-4 text-3xl font-extrabold tracking-tight text-[#111214] sm:text-5xl">
              Продукт и экономика
            </h3>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Фильтр кейсов по направлению"
          >
            {FILTER_OPTIONS.map((opt) => {
              const pressed = activeTag === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setActiveTag(opt.id)}
                  className={`min-h-[40px] border px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.06em] whitespace-nowrap transition-colors ${
                    pressed
                      ? 'border-[#111214] bg-[#111214] font-semibold text-[#F5F4F0]'
                      : 'border-black/15 bg-transparent text-[#555861] hover:border-black/45 hover:text-[#111214]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-16 lg:grid-cols-12">
          {visibleCases.map((item, idx) => (
            <article
              key={item.id}
              data-case-card={item.id}
              className={`${getAsymmetricGridClass(visibleCases.length, idx)} js-case-card`}
            >
              <button
                type="button"
                onClick={() => {
                  setFloatingCursorLabel(null);
                  onSelectCase(item);
                }}
                onMouseEnter={() => setFloatingCursorLabel('Открыть кейс ↗')}
                onMouseLeave={() => setFloatingCursorLabel(null)}
                aria-label={`Открыть кейс: ${item.title}`}
                className={`group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111214] ${
                  idx % 2 === 1 ? 'js-case-col-parallax will-change-transform' : ''
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#14161B]">
                  {!failedImgs[item.id] ? (
                    <div className="js-case-media h-full w-full will-change-transform">
                      <img
                        src={item.imagePath}
                        alt={item.imageAlt}
                        width={960}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImgs((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#14161B] p-8 font-mono-tech text-sm text-zinc-300">
                      {item.domain}
                    </div>
                  )}
                </div>

                {/* Minimal 2-Column Editorial Passport */}
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-black/15 pt-4 sm:grid-cols-12 sm:items-baseline">
                  <div className="sm:col-span-7">
                    <div className="font-mono-tech text-[11px] tracking-[0.08em] text-[#555861]">
                      {item.code} · {item.domain}
                    </div>
                    <h4 className="mt-1.5 font-display text-xl font-extrabold leading-tight tracking-tight text-[#111214] transition-colors group-hover:text-[#2563EB] sm:text-2xl">
                      {item.title}
                    </h4>
                  </div>

                  <div className="sm:col-span-5 sm:text-right">
                    <div className="font-display text-lg font-extrabold tracking-tight text-[#111214] tabular-nums sm:text-xl">
                      {item.primaryResult}
                    </div>
                    <div className="mt-1 font-mono-tech text-xs text-[#555861]">
                      {item.location} · {item.secondaryResult}
                    </div>
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
