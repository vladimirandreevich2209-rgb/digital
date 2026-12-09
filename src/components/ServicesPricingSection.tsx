import { ArrowRight, ArrowUpRight, Check, ChevronDown, FileDown } from 'lucide-react';
import { useState } from 'react';
import {
  PDF_PRESENTATION_FILENAME,
  PDF_PRESENTATION_URL,
} from '../data/orientirData';
import {
  FLAGSHIP_PACKAGES,
  FlagshipPackage,
  POINT_SERVICES,
  PointServiceRow,
  SERVICES_SECTION_META,
} from '../data/servicesData';
import { SiteDirectionView } from '../utils/directionRouting';
import { KineticLabel } from './KineticLabel';
import { PulseEkgDivider } from './PulseEkgDivider';

interface ServicesPricingSectionProps {
  onSelectServicePackage: (label: string, summary?: string) => void;
  onSelectDirection?: (view: SiteDirectionView) => void;
}

export function ServicesPricingSection({
  onSelectServicePackage,
  onSelectDirection,
}: ServicesPricingSectionProps) {
  const [expandedTaskId, setExpandedTaskId] = useState<string>(POINT_SERVICES[0].id);

  const handleChoosePackage = (pkg: FlagshipPackage) => {
    onSelectServicePackage(
      pkg.title,
      `Выбран формат: «${pkg.title}» (${pkg.priceMain}, срок ${pkg.timeline}).`
    );
  };

  const handleChoosePointService = (row: PointServiceRow) => {
    const priceFull = row.priceNote ? `${row.price} (${row.priceNote})` : row.price;
    onSelectServicePackage(
      row.service,
      `Точечная задача: «${row.service}» (${priceFull}, срок ${row.timeline}).`
    );
  };

  return (
    <div className="pulse-stone-surface">
      <section
        id="services"
        aria-labelledby="services-section-heading"
        className="pulse-dark-surface relative scroll-mt-20 overflow-hidden rounded-t-[28px] border-t border-white/15 py-24 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:rounded-t-[40px] sm:py-32"
      >
      <div
        data-overview-anchor="services"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[860px] select-none"
      />
      <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Header: Kicker + Balanced H2 + Concrete Subtitle */}
        <div className="grid grid-cols-1 gap-8 border-b border-white/12 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono-tech text-xs tracking-[0.14em] text-[#38BDF8]">
              {SERVICES_SECTION_META.kicker}
            </p>
            <h2
              id="services-section-heading"
              className="heading-editorial mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              {SERVICES_SECTION_META.title}
            </h2>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <p className="text-sm leading-relaxed text-zinc-300">
              {SERVICES_SECTION_META.subtitle}
            </p>
            {onSelectDirection && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 font-mono-tech text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => onSelectDirection('sites')}
                  className="inline-flex items-center gap-1 whitespace-nowrap underline decoration-white/25 underline-offset-4 transition-colors hover:text-white cursor-pointer"
                >
                  <span>Стандарты 152-ФЗ (А/Б)</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDirection('marketing')}
                  className="inline-flex items-center gap-1 whitespace-nowrap underline decoration-white/25 underline-offset-4 transition-colors hover:text-white cursor-pointer"
                >
                  <span>Матрица трафика ДВ</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
                <a
                  href={PDF_PRESENTATION_URL}
                  download={PDF_PRESENTATION_FILENAME}
                  data-testid="services-download-pdf"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#7DD3FC] underline decoration-[#7DD3FC]/35 underline-offset-4 transition-colors hover:text-white"
                >
                  <FileDown size={13} aria-hidden="true" />
                  <span>PDF-презентация</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <PulseEkgDivider tone="dark" label="ПУЛЬС ИНФРАСТРУКТУРЫ" className="mt-6" />

        {/* Block A: 3 Sculpted Pacific Obsidian Flagship Cards */}
        <div
          data-testid="flagship-packages-grid"
          className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch"
        >
          {FLAGSHIP_PACKAGES.map((pkg) => {
            const isFeatured = Boolean(pkg.featured);
            return (
              <article
                key={pkg.id}
                data-package-card={pkg.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl p-7 sm:p-8 transition-all duration-300 ${
                  isFeatured
                    ? 'obsidian-card-featured'
                    : 'obsidian-card hover:-translate-y-0.5 hover:border-white/25'
                }`}
              >
                {isFeatured && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#14B8A6]"
                  />
                )}
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-tech text-xs tracking-[0.12em] text-zinc-400 tabular-nums">
                      0{pkg.code.replace(/\D/g, '') || pkg.code}
                    </span>
                    {pkg.badge && (
                      <span className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] text-[#7DD3FC] whitespace-nowrap">
                        · {pkg.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white">
                    {pkg.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">{pkg.caption}</p>

                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    {pkg.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-zinc-200"
                      >
                        <Check
                          size={15}
                          className={`mt-0.5 shrink-0 ${
                            isFeatured ? 'text-[#38BDF8]' : 'text-teal-400/80'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 border-t border-white/10 pt-6">
                  <div className="font-mono-tech text-xs text-zinc-400">
                    Срок: <span className="text-zinc-200">{pkg.timeline}</span>
                  </div>
                  <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white tabular-nums">
                    {pkg.priceMain}
                  </div>
                  <p className="mt-1 min-h-[2.25rem] text-xs leading-relaxed text-zinc-400">
                    {pkg.priceNote}
                  </p>

                  <button
                    type="button"
                    data-testid={`cta-package-${pkg.id}`}
                    onClick={() => handleChoosePackage(pkg)}
                    className={`group mt-5 flex min-h-[48px] w-full items-center justify-between rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isFeatured
                        ? 'btn-pacific-cta btn-pulse-aura'
                        : 'border border-white/20 bg-white text-[#111214] hover:border-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#07090E]'
                    }`}
                  >
                    <KineticLabel>{pkg.ctaLabel}</KineticLabel>
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Block B: Point Services — Responsive 4-Column Table on Desktop, Accordion Cards on Mobile */}
        <div id="point-services" className="mt-20 border-t border-white/12 pt-14 sm:mt-24">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {SERVICES_SECTION_META.pointTasksTitle}
            </h3>
            <p className="font-mono-tech text-xs text-zinc-400">
              Фиксированный этап и понятный результат без скрытых доплат
            </p>
          </div>

          {/* Desktop 4-Column Sculpted Obsidian Ledger */}
          <div className="obsidian-card mt-8 hidden overflow-hidden rounded-2xl md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/12 bg-white/[0.025] font-mono-tech text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                  <th scope="col" className="w-[26%] py-4 pl-6 pr-4 font-semibold">
                    Услуга
                  </th>
                  <th scope="col" className="w-[42%] py-4 px-4 font-semibold">
                    Что получает бизнес
                  </th>
                  <th scope="col" className="w-[14%] py-4 px-4 font-semibold whitespace-nowrap">
                    Срок
                  </th>
                  <th scope="col" className="w-[18%] py-4 pl-4 pr-6 text-right font-semibold whitespace-nowrap">
                    Стоимость
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {POINT_SERVICES.map((row) => (
                  <tr
                    key={row.id}
                    className="group transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="py-5 pl-6 pr-4 align-top">
                      <button
                        type="button"
                        onClick={() => handleChoosePointService(row)}
                        className="text-left font-display text-base font-bold text-white transition-colors group-hover:text-[#38BDF8] cursor-pointer"
                      >
                        {row.service}
                      </button>
                    </td>
                    <td className="py-5 px-4 align-top text-sm leading-relaxed text-zinc-300">
                      {row.benefit}
                    </td>
                    <td className="py-5 px-4 align-top font-mono-tech text-xs text-zinc-300 whitespace-nowrap tabular-nums">
                      {row.timeline}
                    </td>
                    <td className="py-5 pl-4 pr-6 text-right align-top">
                      <div className="font-display text-base font-extrabold text-white whitespace-nowrap tabular-nums">
                        {row.price}
                      </div>
                      {row.priceNote && (
                        <div className="mt-0.5 font-mono-tech text-[11px] text-zinc-400">
                          {row.priceNote}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Accordion Cards (Zero Horizontal Scroll) */}
          <div className="mt-6 divide-y divide-white/12 border-y border-white/12 md:hidden">
            {POINT_SERVICES.map((row) => {
              const isOpen = expandedTaskId === row.id;
              return (
                <div key={row.id} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedTaskId(isOpen ? '' : row.id)}
                    className="flex min-h-[48px] w-full items-start justify-between gap-3 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-base font-bold leading-snug text-white">
                        {row.service}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-xs text-zinc-400 tabular-nums">
                        <span className="font-semibold text-[#38BDF8]">{row.price}</span>
                        <span aria-hidden="true">·</span>
                        <span>{row.timeline}</span>
                      </div>
                    </div>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`mt-1 shrink-0 text-zinc-400 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
                      <p className="text-xs leading-relaxed text-zinc-300">{row.benefit}</p>
                      {row.priceNote && (
                        <p className="font-mono-tech text-[11px] text-zinc-400">
                          Дополнительно: {row.priceNote}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => handleChoosePointService(row)}
                        className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-[#111214]"
                      >
                        <span>Выбрать эту задачу</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
