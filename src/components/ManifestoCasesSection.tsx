import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CAPABILITY_INDEX,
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
import { SiteDirectionView } from '../utils/directionRouting';
import {
  formatCaseSlashTags,
  getStaggeredCaseLayout,
} from '../utils/pulseRhythm';
import { emitOverviewCapabilityHover } from '../utils/overviewParticleEngine';
import { setFloatingCursorLabel } from './CustomCursor';
import { PulseEkgDivider } from './PulseEkgDivider';

interface ManifestoCasesSectionProps {
  onSelectCase: (item: DualLayerCase) => void;
  onSelectDirection?: (view: SiteDirectionView, anchor?: string) => void;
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

export function ManifestoCasesSection({
  onSelectCase,
  onSelectDirection,
}: ManifestoCasesSectionProps) {
  const [activeTag, setActiveTag] = useState<CaseFilterTag>('all');
  const [activeCapIndex, setActiveCapIndex] = useState<string>(CAPABILITY_INDEX[0].code);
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

  const handleCapabilityNavigate = (target: 'sites' | 'marketing' | 'services') => {
    if (!onSelectDirection) return;
    if (target === 'services') {
      onSelectDirection('overview', 'services');
    } else {
      onSelectDirection(target);
    }
  };

  return (
    <section
      id="cases"
      ref={sectionRef}
      className="pulse-stone-surface relative -mt-6 scroll-mt-20 rounded-t-[28px] border-t border-white/60 pt-20 pb-24 text-[#111214] shadow-[0_-24px_60px_rgba(0,0,0,0.42)] sm:-mt-8 sm:rounded-t-[40px] sm:pt-28 sm:pb-32"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Part 1: Scroll-Scrubbed Editorial Manifesto with Inline Typographic Glyphs */}
        <div className="relative">
          <div
            data-overview-anchor="manifesto"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[820px] select-none"
          />
          <div className="relative z-[2]">
            <div className="grid grid-cols-1 gap-10 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <div className="flex items-center gap-3 font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
              <span>[ 01 ]</span>
              <span aria-hidden="true">·</span>
              <span>МАНИФЕСТ И ПУЛЬС СИСТЕМЫ</span>
            </div>
            <p className="mt-5 font-display text-lg font-medium italic tracking-tight text-[#555861] sm:text-xl">
              Там, где <span aria-hidden="true">↪</span>
            </p>
            <h2
              ref={manifestoRef}
              aria-label={MANIFESTO_TEXT}
              className="heading-editorial mt-2 text-3xl font-extrabold leading-[1.02] tracking-tight text-[#111214] sm:text-5xl lg:text-6xl"
            >
              {MANIFESTO_WORDS.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="js-manifesto-word inline-block"
                >
                  {word}
                  {index < MANIFESTO_WORDS.length - 1 ? '\u00A0' : ''}
                </span>
              ))}
              <span className="ml-2 inline-block font-normal text-[#0F766E]" aria-hidden="true">
                ↳
              </span>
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

        <PulseEkgDivider tone="light" label="РИТМ КОНВЕРСИИ · 1.8 С" className="py-2" />

        {/* Bracketed Quantitative Ledger */}
        <div
          ref={statsRef}
          data-testid="quantitative-ledger"
          className="grid grid-cols-1 gap-4 border-b border-black/10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
        >
          {MANIFESTO_STATS.map((stat, idx) => (
            <div
              key={stat.id}
              className="stone-sculpted-card flex flex-col justify-between rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#555861]">
                <span>0{idx + 1}</span>
                <span
                  aria-hidden="true"
                  className={`h-1 w-10 rounded-full ${
                    idx % 2 === 0
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6]'
                      : 'bg-[#14B8A6]/45'
                  }`}
                />
              </div>
              <div className="mt-5 font-display text-4xl font-extrabold tracking-tight text-[#111214] sm:text-5xl">
                <AnimatedStatValue stat={stat} active={countersTriggered} />
              </div>
              <div className="mt-2">
                <div className="text-sm font-bold text-[#111214]">{stat.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#555861]">{stat.sublabel}</p>
              </div>
            </div>
          ))}
        </div>
          </div>
        </div>

        {/* Interactive Numbered (001)-(006) Capability Index (Emotion "What We Do" adaptation) */}
        <div className="relative border-b border-black/12 py-14">
          <div
            data-overview-anchor="capabilities"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[760px] select-none"
          />
          <div className="relative z-[2] grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
              [ 02 · КОМПЕТЕНЦИИ ]
            </p>
            <h3 className="heading-editorial mt-3 text-2xl font-extrabold tracking-tight text-[#111214] sm:text-3xl">
              Что именно мы собираем ⟶
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#555861]">
              Шесть инженерных модулей: нажмите любую строку, чтобы перейти в нужный контур или прайс.
            </p>
            <div aria-hidden="true" className="h-44 lg:hidden" />
          </div>

          <div
            data-testid="capability-index-list"
            className="space-y-2 lg:col-span-8"
          >
            {CAPABILITY_INDEX.map((item) => {
              const isSelected = activeCapIndex === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onMouseEnter={() => {
                    setActiveCapIndex(item.code);
                    emitOverviewCapabilityHover(item.code);
                  }}
                  onFocus={() => {
                    setActiveCapIndex(item.code);
                    emitOverviewCapabilityHover(item.code);
                  }}
                  onClick={() => handleCapabilityNavigate(item.target)}
                  className={`group flex min-h-[58px] w-full flex-col gap-1.5 rounded-xl border px-4 py-3.5 text-left transition-all duration-200 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5 cursor-pointer ${
                    isSelected
                      ? 'border-[#111214] bg-[#0B0F17] text-white shadow-[0_16px_36px_-22px_rgba(11,15,23,0.72)]'
                      : 'border-black/[0.08] bg-white/55 text-[#111214] hover:border-black/20 hover:bg-white/90'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-mono-tech text-xs tabular-nums transition-colors ${
                        isSelected ? 'font-bold text-[#38BDF8]' : 'text-[#555861]'
                      }`}
                    >
                      {item.code}
                    </span>
                    <span
                      className={`font-display text-base font-bold tracking-tight transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:text-lg ${
                        isSelected
                          ? 'translate-x-1 text-white'
                          : 'text-[#111214] group-hover:translate-x-1'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pl-10 sm:justify-end sm:pl-0">
                    <span
                      className={`font-mono-tech text-xs whitespace-nowrap transition-colors ${
                        isSelected ? 'text-zinc-300' : 'text-[#555861]'
                      }`}
                    >
                      {item.outcome}
                    </span>
                    <ArrowUpRight
                      size={15}
                      aria-hidden="true"
                      className={`shrink-0 transition-transform duration-300 ${
                        isSelected
                          ? 'translate-x-0.5 -translate-y-0.5 text-[#38BDF8]'
                          : 'text-[#555861] group-hover:text-[#111214]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
          </div>
        </div>

        {/* Part 2: Staggered Asymmetric Editorial Case Gallery with Technical Dossier */}
        <div className="relative pt-20 sm:pt-24">
          <div
            data-overview-anchor="cases-gallery"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[820px] select-none"
          />
          <div className="relative z-[2]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
              [ 03 · КЕЙСЫ И ПАСПОРТА ]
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
                  className={`min-h-[40px] border px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.06em] whitespace-nowrap transition-colors cursor-pointer ${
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

        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-16 lg:grid-cols-12 lg:items-start">
          {visibleCases.map((item, idx) => {
            const layout = getStaggeredCaseLayout(visibleCases.length, idx);
            const slashMeta = formatCaseSlashTags(item.slashTags);

            return (
              <article
                key={item.id}
                data-case-card={item.id}
                className={`${layout.colSpanClass} ${layout.offsetClass} js-case-card`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setFloatingCursorLabel(null);
                    onSelectCase(item);
                  }}
                  onMouseEnter={() => setFloatingCursorLabel('Открыть паспорт ↗')}
                  onMouseLeave={() => setFloatingCursorLabel(null)}
                  aria-label={`Открыть кейс: ${item.title}`}
                  className={`group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111214] cursor-pointer ${
                    idx % 2 === 1 ? 'js-case-col-parallax will-change-transform' : ''
                  }`}
                >
                  <div
                    className={`case-card-frame ${layout.aspectClass} w-full overflow-hidden rounded-2xl border border-black/10 bg-[#14161B] shadow-[0_18px_42px_-24px_rgba(17,18,20,0.35)]`}
                  >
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

                  {/* Clean Slash Metadata + Sculpted 2-Column Technical Dossier */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#555861]">
                    <span>{slashMeta}</span>
                    <span className="tabular-nums">{item.code}</span>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-black/12 pt-3.5 sm:grid-cols-12 sm:items-baseline">
                    <div className="sm:col-span-7">
                      <h4 className="font-display text-xl font-extrabold leading-tight tracking-tight text-[#111214] transition-colors group-hover:text-[#0F766E] sm:text-2xl">
                        {item.title}
                      </h4>
                      <div className="mt-1.5 font-mono-tech text-[11px] text-[#555861]">
                        {item.domain}
                      </div>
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
            );
          })}
        </div>
          </div>
        </div>
      </div>
    </section>
  );
}
