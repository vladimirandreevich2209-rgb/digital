import React, { useState } from 'react';
import { CASE_STUDIES, CaseStudy, IndustryCategory } from '../data/agencyData';
import { ArrowUpRightIcon } from './Icons';

interface CasesSectionProps {
  onSelectCase: (caseItem: CaseStudy) => void;
}

const INDUSTRIES: IndustryCategory[] = [
  'Все отрасли',
  'Промышленность',
  'Финтех и SaaS',
  'Логистика',
];

export const CasesSection: React.FC<CasesSectionProps> = ({ onSelectCase }) => {
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryCategory>('Все отрасли');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleCases =
    selectedIndustry === 'Все отрасли'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((item) => item.industry === selectedIndustry);

  return (
    <section
      id="cases"
      className="scroll-mt-16 architectural-grid-dark border-b border-[#1E2330] bg-[#0B0D12] py-16 lg:py-24 text-white"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#222735] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[#60A5FA]">Подтверждённая эффективность</p>
            <h2 className="heading-tight mt-2 text-3xl sm:text-4xl font-bold text-white">
              Избранные кейсы с измеримым ROMI
            </h2>
          </div>

          {/* Interactive Industry Filter Tabs */}
          <div
            role="group"
            aria-label="Фильтр кейсов по отраслям"
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#222735] bg-[#13161F] p-1"
          >
            {INDUSTRIES.map((industry) => {
              const active = selectedIndustry === industry;
              return (
                <button
                  key={industry}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedIndustry(industry)}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#A0A8B8] hover:text-white hover:bg-[#1C2130]'
                  }`}
                >
                  {industry}
                </button>
              );
            })}
          </div>
        </div>

        {/* Case Cards Grid */}
        <div
          data-testid="cases-grid"
          className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {visibleCases.map((item) => {
            const hasFailedImg = failedImages[item.id];
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#222735] bg-[#11141C]"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#222735] bg-[#181C28]">
                    {!hasFailedImg ? (
                      <img
                        src={item.imagePath}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#161B26] to-[#1D4ED8]/25 p-5">
                        <span className="text-xs text-[#A0A8B8]">{item.industry}</span>
                        <span className="text-lg font-semibold text-white">{item.client}</span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12]/65 via-transparent to-transparent"
                    />
                  </div>

                  <div className="p-6">
                    {/* Unboxed metadata with typographic separators */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#9AA3B5]">
                      <span>{item.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.duration}</span>
                    </div>

                    <h3 className="heading-tight mt-3 text-lg font-bold leading-snug text-white">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#A0A8B8]">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#222735] p-6">
                  <div className="tabular-nums text-sm font-semibold text-[#60A5FA]">
                    {item.headlineMetric}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCase(item)}
                    className="mt-4 inline-flex min-h-[40px] w-full items-center justify-between rounded-md border border-[#2A3042] bg-[#171B26] px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:border-[#60A5FA] hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] cursor-pointer"
                  >
                    <span>Подробнее о проекте</span>
                    <ArrowUpRightIcon className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
