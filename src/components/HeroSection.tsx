import React, { useState } from 'react';
import { HERO_IMAGE_PATH, HERO_KPI_METRICS } from '../data/agencyData';
import { ArrowRightIcon } from './Icons';

interface HeroSectionProps {
  onNavigateToForm: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigateToForm }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      className="architectural-grid-bg border-b border-[#E4E7EC] bg-[#FAFAFB]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Value Proposition & Primary CTA */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#525866]">
                B2B-маркетинг · Продуктовая инженерия · Защищённый периметр
              </p>

              <h1 className="heading-tight mt-4 text-[clamp(2.25rem,4vw,3.65rem)] font-bold leading-[1.06] text-[#0B0D12]">
                Проектируем цифровые системы роста для сложных B2B-рынков
              </h1>

              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#525866]">
                Объединяем стратегию длинных сделок, инженерные дизайн-системы и безопасную
                разработку без зарубежных CDN. Повышаем конверсию в квалифицированные запросы и
                прозрачно доказываем ROMI в вашей CRM.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onNavigateToForm}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md bg-[#1D4ED8] px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
              >
                <span>Запросить аудит архитектуры</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <a
                href="#cases"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E4E7EC] bg-white px-5 py-3 text-sm font-medium text-[#0B0D12] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#0B0D12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <span>Изучить кейсы</span>
              </a>
            </div>
          </div>

          {/* Right column: 16:9 Architectural Studio Visual */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-lg border border-[#E4E7EC] bg-[#14171F]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Архитектурная модульная инсталляция из матового алюминия и сланца в студии КОНТУР"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="aspect-[16/9] h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[280px] w-full flex-col justify-between bg-gradient-to-br from-[#0B0D12] via-[#171C28] to-[#1D4ED8]/30 p-6 text-white">
                  <span className="text-xs font-medium text-white/70">
                    Архитектурная студия · Москва
                  </span>
                  <div className="space-y-1">
                    <div className="text-xl font-semibold tracking-tight">КОНТУР</div>
                    <div className="text-sm text-white/75">
                      Инженерный подход к B2B-маркетингу
                    </div>
                  </div>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12]/35 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column KPI strip directly below hero split */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#E4E7EC] rounded-lg border border-[#E4E7EC] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {HERO_KPI_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className={`p-5 sm:p-6 ${
                idx < 2 ? 'sm:border-b lg:border-b-0 border-[#E4E7EC]' : ''
              } ${idx % 2 === 0 ? 'sm:border-r lg:border-r-0 border-[#E4E7EC]' : ''}`}
            >
              <div className="tabular-nums text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0B0D12]">
                {metric.value}
              </div>
              <div className="mt-1.5 text-sm font-semibold text-[#0B0D12]">{metric.label}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">{metric.context}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
