import React, { useMemo, useState } from 'react';
import { METHODOLOGY_STAGES } from '../data/agencyData';
import {
  buildBriefFromEstimate,
  calculateProjectEstimate,
  formatRub,
  SCOPE_MODULES,
  UrgencyMode,
} from '../utils/estimator';
import { ArrowRightIcon, CheckIcon } from './Icons';

interface MethodologyEstimatorProps {
  onTransferBrief: (briefText: string) => void;
}

export const MethodologyEstimator: React.FC<MethodologyEstimatorProps> = ({
  onTransferBrief,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['strategy', 'design-system']);
  const [urgency, setUrgency] = useState<UrgencyMode>('standard');

  const estimate = useMemo(
    () => calculateProjectEstimate(selectedIds, urgency),
    [selectedIds, urgency]
  );

  const toggleModule = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyToForm = () => {
    const brief = buildBriefFromEstimate(selectedIds, urgency);
    if (brief) {
      onTransferBrief(brief);
    }
  };

  return (
    <section id="methodology" className="scroll-mt-16 border-b border-[#E4E7EC] bg-[#FAFAFB] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: 4-Stage Methodology */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#1D4ED8]">Прозрачный процесс</p>
            <h2 className="heading-tight mt-2 text-3xl font-bold text-[#0B0D12]">
              Четыре этапа от аудита до передачи кода
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525866]">
              Каждый спринт фиксируется артефактом: прототипом, спецификацией API или отчётом
              нагрузочного тестирования. Никаких скрытых часов и размытых этапов.
            </p>

            <div className="mt-8 divide-y divide-[#E4E7EC] rounded-lg border border-[#E4E7EC] bg-white">
              {METHODOLOGY_STAGES.map((stage) => (
                <div key={stage.step} className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="tabular-nums text-xs font-semibold text-[#1D4ED8]">
                      Этап {stage.step}
                    </span>
                    <span className="tabular-nums text-xs text-[#525866]">{stage.duration}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#0B0D12]">{stage.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525866]">
                    {stage.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive B2B Scope Configurator */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#E4E7EC] bg-white p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E4E7EC] pb-6 sm:flex-row sm:items-center">
                <div>
                  <h3 className="heading-tight text-xl font-bold text-[#0B0D12]">
                    Конфигуратор контура работ
                  </h3>
                  <p className="mt-1 text-sm text-[#525866]">
                    Отметьте нужные модули для предварительной оценки бюджета и сроков.
                  </p>
                </div>

                {/* Urgency Segmented Control */}
                <div
                  role="group"
                  aria-label="Режим запуска проекта"
                  className="inline-flex rounded-md border border-[#E4E7EC] bg-[#FAFAFB] p-1 shrink-0"
                >
                  <button
                    type="button"
                    aria-pressed={urgency === 'standard'}
                    onClick={() => setUrgency('standard')}
                    className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      urgency === 'standard'
                        ? 'bg-[#0B0D12] text-white'
                        : 'text-[#525866] hover:text-[#0B0D12]'
                    }`}
                  >
                    Стандарт
                  </button>
                  <button
                    type="button"
                    aria-pressed={urgency === 'accelerated'}
                    onClick={() => setUrgency('accelerated')}
                    className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      urgency === 'accelerated'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-[#525866] hover:text-[#0B0D12]'
                    }`}
                  >
                    Ускоренный
                  </button>
                </div>
              </div>

              {/* Modules List */}
              <div className="mt-6 space-y-3">
                {SCOPE_MODULES.map((mod) => {
                  const selected = selectedIds.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleModule(mod.id)}
                      className={`flex w-full items-start justify-between gap-4 rounded-md border p-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                        selected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                          : 'border-[#E4E7EC] bg-white hover:border-[#B6C0D2]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            selected
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                        >
                          {selected && <CheckIcon className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <div className="text-sm font-semibold text-[#0B0D12]">
                            <span className="tabular-nums text-[#525866] mr-1.5">{mod.code}.</span>
                            {mod.title}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#525866]">
                            {mod.description}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="tabular-nums text-sm font-semibold text-[#0B0D12]">
                          {formatRub(mod.costRub)}
                        </div>
                        <div className="tabular-nums text-xs text-[#525866]">{mod.weeks} нед.</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Live Calculation Output */}
              <div
                data-testid="estimator-summary"
                className="mt-6 rounded-md border border-[#E4E7EC] bg-[#FAFAFB] p-5"
              >
                {estimate.selectedModules.length > 0 ? (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="text-xs text-[#525866]">
                        Ориентировочный бюджет ({estimate.selectedModules.length} мод. ·{' '}
                        <span className="tabular-nums">{estimate.weeks} нед.</span>)
                      </div>
                      <div className="tabular-nums mt-1 text-2xl font-bold text-[#0B0D12]">
                        {formatRub(estimate.minRub)} — {formatRub(estimate.maxRub)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyToForm}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
                    >
                      <span>Перенести расчёт в заявку</span>
                      <ArrowRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-[#525866]">
                    Выберите хотя бы один модуль выше, чтобы рассчитать ориентир бюджета и сроков.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
