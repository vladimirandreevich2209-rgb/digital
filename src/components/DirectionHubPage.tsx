import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { DIRECTION_CONTENT } from '../data/directionData';
import {
  COMPLIANCE_STANDARDS,
  DUAL_LAYER_CASES,
  DualLayerCase,
  FAQ_ENTRIES,
} from '../data/orientirData';
import { SiteDirectionView } from '../utils/directionRouting';
import {
  formatCaseSlashTags,
  getNextDirectionTransition,
  getStaggeredCaseLayout,
} from '../utils/pulseRhythm';
import { setFloatingCursorLabel } from './CustomCursor';
import { DirectionBackdropArt } from './DirectionBackdropArt';
import { DirectionParticleCanvas } from './DirectionParticleCanvas';
import { KineticLabel } from './KineticLabel';
import { PulseEkgDivider } from './PulseEkgDivider';

interface DirectionHubPageProps {
  direction: 'sites' | 'marketing';
  onSelectDirection: (view: SiteDirectionView, anchor?: string) => void;
  onSelectCase: (item: DualLayerCase) => void;
  onApplyDirectionPreset: (direction: 'sites' | 'marketing') => void;
}

type TrafficChannelKey = 'direct' | 'gis' | 'farpost';

interface ChannelPerformanceSpec {
  label: string;
  headline: string;
  cpl: string;
  conversionRate: string;
  qualifiedCalls: string;
  paybackCycle: string;
  sparkPoints: number[];
}

const CHANNEL_MATRIX_DATA: Record<TrafficChannelKey, ChannelPerformanceSpec> = {
  direct: {
    label: 'Яндекс Директ',
    headline: '−34% стоимость обращения · Поиск ДВ + РСЯ',
    cpl: '980 ₽',
    conversionRate: '6.8%',
    qualifiedCalls: '78%',
    paybackCycle: '5 недель',
    sparkPoints: [24, 38, 34, 52, 64, 58, 79, 86, 94],
  },
  gis: {
    label: '2ГИС и Карты',
    headline: 'ТОП-3 выдачи · Геоконтур Находка и Владивосток',
    cpl: '640 ₽',
    conversionRate: '11.4%',
    qualifiedCalls: '84%',
    paybackCycle: '3 недели',
    sparkPoints: [30, 44, 56, 61, 74, 82, 88, 92, 98],
  },
  farpost: {
    label: 'FarPost и Авито',
    headline: '×2.4 целевых обращений по товарным и B2B-позициям',
    cpl: '790 ₽',
    conversionRate: '8.2%',
    qualifiedCalls: '73%',
    paybackCycle: '4 недели',
    sparkPoints: [20, 31, 47, 42, 66, 70, 76, 84, 90],
  },
};

const OSCILLOSCOPE_BARS = [
  32, 74, 48, 92, 62, 38, 86, 58, 96, 44, 70, 36, 82, 54, 68, 34, 78, 46, 88, 40,
];

