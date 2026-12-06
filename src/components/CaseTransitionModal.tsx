import { ArrowUpRight, Layers, TrendingUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DualLayerCase } from '../data/orientirData';

interface CaseTransitionModalProps {
  caseItem: DualLayerCase | null;
  onClose: () => void;
  onApplyToProject: (caseItem: DualLayerCase) => void;
}

type CaseInspectionMode = 'product' | 'economics';

export function CaseTransitionModal({
  caseItem,
  onClose,
  onApplyToProject,
}: CaseTransitionModalProps) {
  const [mode, setMode] = useState<CaseInspectionMode>('product');

  useEffect(() => {
    setMode('product');
  }, [caseItem?.id]);

  useEffect(() => {
    if (!caseItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [caseItem, onClose]);

  if (!caseItem) return null;

  return (
    <div
      id="caseTransitionModal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="caseModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="pulse-dark-surface flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 text-white shadow-2xl"
        data-native-scroll="true"
      >
        {/* Top Modal Header + Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#090B10]/90 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <div className="font-mono-tech text-xs text-sky-400">
              {caseItem.code} · {caseItem.location}
            </div>
            <h3
              id="caseModalTitle"
              className="mt-1 truncate font-display text-lg font-extrabold text-white sm:text-xl"
            >
              {caseItem.title}
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {/* Killer B2B Toggle: Product vs Economics */}
            <div
              className="inline-flex rounded-xl border border-white/15 bg-white/[0.04] p-1"
              role="tablist"
              aria-label="Режим просмотра кейса"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'product'}
                onClick={() => setMode('product')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  mode === 'product'
                    ? 'bg-white text-[#0E0E10]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Layers size={14} aria-hidden="true" />
                <span>Продукт</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'economics'}
                onClick={() => setMode('economics')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  mode === 'economics'
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6] text-white'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <TrendingUp size={14} aria-hidden="true" />
                <span>Экономика</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть разбор кейса"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Dual-Layer Content */}
        <div className="overflow-y-auto p-5 sm:p-7" data-native-scroll="true">
          {mode === 'product' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="overflow-hidden rounded-xl border border-white/10 md:col-span-7">
                  <img
                    src={caseItem.imagePath}
                    alt={caseItem.imageAlt}
                    width={960}
                    height={600}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-56 w-full object-cover sm:h-64"
                  />
                </div>
                <div className="flex flex-col justify-between gap-4 md:col-span-5">
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {caseItem.product.summary}
                  </p>
                  <div className="grid grid-cols-1 gap-2.5">
                    {caseItem.product.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                      >
                        <span className="text-xs text-zinc-400">{m.label}</span>
                        <span className="font-mono-tech text-sm font-bold text-sky-400">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="font-mono-tech text-xs text-teal-400">
                  Архитектура и стек решения
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono-tech text-xs text-zinc-300">
                  {caseItem.product.stack.map((tech, i) => (
                    <span key={tech}>
                      {tech}
                      {i < caseItem.product.stack.length - 1 ? ' ·' : ''}
                    </span>
                  ))}
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-zinc-200">
                  {caseItem.product.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                {caseItem.economics.summary}
              </p>

              {/* Top Financial Summary Triad */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="font-mono-tech text-[11px] text-zinc-400">
                    Динамика CPL
                  </div>
                  <div className="mt-1.5 font-display text-lg font-extrabold text-white tabular-nums">
                    {caseItem.economics.cplDelta}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="font-mono-tech text-[11px] text-zinc-400">
                    Цикл сделки
                  </div>
                  <div className="mt-1.5 font-display text-lg font-extrabold text-sky-400 tabular-nums">
                    {caseItem.economics.dealCycle}
                  </div>
                </div>
                <div className="rounded-xl border border-teal-400/30 bg-teal-500/10 p-4">
                  <div className="font-mono-tech text-[11px] text-teal-300">
                    Итоговый ROMI
                  </div>
                  <div className="mt-1.5 font-display text-lg font-extrabold text-teal-300 tabular-nums">
                    {caseItem.economics.romi}
                  </div>
                </div>
              </div>

              {/* Before / After Funnel Table */}
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B0D11]">
                <div className="grid grid-cols-4 border-b border-white/10 px-4 py-3 font-mono-tech text-[11px] text-zinc-400">
                  <span>Показатель</span>
                  <span>Точка А</span>
                  <span>Точка Б</span>
                  <span className="text-right">Сдвиг</span>
                </div>
                {caseItem.economics.funnel.map((row) => (
                  <div
                    key={row.stage}
                    className="grid grid-cols-4 items-center border-b border-white/5 px-4 py-3.5 text-sm last:border-b-0"
                  >
                    <span className="font-medium text-zinc-200">{row.stage}</span>
                    <span className="font-mono-tech text-zinc-400">{row.before}</span>
                    <span className="font-mono-tech font-bold text-white">{row.after}</span>
                    <span className="text-right font-mono-tech font-bold text-teal-400">
                      {row.delta}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Client NDA Quote */}
          <blockquote className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm italic leading-relaxed text-zinc-200">
              «{caseItem.quote.text}»
            </p>
            <footer className="mt-3 font-mono-tech text-xs text-zinc-400">
              {caseItem.quote.author} · {caseItem.quote.role}
            </footer>
          </blockquote>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
              >
                Вернуться к витрине
              </button>
              {caseItem.liveUrl && (
                <a
                  href={caseItem.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20 hover:text-white"
                >
                  <span>Открыть живой сайт</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => onApplyToProject(caseItem)}
              className="btn-pacific-cta inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
            >
              <span>Повторить связку для моего бизнеса</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
