import React, { useEffect } from 'react';
import { CaseStudy } from '../data/agencyData';
import { CheckIcon, CloseIcon } from './Icons';

interface CaseModalProps {
  caseItem: CaseStudy | null;
  onClose: () => void;
  onRequestSimilar: (caseTitle: string) => void;
}

export const CaseModal: React.FC<CaseModalProps> = ({
  caseItem,
  onClose,
  onRequestSimilar,
}) => {
  useEffect(() => {
    if (!caseItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [caseItem, onClose]);

  if (!caseItem) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/75 p-4 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#E4E7EC] bg-white text-[#0B0D12] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#525866]">
            <span>{caseItem.client}</span>
            <span aria-hidden="true">·</span>
            <span>{caseItem.industry}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{caseItem.duration}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть детали кейса"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E7EC] text-[#0B0D12] hover:bg-[#F3F4F6] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <h3 id="case-modal-title" className="heading-tight text-2xl font-bold text-[#0B0D12]">
            {caseItem.title}
          </h3>

          {/* Quantified metrics row */}
          <div className="mt-6 grid grid-cols-1 divide-y divide-[#E4E7EC] rounded-lg border border-[#E4E7EC] bg-[#FAFAFB] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {caseItem.metrics.map((metric) => (
              <div key={metric.label} className="p-4">
                <div className="tabular-nums text-2xl font-bold text-[#1D4ED8]">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs text-[#525866]">{metric.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-[#0B0D12]">Исходная задача и барьеры</h4>
              <p className="mt-2 text-sm leading-relaxed text-[#525866]">{caseItem.challenge}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#0B0D12]">Реализованная архитектура</h4>
              <ul className="mt-3 space-y-2.5">
                {caseItem.architecture.map((step) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm text-[#0B0D12]">
                    <CheckIcon className="mt-0.5 w-4 h-4 shrink-0 text-[#1D4ED8]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[#E4E7EC] bg-[#FAFAFB] p-5">
              <p className="text-sm leading-relaxed text-[#0B0D12]">«{caseItem.quote.text}»</p>
              <div className="mt-3 text-xs text-[#525866]">
                <span className="font-semibold text-[#0B0D12]">{caseItem.quote.author}</span>
                <span aria-hidden="true"> · </span>
                <span>{caseItem.quote.role}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#E4E7EC] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-md border border-[#E4E7EC] bg-white px-4 py-2 text-sm font-medium text-[#0B0D12] hover:bg-[#F3F4F6] cursor-pointer"
            >
              Закрыть
            </button>
            <button
              type="button"
              onClick={() => onRequestSimilar(caseItem.title)}
              className="min-h-[42px] rounded-md bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Обсудить похожую задачу
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
