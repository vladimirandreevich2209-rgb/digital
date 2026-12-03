import { ArrowDownRight, ArrowUpRight, Download } from 'lucide-react';
import { useState } from 'react';
import {
  ORIENTIR_CONTACTS,
  PDF_PRESENTATION_FILENAME,
  PDF_PRESENTATION_URL,
} from '../data/orientirData';
import { downloadVerifiedPdf } from '../utils/pdfDownload';
import { HeroCanvas3D } from './HeroCanvas3D';

export function HeroSection() {
  const [pdfState, setPdfState] = useState<'idle' | 'loading' | 'error'>('idle');

  const handleDownloadPdf = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.protocol === 'file:') return;
    e.preventDefault();
    if (pdfState === 'loading') return;
    setPdfState('loading');
    const result = await downloadVerifiedPdf(PDF_PRESENTATION_URL, PDF_PRESENTATION_FILENAME);
    if (result === 'error') {
      setPdfState('error');
      window.setTimeout(() => setPdfState('idle'), 3000);
    } else {
      setPdfState('idle');
    }
  };

  return (
    <section
      id="top"
      className="grid-obsidian relative overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16"
    >
      {/* Subtle static ambient lighting */}
      <div
        className="pointer-events-none absolute -top-40 right-[-8%] h-[520px] w-[520px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.34) 0%, rgba(14, 165, 233, 0.14) 48%, transparent 74%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-36 left-[-6%] h-[420px] w-[420px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(20, 184, 166, 0.28) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Monumental Editorial Proposition */}
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-xs font-medium text-sky-400">
              Приморский край · Находка и Владивосток · Digital-инженерия
            </p>

            <h1 className="heading-editorial mt-5 text-[2.35rem] font-extrabold text-white sm:text-[3.5rem] lg:text-[4.25rem]">
              Создаём быстрые сайты{' '}
              <span className="pacific-text-accent">и приводим клиентов</span> в отдел продаж
            </h1>

            <p className="mt-6 max-w-2xl text-[15.5px] leading-relaxed text-zinc-300 sm:text-[17px]">
              Статическая архитектура по 152-ФЗ (от 72 часов), целевой спрос из Яндекс Директа,
              2ГИС и FarPost и сквозной коллтрекинг +7 (423) с контролем каждого звонка.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#lead-form"
                className="btn-pacific-cta inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap"
              >
                <span>Рассчитать проект</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>

              <a
                id="downloadPresentationBtn"
                href={PDF_PRESENTATION_URL}
                download={PDF_PRESENTATION_FILENAME}
                onClick={handleDownloadPdf}
                aria-busy={pdfState === 'loading'}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-100 whitespace-nowrap transition-colors hover:border-sky-400/50 hover:bg-white/[0.08]"
              >
                <Download size={16} aria-hidden="true" />
                <span>
                  {pdfState === 'loading'
                    ? 'Загрузка PDF...'
                    : pdfState === 'error'
                      ? 'Не удалось скачать PDF'
                      : 'Скачать презентацию PDF'}
                </span>
              </a>

              <a
                href={ORIENTIR_CONTACTS.phoneHref}
                className="font-mono-tech inline-flex min-h-[44px] items-center px-2 text-[13px] font-semibold text-zinc-300 whitespace-nowrap transition-colors hover:text-teal-300"
              >
                {ORIENTIR_CONTACTS.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Right Column: Interactive 60-FPS 3D Refractive Beacon Stage */}
          <div className="lg:col-span-5">
            <div className="relative h-[300px] sm:h-[380px] lg:h-[450px]">
              <HeroCanvas3D />
            </div>
            <div className="mt-2 flex items-center justify-between px-1 font-mono-tech text-[11px] text-zinc-400">
              <span>Zero-CDN 3D Beacon</span>
              <span className="text-teal-400">152-ФЗ · Сервер РФ</span>
            </div>
          </div>
        </div>

        {/* Minimal Editorial Transition Strip */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono-tech text-xs text-zinc-400 sm:mt-20">
          <span>Статика без CMS · Директ, 2ГИС, FarPost · Коллтрекинг +7 (423) · ООО и ЭДО</span>
          <a
            href="#cases"
            className="inline-flex items-center gap-1.5 text-zinc-200 transition-colors hover:text-sky-300"
          >
            <span>Кейсы и экономика</span>
            <ArrowDownRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
