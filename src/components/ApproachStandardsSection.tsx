import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
  APPROACH_STEPS,
  COMPLIANCE_STANDARDS,
  FAQ_ENTRIES,
} from '../data/orientirData';

export function ApproachStandardsSection() {
  const [standard, setStandard] = useState<'A' | 'B'>('A');
  const [openFaq, setOpenFaq] = useState<string>(FAQ_ENTRIES[0].id);

  const activeStd = COMPLIANCE_STANDARDS[standard];

  return (
    <section
      id="standards"
      className="pulse-stone-surface border-t border-black/10 py-20 text-[#111214] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Approach Strip */}
        <div className="grid grid-cols-1 gap-8 border-b border-black/12 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
              04 · Инженерный подход и 152-ФЗ
            </p>
            <h2 className="heading-editorial mt-3 text-3xl font-extrabold text-[#111214] sm:text-4xl">
              Реклама — это последний шаг после упаковки и учёта звонков
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {APPROACH_STEPS.map((st) => (
              <div
                key={st.code}
                className="rounded-xl border border-black/10 bg-white/75 p-5"
              >
                <div className="flex items-center justify-between font-mono-tech text-xs text-[#0F766E]">
                  <span>Этап {st.code}</span>
                  <span className="text-[#555861]">{st.duration}</span>
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold text-[#111214]">
                  {st.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4B4E57]">{st.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive 152-FZ Standards A vs B Switcher */}
        <div className="mt-14">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="heading-editorial text-2xl font-extrabold text-[#111214] sm:text-3xl">
                Два юридических стандарта 152-ФЗ под вашу задачу
              </h3>
              <p className="mt-2 text-sm text-[#4B4E57]">
                Сравните архитектуру без сбора ПДн и контур с защищённой обработкой заявок в РФ.
              </p>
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
              <h4 className="mt-2 font-display text-2xl font-extrabold text-[#111214]">
                {activeStd.title}
              </h4>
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

            <div className="pulse-dark-surface flex flex-col justify-between rounded-xl border border-black/10 p-6 text-white lg:col-span-6">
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

        {/* Editorial FAQ Accordion */}
        <div id="faq" className="mt-16 grid grid-cols-1 gap-8 border-t border-black/12 pt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-tech text-xs font-semibold text-[#0F766E]">
              Вопросы руководителей
            </p>
            <h3 className="heading-editorial mt-2 text-2xl font-extrabold text-[#111214] sm:text-3xl">
              Частые вопросы перед запуском
            </h3>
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
  );
}
