import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DUAL_LAYER_CASES,
  DualLayerCase,
  MANIFESTO_STATS,
  ManifestoStat,
} from '../data/orientirData';
import { CaseFilterTag, filterCasesByTag } from '../utils/caseFilter';
import { setFloatingCursorLabel } from './CustomCursor';

interface ManifestoCasesSectionProps {
  onSelectCase: (item: DualLayerCase) => void;
}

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

export function ManifestoCasesSection({ onSelectCase }: ManifestoCasesSectionProps) {
  const [activeTag, setActiveTag] = useState<CaseFilterTag>('all');
  const [countersTriggered, setCountersTriggered] = useState(false);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const statsRef = useRef<HTMLDivElement | null>(null);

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

  const visibleCases = useMemo(
    () => filterCasesByTag(DUAL_LAYER_CASES, activeTag),
    [activeTag]
  );

  return (
    <section
      id="cases"
      className="grid-stone relative border-t border-black/10 py-20 text-[#111214] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Part 1: Editorial Manifesto + Oversized Counters */}
        <div className="grid grid-cols-1 gap-8 border-b border-black/12 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
              01 · Манифест и экономика бизнеса
            </p>
            <h2 className="heading-editorial mt-4 text-3xl font-extrabold text-[#111214] sm:text-5xl">
              Дизайн без выручки ничего не стоит. Мы связываем скорость кода, трафик и отдел продаж.
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-[15px] leading-relaxed text-[#4B4E57]">
              В компаниях Приморья бюджет сгорает не из-за «плохого рынка», а на стыке медленной CMS,
              неотслеженных источников и потерянных звонков.
            </p>
          </div>
        </div>

        <div
          ref={statsRef}
          className="grid grid-cols-2 gap-6 border-b border-black/12 py-12 lg:grid-cols-4 lg:gap-10"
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

        {/* Part 2: Editorial Case Gallery (Dual Visual + Business Results) */}
        <div className="mt-16 flex flex-col gap-6 sm:mt-20 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
              02 · Витрина проектов Приморского края
            </p>
            <h3 className="heading-editorial mt-3 text-3xl font-extrabold text-[#111214] sm:text-[2.65rem]">
              Кейсы с двойным фокусом: продукт и экономика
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
                  className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    pressed
                      ? 'bg-[#111214] text-[#F5F4F0]'
                      : 'border border-black/15 bg-white/75 text-[#2C2E35] hover:border-black/35 hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {visibleCases.map((item, idx) => {
            const isLeadFeatured = visibleCases.length % 2 === 1 && idx === 0;
            return (
              <article
                key={item.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-[#ECEAE2]/75 transition-[border-color,background-color] duration-200 hover:border-black/25 hover:bg-white ${
                  isLeadFeatured ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
                onMouseEnter={() => setFloatingCursorLabel('Открыть кейс ↗')}
                onMouseLeave={() => setFloatingCursorLabel(null)}
              >
                {/* Layer 1: Clean Visual Media */}
                <button
                  type="button"
                  onClick={() => onSelectCase(item)}
                  aria-label={`Открыть кейс: ${item.title}`}
                  className={`relative block overflow-hidden bg-[#191B20] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isLeadFeatured ? 'aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]' : 'aspect-[16/10] w-full'
                  }`}
                >
                  {!failedImgs[item.id] ? (
                    <img
                      src={item.imagePath}
                      alt={item.imageAlt}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImgs((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#14171F] to-[#0E0E10] p-8 font-mono-tech text-sm text-sky-400">
                      {item.domain}
                    </div>
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between font-mono-tech text-xs text-white/90">
                    <span>{item.domain}</span>
                    <span className="font-bold text-teal-300">{item.secondaryResult}</span>
                  </div>
                </button>

                {/* Layer 2: Business Outcome & Entry to Dual-Mode Inspection */}
                <div
                  className={`flex flex-1 flex-col justify-between p-6 sm:p-8 ${
                    isLeadFeatured ? 'lg:col-span-5' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 font-mono-tech text-xs text-[#555861]">
                      <span>{item.code}</span>
                      <span>{item.location}</span>
                    </div>

                    <h4 className="mt-3 font-display text-xl font-extrabold leading-tight text-[#111214] sm:text-2xl">
                      <button
                        type="button"
                        onClick={() => onSelectCase(item)}
                        className="text-left transition-colors hover:text-[#2563EB]"
                      >
                        {item.title}
                      </button>
                    </h4>

                    <p className="mt-3 text-sm leading-relaxed text-[#4B4E57]">
                      {item.economics.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
                    <div>
                      <div className="font-mono-tech text-[11px] text-[#555861]">
                        Главный итог
                      </div>
                      <div className="font-display text-lg font-extrabold text-[#111214] tabular-nums">
                        {item.primaryResult}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectCase(item)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#111214] px-4 py-2.5 text-xs font-semibold text-[#F5F4F0] whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                    >
                      <span>Продукт и экономика</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
