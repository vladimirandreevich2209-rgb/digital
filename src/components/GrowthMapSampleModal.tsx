import { ArrowUpRight, CheckCircle2, FileText, ShieldAlert, X } from 'lucide-react';
import { useEffect } from 'react';
import { DiagnosticGoalBranch, getDiagnosticGoalOption } from '../utils/diagnosticOffer';

interface GrowthMapSampleModalProps {
  open: boolean;
  onClose: () => void;
  goalBranch: DiagnosticGoalBranch;
  siteOr2gis?: string;
  competitors?: string;
  onRequestOwnMap: () => void;
}

const SAMPLE_COMPETITOR_BARS = [
  {
    name: 'Ваш проект (пример расчёта)',
    speed: '3.4 с',
    speedPct: 28,
    gisPos: '8 место в 2ГИС',
    leakPct: 31,
    tone: 'bg-rose-500',
  },
  {
    name: 'Конкурент №1 (лидер ниши)',
    speed: '0.9 с',
    speedPct: 86,
    gisPos: 'ТОП-2 в 2ГИС',
    leakPct: 12,
    tone: 'bg-sky-500',
  },
  {
    name: 'Целевой уровень ПУЛЬС',
    speed: '0.28 с',
    speedPct: 98,
    gisPos: 'ТОП-3 + Нейропоиск',
    leakPct: 6,
    tone: 'bg-teal-600',
  },
];

export function GrowthMapSampleModal({
  open,
  onClose,
  goalBranch,
  siteOr2gis,
  competitors,
  onRequestOwnMap,
}: GrowthMapSampleModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeGoal = getDiagnosticGoalOption(goalBranch);
  const displayDomain = siteOr2gis?.trim() || 'vash-sayt.ru (пример для Приморья)';
  const displayCompetitors =
    competitors?.trim() || 'Конкурент А (2ГИС ТОП-2) · Конкурент Б (Директ)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="growth-map-sample-title"
      data-testid="growth-map-sample-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-[820px] overflow-y-auto border border-black/20 bg-[#FBF9F4] text-[#111214] shadow-2xl">
        {/* Document Header Sheet */}
        <div className="flex items-start justify-between gap-4 border-b border-black/15 bg-[#111214] px-6 py-5 text-white">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-sky-300">
              <FileText size={13} aria-hidden="true" />
              <span>ОБРАЗЕЦ ДОКУМЕНТА · 1 СТРАНИЦА</span>
            </div>
            <h3
              id="growth-map-sample-title"
              className="mt-1.5 font-display text-xl font-extrabold tracking-tight sm:text-2xl"
            >
              Экспресс-карта роста: {displayDomain}
            </h3>
            <p className="mt-1 font-mono-tech text-[11px] text-zinc-400">
              Приоритет: {activeGoal.label} · Ориентиры: {displayCompetitors}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть образец Карты роста"
            data-testid="close-growth-map-sample"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 bg-white/5 text-white transition-colors hover:bg-white hover:text-[#111214] cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Specimen Body */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Block 01: Site & 152-FZ */}
          <section className="border border-black/12 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
              <span className="font-mono-tech text-xs font-bold text-[#2563EB]">
                01 · АУДИТ САЙТА И 152-ФЗ
              </span>
              <span className="font-mono-tech text-[11px] text-[#555861]">
                Скорость 4G + Юридическая проверка
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="border border-rose-700/20 bg-rose-50/70 p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-rose-800">
                  <ShieldAlert size={13} aria-hidden="true" />
                  <span>Зарубежный CDN</span>
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#42454E]">
                  Обнаружены Google Fonts — риск по ч. 5 ст. 18 152-ФЗ. Решение: локальные `.woff2`.
                </p>
              </div>
              <div className="border border-amber-700/20 bg-amber-50/70 p-3.5">
                <div className="font-mono-tech text-[11px] font-bold text-amber-900">
                  Форма без разделения
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#42454E]">
                  Чекбокс ПДн объединён с рассылкой. Решение: 2 раздельных чекбокса по 152-ФЗ и 38-ФЗ.
                </p>
              </div>
              <div className="border border-emerald-700/20 bg-emerald-50/70 p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-emerald-900">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  <span>Вердикт по базе</span>
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#42454E]">
                  Дизайн живой, но мобильный экран грузится 3.4 с — достаточно точечной доработки.
                </p>
              </div>
            </div>
          </section>

          {/* Block 02: Competitor Comparison */}
          <section className="border border-black/12 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
              <span className="font-mono-tech text-xs font-bold text-[#2563EB]">
                02 · СРАВНЕНИЕ С 2–3 КОНКУРЕНТАМИ
              </span>
              <span className="font-mono-tech text-[11px] text-[#555861]">
                Отклик 4G · Позиция в 2ГИС · Потери звонков
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {SAMPLE_COMPETITOR_BARS.map((row) => (
                <div key={row.name} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#111214]">{row.name}</span>
                    <span className="font-mono-tech text-[11px] text-[#555861] tabular-nums">
                      {row.speed} · {row.gisPos} · недозвон ~{row.leakPct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden bg-[#ECEAE2]">
                    <div
                      className={`h-full ${row.tone}`}
                      style={{ width: `${row.speedPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Block 03: 2 Action Scenarios */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              className={`border p-5 ${
                goalBranch === 'rework'
                  ? 'border-[#2563EB] bg-[#EFF6FF]/65'
                  : 'border-black/12 bg-white'
              }`}
            >
              <div className="font-mono-tech text-[11px] font-bold text-[#2563EB]">
                СЦЕНАРИЙ А · ДОРАБОТКА + 152-ФЗ
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-[#111214] tabular-nums">
                от 25 000 – 45 000 ₽ · 5 дней
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#42454E]">
                Закрываем шрифты и формы под РКН, ускоряем первый мобильный экран, обновляем
                карточку 2ГИС для быстрого возврата лидов.
              </p>
            </div>

            <div
              className={`border p-5 ${
                goalBranch === 'new_site' || goalBranch === 'marketing'
                  ? 'border-[#2563EB] bg-[#EFF6FF]/65'
                  : 'border-black/12 bg-white'
              }`}
            >
              <div className="font-mono-tech text-[11px] font-bold text-[#2563EB]">
                СЦЕНАРИЙ Б · САЙТ + ПОТОК ЗАЯВОК
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-[#111214] tabular-nums">
                от 130 000 ₽ · 2–3 недели
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#42454E]">
                Чистый статический сайт (0.28 с), структура под GEO/ИИ-поиск, настройка Директа,
                2ГИС и сквозного коллтрекинга +7 (423).
              </p>
            </div>
          </section>

          {/* Action Footer */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-black/12 pt-4 sm:flex-row sm:items-center">
            <p className="font-mono-tech text-[11px] text-[#555861]">
              Глубокий аудит (от 25 000 ₽) полностью засчитывается в бюджет разработки или маркетинга.
            </p>
            <button
              type="button"
              data-testid="sample-modal-cta"
              onClick={onRequestOwnMap}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 bg-[#111214] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2563EB] cursor-pointer"
            >
              <span>Запросить такую карту под мой проект</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
