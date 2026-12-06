import { Pause, Play } from 'lucide-react';
import { useState } from 'react';

type WebPreviewMode = 'desktop' | 'mobile' | 'code';
type TrafficChannelKey = 'direct' | 'gis' | 'farpost';

const TRAFFIC_DATA: Record<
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

const BOT_SCENARIOS = [
  {
    id: 'calc',
    label: 'Расчёт стоимости',
    reply: 'Квалификация: Автосервис · Находка · Чек от 18 000 ₽ → Передано в CRM за 3 сек',
  },
  {
    id: 'slot',
    label: 'Запись в свободное окно',
    reply: 'Слот подтверждён: Завтра, 11:00 · Напоминание клиенту + пинг администратору',
  },
  {
    id: 'b2b',
    label: 'Запрос КП для ООО (ЭДО)',
    reply: 'Карточка предприятия принята · Смета + договор ЭДО сформированы автоматически',
  },
];

function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
  e.currentTarget.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
}

export function BentoCapabilitiesSection() {
  const [webMode, setWebMode] = useState<WebPreviewMode>('desktop');
  const [channel, setChannel] = useState<TrafficChannelKey>('direct');
  const [callAudioPlaying, setCallAudioPlaying] = useState(true);
  const [botStep, setBotStep] = useState<string>(BOT_SCENARIOS[0].id);

  const activeChannel = TRAFFIC_DATA[channel];
  const activeBot = BOT_SCENARIOS.find((b) => b.id === botStep) ?? BOT_SCENARIOS[0];

  return (
    <section
      id="capabilities"
      className="pulse-dark-surface border-t border-white/10 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tech text-xs font-medium text-sky-400">
              03 · Интерактивная Bento-система компетенций
            </p>
            <h2 className="heading-editorial mt-3 text-3xl font-extrabold text-white sm:text-5xl">
              Экосистема полного цикла без разрывов между подрядчиками
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Каждая ячейка ниже — живой модуль: переключайте режимы адаптива, каналы Приморья и
            сценарии маршрутизации заявок.
          </p>
        </div>

        {/* Modular Asymmetric Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Bento 01 (Span 7): Web Development & 152-FZ Speed */}
          <article
            onPointerMove={handleSpotlightMove}
            className="spotlight-glass flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="font-mono-tech text-xs text-sky-400">
                  01 · Сайты и статика по 152-ФЗ
                </div>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                  Быстрый чистый код без тяжёлых CMS
                </h3>
              </div>

              <div
                className="inline-flex rounded-xl border border-white/10 bg-[#0B0C10] p-1"
                role="tablist"
                aria-label="Режим превью веб-разработки"
              >
                {(
                  [
                    { id: 'desktop', label: 'Desktop' },
                    { id: 'mobile', label: 'Mobile' },
                    { id: 'code', label: 'Zero-CDN' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={webMode === tab.id}
                    onClick={() => setWebMode(tab.id)}
                    className={`min-h-[36px] rounded-lg px-3 py-1 font-mono-tech text-xs whitespace-nowrap transition-colors ${
                      webMode === tab.id
                        ? 'bg-sky-500 font-bold text-[#0E0E10]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#0A0B0E] p-5">
              {webMode === 'desktop' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono-tech text-xs text-zinc-400">
                    <span>Desktop Render · 1440px</span>
                    <span className="text-teal-400">PageSpeed 99/100</span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between font-mono-tech text-xs">
                        <span className="text-zinc-200">Статика ПУЛЬС (РФ)</span>
                        <span className="font-bold text-teal-400">0.28 с</span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-white/10">
                        <div className="h-full w-[14%] rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono-tech text-xs">
                        <span className="text-zinc-400">Типовая CMS / Конструктор</span>
                        <span className="text-rose-400">3.80 с</span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-white/10">
                        <div className="h-full w-[88%] rounded-full bg-rose-400/60" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {webMode === 'mobile' && (
                <div className="flex items-center justify-between gap-5">
                  <div className="space-y-2 text-sm text-zinc-300">
                    <div className="font-mono-tech text-xs text-sky-400">
                      Mobile 4G Приморский край
                    </div>
                    <p>
                      Адаптивная сетка с целями 44px, локальными шрифтами WOFF2 и нулевой задержкой
                      первого экрана даже за пределами города.
                    </p>
                  </div>
                  <div className="shrink-0 rounded-xl border border-teal-400/35 bg-teal-500/10 px-4 py-3 text-center">
                    <div className="font-mono-tech text-2xl font-bold text-teal-300">0.34 с</div>
                    <div className="font-mono-tech text-[11px] text-zinc-300">LCP 4G</div>
                  </div>
                </div>
              )}

              {webMode === 'code' && (
                <pre className="overflow-x-auto font-mono-tech text-xs leading-relaxed text-sky-300">
                  {`font-src: './fonts/*.woff2'   // 0 внешних CDN
api-post: './send.php'        // Сервер в РФ (152-ФЗ)
analytics: consent ? 'ym' : 0 // Строгий Opt-In
lighthouse: 99 / 100          // Без тяжелых плагинов`}
                </pre>
              )}
            </div>
          </article>

          {/* Bento 02 (Span 5): Primorye Traffic & Live SVG Chart */}
          <article
            onPointerMove={handleSpotlightMove}
            className="spotlight-glass flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="font-mono-tech text-xs text-teal-400">
                02 · Трафик Приморского края
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                Директ, 2ГИС и FarPost
              </h3>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(Object.keys(TRAFFIC_DATA) as TrafficChannelKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setChannel(key)}
                    className={`min-h-[38px] rounded-lg px-3 py-1 font-mono-tech text-[11px] whitespace-nowrap transition-colors ${
                      channel === key
                        ? 'border border-teal-400/50 bg-teal-500/15 font-bold text-white'
                        : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {TRAFFIC_DATA[key].label}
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
                  <linearGradient id="bentoLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#2DD4BF" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="75" x2="260" y2="75" stroke="rgba(255,255,255,0.08)" />
                <line x1="0" y1="45" x2="260" y2="45" stroke="rgba(255,255,255,0.06)" />
                <polyline
                  fill="none"
                  stroke="url(#bentoLineGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={activeChannel.points}
                />
              </svg>
            </div>
          </article>

          {/* Bento 03 (Span 5): Regional Calltracking */}
          <article
            onPointerMove={handleSpotlightMove}
            className="spotlight-glass flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="font-mono-tech text-xs text-sky-400">
                03 · Коллтрекинг +7 (423)
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                Запись и аудит звонков
              </h3>
              <p className="mt-2 text-sm text-zinc-400">
                Подменные номера с привязкой к источнику рекламы и еженедельной сводкой по
                потерянным обращениям.
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#0A0B0E] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono-tech text-sm font-bold text-white tabular-nums">
                    +7 (423) •••-48-15
                  </div>
                  <div className="font-mono-tech text-[11px] text-teal-400">
                    Яндекс Директ · 02:14 · Запись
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
          </article>

          {/* Bento 04 (Span 7): Telegram Bots & CRM Routing */}
          <article
            onPointerMove={handleSpotlightMove}
            className="spotlight-glass flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <div>
              <div className="font-mono-tech text-xs text-teal-400">
                04 · Автоматизация и Telegram-боты
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                Кнопочные боты-диспетчеры и интеграция с CRM / ЭДО
              </h3>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                Проектируем детерминированные сценарии без галлюцинаций ИИ: выберите ветку ниже,
                чтобы проверить квалификацию заявки.
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#0A0B0E] p-4 sm:p-5">
              <div className="flex flex-wrap gap-2">
                {BOT_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setBotStep(sc.id)}
                    className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      botStep === sc.id
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6] text-white'
                        : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-teal-400/25 bg-teal-500/10 px-4 py-3 font-mono-tech text-xs text-teal-200">
                {activeBot.reply}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
