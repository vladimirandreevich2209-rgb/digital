import React from 'react';
import { CAPABILITIES } from '../data/agencyData';
import { CheckIcon } from './Icons';

export const CapabilitiesSection: React.FC = () => {
  return (
    <section id="capabilities" className="scroll-mt-16 border-b border-[#E4E7EC] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4E7EC] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8]">Механика и компетенции</p>
            <h2 className="heading-tight mt-2 max-w-2xl text-3xl sm:text-4xl font-bold text-[#0B0D12]">
              Четыре контура проектирования промышленного и технологического B2B
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#525866]">
            Не продаём шаблонные лендинги и разрозненные часы дизайна. Выстраиваем цельный продукт,
            готовый к проверке службой безопасности и коммерческим директоратом.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E4E7EC] bg-[#E4E7EC] lg:grid-cols-3">
          {CAPABILITIES.map((cap) => (
            <article
              key={cap.number}
              className={`flex flex-col justify-between bg-white p-6 sm:p-8 ${
                cap.spanTwo ? 'lg:col-span-2' : 'lg:col-span-1'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="tabular-nums text-sm font-semibold text-[#1D4ED8]">
                    {cap.number}
                  </span>
                  <span className="text-xs text-[#525866]">{cap.subtitle}</span>
                </div>

                <h3 className="heading-tight mt-4 text-xl sm:text-2xl font-bold text-[#0B0D12]">
                  {cap.title}
                </h3>

                <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#525866]">
                  {cap.description}
                </p>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-[#F3F4F6] pt-5">
                {cap.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm text-[#0B0D12]"
                  >
                    <CheckIcon className="mt-0.5 w-4 h-4 shrink-0 text-[#1D4ED8]" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
