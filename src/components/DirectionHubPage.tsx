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
import { setFloatingCursorLabel } from './CustomCursor';

interface DirectionHubPageProps {
  direction: 'sites' | 'marketing';
  onSelectDirection: (view: SiteDirectionView, anchor?: string) => void;
  onSelectCase: (item: DualLayerCase) => void;
  onApplyDirectionPreset: (direction: 'sites' | 'marketing') => void;
}

type TrafficChannelKey = 'direct' | 'gis' | 'farpost';

const MARKETING_CHART_DATA: Record<
  TrafficChannelKey,
  { label: string; kpi: string; cpl: string; points: string }
> = {
  direct: {
    label: 'Яндекс Директ',
    kpi: '−34% CPL · Поиск ДВ',
    cpl: '980 ₽',
    points: '10,74 58,64 106,52 154,38 202,26 250,14',
  },
  gis: {
    label: '2ГИС и Карты',
    kpi: 'ТОП-3 · Рейтинг ★ 4.9',
    cpl: '640 ₽',
    points: '10,78 58,70 106,54 154,34 202,22 250,12',
  },
  farpost: {
    label: 'FarPost и Авито',
    kpi: '×2.4 целевых заявок',
    cpl: '790 ₽',
    points: '10,80 58,66 106,48 154,42 202,24 250,16',
  },
};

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
  const activeChannel = MARKETING_CHART_DATA[channel];

  return (
    <div>
      {/* Section 1: Obsidian Direction Hero (Pitcher-style structural clarity) */}
      <section className="grid-obsidian relative overflow-hidden pt-22 pb-16 text-white sm:pt-28 sm:pb-20">
        <div
          className="pointer-events-none absolute -top-40 right-[-8%] h-[480px] w-[480px] rounded-full opacity-35"
          style={{
            background:
              direction === 'sites'
                ? 'radial-gradient(circle, rgba(37, 99, 235, 0.36) 0%, rgba(14, 165, 233, 0.14) 50%, transparent 74%)'
                : 'radial-gradient(circle, rgba(20, 184, 166, 0.36) 0%, rgba(56, 189, 248, 0.14) 50%, transparent 74%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-8">
          {/* Top Breadcrumb + Opposite Direction Switch */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <button
              type="button"
              onClick={() => onSelectDirection('overview', 'top')}
              className="inline-flex min-h-[40px] items-center gap-2 font-mono-tech text-xs text-zinc-300 transition-colors hover:text-sky-300"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>На главную обзорную</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectDirection(oppositeDirection)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 font-mono-tech text-xs text-zinc-200 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <span>Переключить на {oppositeLabel}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Pitcher Split Headline + Sub-tracks */}
          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs font-medium text-sky-400">
                {data.eyebrow}
              </p>
              <h1 className="heading-editorial mt-3 text-[2.45rem] font-extrabold text-white sm:text-[3.6rem] lg:text-[4.35rem]">
                {data.headline}
              </h1>

              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                {data.subTracks.map((track) => (
                  <li key={track.label}>
                    <a
                      href={track.anchor}
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById(track.anchor.slice(1))
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="group flex flex-col gap-1 border-b border-white/8 pb-3 sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <span className="font-display text-lg font-bold text-white underline decoration-white/25 underline-offset-4 transition-colors group-hover:text-sky-300 group-hover:decoration-sky-400">
                        {track.label}
                      </span>
                      <span className="font-mono-tech text-xs text-zinc-400">
                        {track.detail}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#14161B]/90 p-6 sm:p-8 lg:col-span-5">
              <p className="text-[15px] leading-relaxed text-zinc-200 sm:text-base">
                {data.lead}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onApplyDirectionPreset(direction)}
                  className="btn-pacific-cta inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <span>{data.ctaButton}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4-Metric Strip */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 lg:grid-cols-4 lg:gap-10">
            {data.kpiStrip.map((kpi) => (
              <div key={kpi.label}>
                <div className="font-display text-3xl font-extrabold tracking-tight text-sky-300 sm:text-4xl">
                  {kpi.value}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Formats / Packages + Relevant Cases on Warm Stone (#F5F4F0) */}
      <section
        id="direction-packages"
        className="grid-stone border-t border-black/10 py-20 text-[#111214] sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="max-w-3xl">
            <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
              Форматы работы и сметы
            </p>
            <h2 className="heading-editorial mt-3 text-3xl font-extrabold text-[#111214] sm:text-5xl">
              {data.packagesTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4B4E57] sm:text-base">
              {data.packagesSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {data.packages.map((pkg) => (
              <article
                key={pkg.code}
                className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[#0F766E]">
                    <span>{pkg.code}</span>
                    <span className="rounded-md border border-teal-700/20 bg-teal-50 px-2 py-0.5 font-bold text-[#0F766E]">
                      {pkg.badge}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-extrabold text-[#111214] sm:text-2xl">
                    {pkg.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B4E57]">
                    {pkg.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-black/10 pt-4">
                    {pkg.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#111214]">
                        <Check size={14} className="mt-0.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-end justify-between border-t border-black/10 pt-5">
                  <div>
                    <div className="font-mono-tech text-[11px] text-[#555861]">
                      {pkg.timeline}
                    </div>
                    <div className="font-display text-xl font-extrabold text-[#111214] tabular-nums">
                      {pkg.budget}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyDirectionPreset(direction)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#111214] px-4 py-2 text-xs font-semibold text-[#F5F4F0] transition-colors hover:bg-[#2563EB]"
                  >
                    <span>Выбрать</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Direction-specific Deep Engineering / Interactive Module */}
          {direction === 'sites' ? (
            <div id="direction-standards" className="mt-20 border-t border-black/12 pt-16">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
                    Юридический и технический контур РФ
                  </p>
                  <h2 className="heading-editorial mt-2 text-2xl font-extrabold text-[#111214] sm:text-3xl">
                    Два стандарта 152-ФЗ под вашу задачу
                  </h2>
                </div>

                <div
                  className="flex flex-wrap gap-1 rounded-xl border border-black/15 bg-white p-1 sm:inline-flex sm:flex-nowrap"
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
                        className={`min-h-[42px] flex-1 rounded-lg px-3.5 py-2 text-left text-xs font-semibold transition-colors sm:flex-initial sm:whitespace-nowrap sm:px-4 ${
                          selected
                            ? 'bg-[#111214] text-[#F5F4F0]'
                            : 'text-[#4B4E57] hover:text-[#111214]'
                        }`}
                      >
                        {COMPLIANCE_STANDARDS[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-black/10 bg-white p-6 sm:p-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div className="font-mono-tech text-xs font-semibold text-[#0F766E]">
                    {activeStd.label}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold text-[#111214]">
                    {activeStd.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B4E57]">{activeStd.lead}</p>
                  <ul className="mt-5 space-y-2.5">
                    {activeStd.points.map((pt) => (
                      <li
                        key={pt}
                        className="rounded-lg border border-black/8 bg-[#F5F4F0] px-4 py-2.5 text-sm font-medium text-[#111214]"
                      >
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-black/10 bg-[#0E0E10] p-6 text-white lg:col-span-6">
                  <div className="font-mono-tech text-xs text-sky-400">{activeStd.flowTitle}</div>
                  <div className="my-5 space-y-3">
                    {activeStd.flowNodes.map((node) => (
                      <div
                        key={node.title}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <div className="font-mono-tech text-xs font-bold text-teal-400">
                          {node.title}
                        </div>
                        <div className="mt-1 text-sm text-zinc-200">{node.detail}</div>
                      </div>
                    ))}
                  </div>
                  <div className="font-mono-tech text-[11px] text-zinc-400">
                    100% локальные шрифты .woff2 · Без обращения к зарубежным серверам
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div id="direction-standards" className="mt-20 border-t border-black/12 pt-16">
              <div className="max-w-3xl">
                <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
                  Интерактивный контур трафика и аналитики
                </p>
                <h2 className="heading-editorial mt-2 text-2xl font-extrabold text-[#111214] sm:text-3xl">
                  Каналы Приморья и контроль звонков +7 (423)
                </h2>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-black/10 bg-[#0E0E10] p-6 text-white sm:p-8 lg:col-span-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="font-mono-tech text-xs text-teal-400">
                      Динамика заявок по каналам
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(MARKETING_CHART_DATA) as TrafficChannelKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setChannel(key)}
                          className={`min-h-[36px] rounded-lg px-3 py-1 font-mono-tech text-[11px] whitespace-nowrap transition-colors ${
                            channel === key
                              ? 'border border-teal-400/50 bg-teal-500/15 font-bold text-white'
                              : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {MARKETING_CHART_DATA[key].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-white/10 bg-[#0A0B0E] p-4">
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono-tech text-xs font-bold text-teal-300">
                        {activeChannel.kpi}
                      </span>
                      <span className="font-mono-tech text-xs text-zinc-400">
                        CPL: <strong className="text-white">{activeChannel.cpl}</strong>
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 260 90"
                      className="mt-3 h-24 w-full"
                      aria-label="График роста заявок по выбранному каналу"
                    >
                      <defs>
                        <linearGradient id="hubBentoLineGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#2563EB" />
                          <stop offset="100%" stopColor="#2DD4BF" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="75" x2="260" y2="75" stroke="rgba(255,255,255,0.08)" />
                      <line x1="0" y1="45" x2="260" y2="45" stroke="rgba(255,255,255,0.06)" />
                      <polyline
                        fill="none"
                        stroke="url(#hubBentoLineGrad)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={activeChannel.points}
                      />
                    </svg>
                  </div>
                </div>

                <div className="rounded-2xl border border-black/10 bg-[#0E0E10] p-6 text-white sm:p-8 lg:col-span-6">
                  <div className="font-mono-tech text-xs text-sky-400">
                    Коллтрекинг +7 (423) и возврат лидов
                  </div>
                  <p className="mt-2 text-sm text-zinc-300">
                    Подменные номера фиксируют точное объявление и записывают 100% звонков в ваш
                    отдел продаж.
                  </p>
                  <div className="mt-5 rounded-xl border border-white/10 bg-[#0A0B0E] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-mono-tech text-sm font-bold text-white tabular-nums">
                          +7 (423) •••-48-15
                        </div>
                        <div className="font-mono-tech text-[11px] text-teal-400">
                          Яндекс Директ · 02:14 · Аудит
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCallAudioPlaying((prev) => !prev)}
                        aria-label={callAudioPlaying ? 'Пауза аудиоразбора' : 'Запуск аудиоразбора'}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-300"
                      >
                        {callAudioPlaying ? <Pause size={15} /> : <Play size={15} />}
                      </button>
                    </div>
                    <div className="mt-4 flex h-8 items-center gap-1" aria-hidden="true">
                      {[36, 75, 52, 92, 64, 42, 88, 60, 96, 48, 72, 40, 84, 56, 68, 38].map(
                        (h, idx) => (
                          <span
                            key={idx}
                            className={`audio-wave-bar flex-1 rounded-full bg-gradient-to-t from-blue-500 to-teal-400 ${
                              callAudioPlaying ? '' : 'is-paused'
                            }`}
                            style={{
                              height: `${h}%`,
                              animationDelay: `${(idx % 5) * 0.14}s`,
                            }}
                          />
                        )
                      )}
                    </div>
                    <div className="mt-3 flex justify-between border-t border-white/10 pt-2.5 font-mono-tech text-[11px] text-zinc-400">
                      <span>Потери до: 40%</span>
                      <span className="font-bold text-teal-400">После внедрения: &lt; 6%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Direction-specific Cases Showcase */}
          <div id="direction-cases" className="mt-20 border-t border-black/12 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
                  Реализованные проекты направления
                </p>
                <h2 className="heading-editorial mt-2 text-3xl font-extrabold text-[#111214] sm:text-4xl">
                  Кейсы: продукт и экономика
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-[#555861]">
                Нажмите на любой кейс для детального разбора
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {relevantCases.map((item, idx) => {
                const isLead = relevantCases.length % 2 === 1 && idx === 0;
                return (
                  <article
                    key={item.id}
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-[#ECEAE2]/75 transition-[border-color,background-color] duration-200 hover:border-black/25 hover:bg-white ${
                      isLead ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                    }`}
                    onMouseEnter={() => setFloatingCursorLabel('Открыть кейс ↗')}
                    onMouseLeave={() => setFloatingCursorLabel(null)}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCase(item)}
                      aria-label={`Открыть кейс: ${item.title}`}
                      className={`relative block overflow-hidden bg-[#191B20] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isLead
                          ? 'aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[340px]'
                          : 'aspect-[16/10] w-full'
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

                    <div
                      className={`flex flex-1 flex-col justify-between p-6 sm:p-8 ${
                        isLead ? 'lg:col-span-5' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 font-mono-tech text-xs text-[#555861]">
                          <span>{item.code}</span>
                          <span>{item.location}</span>
                        </div>
                        <h3 className="mt-3 font-display text-xl font-extrabold leading-tight text-[#111214] sm:text-2xl">
                          <button
                            type="button"
                            onClick={() => onSelectCase(item)}
                            className="text-left transition-colors hover:text-[#2563EB]"
                          >
                            {item.title}
                          </button>
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#4B4E57]">
                          {direction === 'sites' ? item.product.summary : item.economics.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
                        <div>
                          <div className="font-mono-tech text-[11px] text-[#555861]">
                            Результат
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

          {/* Direction FAQ Accordion */}
          <div id="direction-faq" className="mt-20 grid grid-cols-1 gap-8 border-t border-black/12 pt-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
                Вопросы руководителей
              </p>
              <h2 className="heading-editorial mt-2 text-2xl font-extrabold text-[#111214] sm:text-3xl">
                Частые вопросы перед запуском
              </h2>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {FAQ_ENTRIES.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="overflow-hidden rounded-xl border border-black/10 bg-white"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? '' : faq.id)}
                      className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#111214]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#2563EB]' : 'text-[#555861]'
                        }`}
                      />
                    </button>
                    <div className="faq-body-grid" data-open={isOpen ? 'true' : 'false'}>
                      <div className="faq-body-inner">
                        <p className="border-t border-black/8 px-5 py-4 text-sm leading-relaxed text-[#4B4E57]">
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

      {/* Section 3: 8-Step Process & Stack on Deep Obsidian (#0E0E10) */}
      <section
        id="direction-process"
        className="grid-obsidian border-t border-white/10 py-20 text-white sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs font-medium text-teal-400">
                Пошаговый регламент работы
              </p>
              <h2 className="heading-editorial mt-3 text-3xl font-extrabold text-white sm:text-5xl">
                {data.processTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectDirection(oppositeDirection)}
              className="font-mono-tech text-xs text-sky-400 underline underline-offset-4 hover:text-white"
            >
              Смотреть раздел «{oppositeLabel}» →
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.processSteps.map((step) => (
              <div
                key={step.code}
                className="rounded-2xl border border-white/10 bg-[#14161B] p-6"
              >
                <div className="font-mono-tech text-xs font-bold text-sky-400">
                  {step.code}.
                </div>
                <h3 className="mt-2 font-display text-lg font-extrabold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Tech / Channel Stack Triad */}
          <div className="mt-14 rounded-2xl border border-white/12 bg-[#14161B] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <h3 className="font-display text-2xl font-extrabold text-white">
                {data.stackTitle}
              </h3>
              <button
                type="button"
                onClick={() => onApplyDirectionPreset(direction)}
                className="btn-pacific-cta inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
              >
                <span>{data.ctaButton}</span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.stackGroups.map((grp) => (
                <div key={grp.title}>
                  <div className="font-mono-tech text-xs font-bold text-teal-400">
                    {grp.title}
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-zinc-200">
                    {grp.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-lg border border-white/8 bg-white/[0.03] px-3.5 py-2 text-xs"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