export function DirectionHubPage({
  direction,
  onSelectDirection,
  onSelectCase,
  onApplyDirectionPreset,
}: DirectionHubPageProps) {
  const data = DIRECTION_CONTENT[direction];
  const oppositeDirection: 'sites' | 'marketing' =
    direction === 'sites' ? 'marketing' : 'sites';
  const oppositeLabel = oppositeDirection === 'sites' ? 'Сайты' : 'Маркетинг';

  const relevantCases = DUAL_LAYER_CASES.filter((item) =>
    item.directions.includes(direction)
  );
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [standard, setStandard] = useState<'A' | 'B'>('A');
  const [channel, setChannel] = useState<TrafficChannelKey>('direct');
  const [callAudioPlaying, setCallAudioPlaying] = useState(true);
  const [openFaq, setOpenFaq] = useState<string>(FAQ_ENTRIES[0].id);

  const activeStd = COMPLIANCE_STANDARDS[standard];
  const activeChannel = CHANNEL_MATRIX_DATA[channel];
  const nextTransition = getNextDirectionTransition(direction);

  const directionSurfaceClass =
    direction === 'sites' ? 'pulse-sites-surface' : 'pulse-marketing-surface';
  const directionEyebrowTone =
    direction === 'sites' ? 'text-sky-300/90' : 'text-emerald-300/90';

  return (
    <div>
      <DirectionParticleCanvas direction={direction} />
      {/* Section 1: Concept 1 Obsidian Direction Hero */}
      <section className={`${directionSurfaceClass} relative overflow-hidden pt-24 pb-16 text-white sm:pt-32 sm:pb-24`}>
        <DirectionBackdropArt direction={direction} variant="hero" />
        <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
          {/* Top Breadcrumb + Opposite Direction Switch */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-5">
            <button
              type="button"
              onClick={() => onSelectDirection('overview', 'top')}
              className="inline-flex min-h-[40px] items-center gap-2 font-mono-tech text-xs text-zinc-400 transition-colors hover:text-white"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>На главную обзорную</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectDirection(oppositeDirection)}
              className="inline-flex min-h-[40px] items-center gap-2 border border-white/20 bg-transparent px-4 py-2 font-mono-tech text-xs text-zinc-200 transition-colors hover:border-white hover:bg-white hover:text-[#111214]"
            >
              <span>Раздел «{oppositeLabel}»</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          {/* Pitcher Split Headline + Sub-tracks */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className={`font-mono-tech text-xs uppercase tracking-[0.14em] ${directionEyebrowTone}`}>
                {data.eyebrow}
              </p>
              <h1 className="heading-editorial mt-4 text-[2.45rem] font-extrabold leading-[1.02] tracking-tight text-white sm:text-[3.75rem] lg:text-[4.5rem]">
                {data.headline}
              </h1>

              <ul className="mt-8 border-t border-white/12">
                {data.subTracks.map((track) => (
                  <li key={track.label} className="border-b border-white/10">
                    <a
                      href={track.anchor}
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById(track.anchor.slice(1))
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="group flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <span className="font-display text-lg font-bold text-white transition-colors group-hover:text-[#38BDF8]">
                        {track.label}
                      </span>
                      <span className="font-mono-tech text-xs text-zinc-400 transition-colors group-hover:text-zinc-200">
                        {track.detail}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between border-t border-white/12 pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:border-white/12 lg:pl-8 lg:pt-0">
              <p className="text-[15px] leading-relaxed text-zinc-300 sm:text-base">
                {data.lead}
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onApplyDirectionPreset(direction)}
                  className="group btn-pulse-aura inline-flex min-h-[50px] w-full items-center justify-between border border-white bg-white px-6 py-3.5 text-sm font-semibold text-[#111214] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white cursor-pointer"
                >
                  <KineticLabel>{data.ctaButton}</KineticLabel>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* 4-Metric Strip */}
          <div className="mt-14 grid grid-cols-2 gap-8 border-t border-white/12 pt-10 lg:grid-cols-4 lg:gap-10">
            {data.kpiStrip.map((kpi) => (
              <div key={kpi.label}>
                <div className="font-display text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
                  {kpi.value}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{kpi.label}</p>
              </div>
            ))}
          </div>

          <PulseEkgDivider tone="dark" label="ЖИВОЙ ПУЛЬС НАПРАВЛЕНИЯ" className="mt-10" />
        </div>
      </section>

      {/* Section 2: Formats + Interactive Engineering + Cases + FAQ on Warm Stone */}
      <section
        id="direction-packages"
        className="pulse-stone-surface scroll-mt-20 border-t border-black/10 text-[#111214]"
      >
        {/* Band 1: Formats & Budgets */}
        <div className="relative overflow-hidden pt-24 pb-20 sm:pt-28 sm:pb-24">
          <DirectionBackdropArt direction={direction} variant="packages" />
          <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="max-w-3xl">
              <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
                [ 01 · ФОРМАТЫ И СМЕТЫ ]
              </p>
              <h2 className="heading-editorial mt-4 text-3xl font-extrabold tracking-tight text-[#111214] sm:text-5xl">
                {data.packagesTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4B4E57] sm:text-base">
                {data.packagesSubtitle}
              </p>
            </div>

            {/* Direction-Differentiated Package Architecture: Architectural Blueprint (Sites) vs Sculpted Growth Studio (Marketing) */}
            <div
              className={
                direction === 'sites'
                  ? 'mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3'
                  : 'mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3'
              }
            >
            {data.packages.map((pkg, idx) => (
              <article
                key={pkg.code}
                className={
                  direction === 'sites'
                    ? `relative flex flex-col justify-between border border-black/15 bg-[#FCFBF7]/85 p-7 transition-colors hover:border-[#0284C7] ${
                        idx === 1 ? 'border-t-2 border-t-[#0284C7] shadow-[0_18px_40px_-28px_rgba(2,132,199,0.28)]' : ''
                      }`
                    : `stone-sculpted-card relative flex flex-col justify-between rounded-2xl p-7 transition-transform duration-300 hover:-translate-y-0.5 ${
                        idx === 1 ? 'ring-1 ring-[#0F766E]/35' : ''
                      }`
                }
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#555861]">
                    <span className={direction === 'sites' ? 'text-[#0369A1] font-bold' : 'text-[#0F766E] font-bold'}>
                      {pkg.code}
                    </span>
                    <span>{pkg.badge}</span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#111214]">
                    {pkg.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#4B4E57]">
                    {pkg.summary}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-black/10 pt-5">
                    {pkg.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#111214]"
                      >
                        <Check
                          size={14}
                          className={`mt-0.5 shrink-0 ${
                            direction === 'sites' ? 'text-[#0284C7]' : 'text-[#0F766E]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex items-end justify-between border-t border-black/10 pt-5">
                  <div>
                    <div className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#555861]">
                      {pkg.timeline}
                    </div>
                    <div className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#111214] tabular-nums">
                      {pkg.budget}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyDirectionPreset(direction)}
                    className={`inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      direction === 'sites'
                        ? 'border border-[#111214] bg-[#111214] text-[#F5F4F0] hover:border-[#0284C7] hover:bg-[#0284C7]'
                        : 'rounded-xl bg-[#0F766E] text-white hover:bg-[#111214]'
                    }`}
                  >
                    <span>Выбрать</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
            </div>
          </div>
        </div>

        {/* Band 2: Direction-specific Interactive Contour (Zero nested cards-within-cards) */}
        <div id="direction-standards" className="relative scroll-mt-20 overflow-hidden border-t border-black/12 py-20 sm:py-24">
          <DirectionBackdropArt direction={direction} variant="standards" />
          <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
            {direction === 'sites' ? (
              <div>
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
                    [ 02 · КОНТУР 152-ФЗ ]
                  </p>
                  <h2 className="heading-editorial mt-3 text-2xl font-extrabold tracking-tight text-[#111214] sm:text-4xl">
                    Два стандарта под вашу задачу
                  </h2>
                </div>

                <div
                  className="inline-flex flex-wrap border border-black/20"
                  role="tablist"
                  aria-label="Выбор стандарта безопасности 152-ФЗ"
                >
                  {(['A', 'B'] as const).map((key) => {
                    const selected = standard === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setStandard(key)}
                        className={`min-h-[42px] px-4 py-2 font-mono-tech text-xs font-semibold transition-colors sm:whitespace-nowrap ${
                          selected
                            ? 'bg-[#111214] text-[#F5F4F0]'
                            : 'bg-transparent text-[#555861] hover:text-[#111214]'
                        }`}
                      >
                        {COMPLIANCE_STANDARDS[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-10 border-t border-black/15 pt-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div className="font-mono-tech text-xs uppercase tracking-[0.1em] text-[#555861]">
                    {activeStd.label}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#111214]">
                    {activeStd.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4B4E57]">{activeStd.lead}</p>
                  <ul className="mt-6 divide-y divide-black/10 border-y border-black/10">
                    {activeStd.points.map((pt) => (
                      <li
                        key={pt}
                        className="py-3 text-sm font-medium text-[#111214]"
                      >
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pulse-sites-surface relative flex flex-col justify-between border border-sky-400/25 p-7 text-white shadow-[inset_0_1px_0_rgba(125,211,252,0.16)] sm:p-8 lg:col-span-6">
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-xs uppercase tracking-[0.1em] text-sky-300/90">
                    <span>{activeStd.flowTitle}</span>
                    <span className="text-[10px] text-zinc-400">PIPELINE 152-ФЗ</span>
                  </div>
                  {/* Connected Visual Pipeline Spine */}
                  <div className="relative my-6 space-y-5 pl-7 before:absolute before:top-3 before:bottom-3 before:left-[9px] before:w-[1px] before:bg-gradient-to-b before:from-sky-400 before:via-sky-400/45 before:to-teal-400/35">
                    {activeStd.flowNodes.map((node, nodeIdx) => (
                      <div
                        key={node.title}
                        className="relative border border-white/10 bg-white/[0.025] px-4 py-3.5"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-4 -left-[25px] flex h-3.5 w-3.5 items-center justify-center border border-sky-400 bg-[#070A10] font-mono-tech text-[8px] font-bold text-sky-300"
                        >
                          {nodeIdx + 1}
                        </span>
                        <div className="font-mono-tech text-xs font-bold text-white">
                          {node.title}
                        </div>
                        <div className="mt-1 text-sm text-zinc-300">{node.detail}</div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-white/10 pt-3 font-mono-tech text-[11px] text-sky-200/75">
                    100% локальные шрифты .woff2 · Без обращения к зарубежным серверам
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="max-w-3xl">
                <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
                  [ 02 · КОНТУР ТРАФИКА И ЗВОНКОВ ]
                </p>
                <h2 className="heading-editorial mt-3 text-2xl font-extrabold tracking-tight text-[#111214] sm:text-4xl">
                  Матрица каналов Приморья и контроль звонков +7 (423)
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Interactive Channel Performance Matrix (Dynamic Growth Surface) */}
                <div className="pulse-marketing-surface flex flex-col justify-between rounded-2xl border border-emerald-400/20 p-7 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-9 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-5">
                      <span className="font-mono-tech text-xs uppercase tracking-[0.1em] text-zinc-400">
                        Матрица эффективности каналов
                      </span>
                      <div
                        className="flex flex-wrap gap-1.5"
                        role="tablist"
                        aria-label="Выбор рекламного канала Приморского края"
                      >
                        {(Object.keys(CHANNEL_MATRIX_DATA) as TrafficChannelKey[]).map((key) => {
                          const selected = channel === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              onClick={() => setChannel(key)}
                              className={`min-h-[36px] rounded-full border px-3.5 py-1 font-mono-tech text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                                selected
                                  ? 'border-emerald-300 bg-emerald-400 font-semibold text-[#060B0C]'
                                  : 'border-white/15 bg-transparent text-zinc-400 hover:border-white/40 hover:text-white'
                              }`}
                            >
                              {CHANNEL_MATRIX_DATA[key].label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
                      <div>
                        <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-zinc-400">
                          Средняя цена целевого обращения (CPL)
                        </div>
                        <div className="mt-2 font-display text-5xl font-extrabold tracking-tight text-white tabular-nums sm:text-6xl">
                          {activeChannel.cpl}
                        </div>
                        <p className="mt-2 max-w-xs text-sm leading-relaxed text-zinc-300">
                          {activeChannel.headline}
                        </p>
                      </div>

                      {/* Dynamic Channel Growth Sparkline */}
                      <div className="w-full max-w-[200px] rounded-xl border border-emerald-400/20 bg-white/[0.03] p-3">
                        <div className="flex items-center justify-between font-mono-tech text-[10px] text-emerald-300">
                          <span>Траектория лидов</span>
                          <span>9 нед.</span>
                        </div>
                        <svg
                          viewBox="0 0 160 44"
                          className="mt-2 h-11 w-full overflow-visible"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="mktSparkFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          {(() => {
                            const pts = activeChannel.sparkPoints;
                            const stepX = 160 / (pts.length - 1);
                            const poly = pts
                              .map((v, i) => `${(i * stepX).toFixed(1)},${(42 - (v / 100) * 36).toFixed(1)}`)
                              .join(' ');
                            const area = `0,42 ${poly} 160,42`;
                            const lastX = 160;
                            const lastY = 42 - (pts[pts.length - 1] / 100) * 36;
                            return (
                              <>
                                <polygon points={area} fill="url(#mktSparkFill)" />
                                <polyline
                                  fill="none"
                                  stroke="#34D399"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  points={poly}
                                />
                                <circle cx={lastX} cy={lastY} r="3.2" fill="#A7F3D0" />
                              </>
                            );
                          })()}
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-1 divide-y divide-white/12 border-t border-white/12 pt-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:pt-6">
                    <div className="py-3.5 sm:py-0 sm:pr-4">
                      <div className="font-mono-tech text-[11px] text-zinc-500">Конверсия</div>
                      <div className="mt-1.5 font-display text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                        {activeChannel.conversionRate}
                      </div>
                    </div>
                    <div className="py-3.5 sm:px-4 sm:py-0">
                      <div className="font-mono-tech text-[11px] text-zinc-500">Целевые звонки</div>
                      <div className="mt-1.5 font-display text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                        {activeChannel.qualifiedCalls}
                      </div>
                    </div>
                    <div className="py-3.5 sm:py-0 sm:pl-4">
                      <div className="font-mono-tech text-[11px] text-zinc-500">Окупаемость</div>
                      <div className="mt-1.5 font-display text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                        {activeChannel.paybackCycle}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dynamic Audio Oscilloscope for +7 (423) Call Recording */}
                <div className="pulse-marketing-surface flex flex-col justify-between rounded-2xl border border-emerald-400/20 p-7 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-9 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-white/12 pb-5">
                      <span className="font-mono-tech text-xs uppercase tracking-[0.1em] text-emerald-300/85">
                        Коллтрекинг +7 (423)
                      </span>
                      <span className="font-mono-tech text-[11px] text-zinc-500">
                        REC · 02:14
                      </span>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-mono-tech text-lg font-bold tracking-tight text-white tabular-nums">
                          +7 (423) •••-48-15
                        </div>
                        <div className="mt-1 font-mono-tech text-xs text-zinc-400">
                          Яндекс Директ · Запись отдела продаж
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCallAudioPlaying((prev) => !prev)}
                        aria-label={callAudioPlaying ? 'Пауза аудиоразбора' : 'Запуск аудиоразбора'}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-400/10 text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-emerald-400 hover:text-[#060B0C]"
                      >
                        {callAudioPlaying ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                    </div>

                    {/* Emerald Oscilloscope */}
                    <div className="mt-8 flex h-12 items-center gap-1" aria-hidden="true">
                      {OSCILLOSCOPE_BARS.map((h, idx) => (
                        <span
                          key={idx}
                          className={`audio-wave-bar flex-1 rounded-full ${
                            idx % 3 === 0 ? 'bg-teal-400/75' : 'bg-white/90'
                          } ${callAudioPlaying ? '' : 'is-paused'}`}
                          style={{
                            height: `${h}%`,
                            animationDelay: `${(idx % 6) * 0.13}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-2 divide-x divide-white/12 border-t border-white/12 pt-5">
                    <div className="pr-4">
                      <div className="font-mono-tech text-[11px] text-zinc-500">Потери до</div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-zinc-400 tabular-nums">
                        40%
                      </div>
                    </div>
                    <div className="pl-4">
                      <div className="font-mono-tech text-[11px] text-zinc-500">После аудита</div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                        &lt; 6%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Band 3: Direction Cases — Editorial Passport Layout */}
        <div id="direction-cases" className="relative scroll-mt-20 overflow-hidden border-t border-black/12 py-20 sm:py-24">
          <DirectionBackdropArt direction={direction} variant="cases" />
          <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
                  [ 03 · КЕЙСЫ НАПРАВЛЕНИЯ ]
                </p>
                <h2 className="heading-editorial mt-3 text-3xl font-extrabold tracking-tight text-[#111214] sm:text-5xl">
                  Проекты в работе
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-[#555861]">
                Нажмите на кейс для открытия разбора «Продукт / Экономика»
              </span>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-16 lg:grid-cols-12 lg:items-start">
              {relevantCases.map((item, idx) => {
                const layout = getStaggeredCaseLayout(relevantCases.length, idx);
                const slashMeta = formatCaseSlashTags(item.slashTags);
                return (
                  <article key={item.id} className={`${layout.colSpanClass} ${layout.offsetClass}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setFloatingCursorLabel(null);
                        onSelectCase(item);
                      }}
                      onMouseEnter={() => setFloatingCursorLabel('Открыть паспорт ↗')}
                      onMouseLeave={() => setFloatingCursorLabel(null)}
                      aria-label={`Открыть кейс: ${item.title}`}
                      className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111214] cursor-pointer"
                    >
                      <div
                        className={`case-card-frame ${layout.aspectClass} w-full overflow-hidden rounded-lg bg-[#14161B]`}
                      >
                        {!failedImgs[item.id] ? (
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
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#14161B] p-8 font-mono-tech text-sm text-zinc-300">
                            {item.domain}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#555861]">
                        <span>{slashMeta}</span>
                        <span className="tabular-nums">{item.code}</span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-black/15 pt-3.5 sm:grid-cols-12 sm:items-baseline">
                        <div className="sm:col-span-7">
                          <h3 className="font-display text-xl font-extrabold leading-tight tracking-tight text-[#111214] transition-colors group-hover:text-[#0F766E] sm:text-2xl">
                            {item.title}
                          </h3>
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

        {/* Band 4: Direction FAQ Accordion — Minimal Hairline Dividers */}
        <div id="direction-faq" className="relative scroll-mt-20 overflow-hidden border-t border-black/12 py-20 sm:py-24">
          <DirectionBackdropArt direction={direction} variant="faq" />
          <div className="relative z-[2] mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-tech text-xs tracking-[0.14em] text-[#555861]">
                [ 04 · ВОПРОСЫ ]
              </p>
              <h2 className="heading-editorial mt-3 text-2xl font-extrabold tracking-tight text-[#111214] sm:text-4xl">
                Перед запуском
              </h2>
            </div>

            <div className="divide-y divide-black/15 border-y border-black/15 lg:col-span-8">
              {FAQ_ENTRIES.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? '' : faq.id)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-semibold text-[#111214] transition-colors hover:text-[#2563EB]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#111214]' : 'text-[#555861]'
                        }`}
                      />
                    </button>
                    <div className="faq-body-grid" data-open={isOpen ? 'true' : 'false'}>
                      <div className="faq-body-inner">
                        <p className="pb-5 text-sm leading-relaxed text-[#4B4E57]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 8-Step Numbered Process + Stack Triad */}
      <section
        id="direction-process"
        className={`${directionSurfaceClass} scroll-mt-20 border-t border-white/10 text-white`}
      >
        <div className="relative overflow-hidden pt-24 pb-20 sm:pt-28 sm:pb-24">
          <DirectionBackdropArt direction={direction} variant="process" />
          <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={`font-mono-tech text-xs uppercase tracking-[0.14em] ${directionEyebrowTone}`}>
                [ РЕГЛАМЕНТ РАБОТЫ ]
              </p>
              <h2 className="heading-editorial mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {data.processTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectDirection(oppositeDirection)}
              className="font-mono-tech text-xs text-zinc-400 underline underline-offset-4 transition-colors hover:text-white"
            >
              Смотреть раздел «{oppositeLabel}» →
            </button>
          </div>

          {/* 8-Step Full-Width Swiss Numbered Table */}
          <div className="mt-12 border-b border-white/12">
            {data.processSteps.map((step) => (
              <div
                key={step.code}
                className="grid grid-cols-1 gap-3 border-t border-white/12 py-6 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="font-mono-tech text-xs text-zinc-500 tabular-nums md:col-span-2">
                  {step.code}
                </div>
                <h3 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl md:col-span-4">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400 md:col-span-6">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
          </div>
        </div>

        {/* Band 6: Tech / Channel Stack Triad + Next Direction Continuation */}
        <div className="relative overflow-hidden border-t border-white/10 pt-20 pb-24 sm:pb-28">
          <DirectionBackdropArt direction={direction} variant="stack" />
          <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {data.stackTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => onApplyDirectionPreset(direction)}
                  className="group btn-pulse-aura inline-flex min-h-[46px] items-center gap-2 border border-white bg-white px-5 py-2.5 text-xs font-semibold text-[#111214] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white cursor-pointer"
                >
                  <KineticLabel>{data.ctaButton}</KineticLabel>
                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/12 border-y border-white/12 md:grid-cols-3 md:divide-x md:divide-y-0 md:divide-white/12">
                {data.stackGroups.map((grp) => (
                  <div key={grp.title} className="py-7 md:px-8 md:first:pl-0 md:last:pr-0">
                    <div className="font-mono-tech text-xs uppercase tracking-[0.1em] text-zinc-400">
                      {grp.title}
                    </div>
                    <ul className="mt-4 divide-y divide-white/8">
                      {grp.items.map((item) => (
                        <li key={item} className="py-2.5 text-xs text-zinc-200">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Emotion-inspired Next Direction Continuation Trigger */}
            <div className="mt-20 border-t border-white/12 pt-14">
              <button
                type="button"
                data-testid="direction-next-continuation"
                onClick={() => onSelectDirection(nextTransition.targetView)}
                className="group flex w-full flex-col justify-between gap-6 border border-white/12 bg-white/[0.02] p-7 text-left transition-colors hover:border-emerald-400/50 hover:bg-white/[0.04] sm:flex-row sm:items-center sm:p-10 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                    {nextTransition.kicker}
                  </div>
                  <div className="font-display text-2xl font-extrabold tracking-tight text-white transition-colors group-hover:text-emerald-300 sm:text-4xl">
                    {nextTransition.title} <span aria-hidden="true">↳</span>
                  </div>
                  <p className="max-w-xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
                    {nextTransition.subtitle}
                  </p>
                </div>

                <span className="btn-pulse-aura inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white px-5 py-3 text-xs font-bold text-[#111214] whitespace-nowrap">
                  <KineticLabel trailing={<ArrowRight size={14} aria-hidden="true" />}>
                    {nextTransition.ctaLabel}
                  </KineticLabel>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
