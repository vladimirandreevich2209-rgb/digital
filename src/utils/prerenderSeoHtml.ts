import { PULSE_CONTACTS } from '../data/contacts';
import {
  DIAGNOSTIC_BENEFITS,
  DIAGNOSTIC_SECTION_META,
  FLAGSHIP_PACKAGES,
  POINT_SERVICES,
  SERVICES_SECTION_META,
} from '../data/servicesData';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates full static SEO/GEO-indexable HTML markup for dist/index.html before JS executes.
 * Pure Node-compatible module (no binary/CSS/image imports).
 */
export function buildPrerenderedAppHtml(): string {
  const packagesHtml = FLAGSHIP_PACKAGES.map(
    (pkg) => `
      <article class="border border-white/15 bg-[#10131A] p-7">
        <div class="font-mono-tech text-xs text-zinc-400">[ ${escapeHtml(pkg.code)} ]${
          pkg.badge ? ` · ${escapeHtml(pkg.badge)}` : ''
        }</div>
        <h3 class="mt-3 font-display text-2xl font-extrabold text-white">${escapeHtml(pkg.title)}</h3>
        <p class="mt-2 text-sm text-zinc-300">${escapeHtml(pkg.caption)}</p>
        <ul class="mt-4 space-y-2 text-xs text-zinc-200">
          ${pkg.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
        <div class="mt-5 font-mono-tech text-xs text-zinc-400">Срок: ${escapeHtml(pkg.timeline)}</div>
        <div class="mt-1 font-display text-2xl font-extrabold text-white">${escapeHtml(pkg.priceMain)}</div>
        <p class="mt-1 text-xs text-zinc-400">${escapeHtml(pkg.priceNote)}</p>
        <a href="#lead-form" class="mt-4 inline-block font-semibold text-white underline">${escapeHtml(pkg.ctaLabel)}</a>
      </article>`
  ).join('\n');

  const pointServicesHtml = POINT_SERVICES.map(
    (row) => `
      <tr class="border-t border-white/10">
        <td class="py-4 pr-4 font-bold text-white">${escapeHtml(row.service)}</td>
        <td class="py-4 px-4 text-sm text-zinc-300">${escapeHtml(row.benefit)}</td>
        <td class="py-4 px-4 text-xs text-zinc-300">${escapeHtml(row.timeline)}</td>
        <td class="py-4 pl-4 text-right font-bold text-white">${escapeHtml(row.price)}${
          row.priceNote ? ` (${escapeHtml(row.priceNote)})` : ''
        }</td>
      </tr>`
  ).join('\n');

  const benefitsHtml = DIAGNOSTIC_BENEFITS.map(
    (b) =>
      `<li class="py-3 text-sm text-[#111214]"><strong>${escapeHtml(b.title)}</strong> ${escapeHtml(
        b.description
      )}</li>`
  ).join('\n');

  return `
    <div class="min-h-screen overflow-x-clip bg-[#07090D] text-[#F4F5F7]">
      <header class="fixed top-0 inset-x-0 z-40 border-b border-white/10 bg-[#07090D]/94">
        <div class="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-8">
          <a href="#top" class="inline-flex shrink-0 items-center whitespace-nowrap font-display text-lg font-extrabold tracking-[-0.04em] text-white sm:text-xl">${escapeHtml(
            PULSE_CONTACTS.brand
          )}</a>
          <nav class="hidden items-center gap-8 md:flex" aria-label="Основная навигация">
            <a href="#sites" class="py-1 text-[13.5px] font-medium text-zinc-400">Сайты</a>
            <a href="#marketing" class="py-1 text-[13.5px] font-medium text-zinc-400">Маркетинг</a>
            <a href="#services" class="py-1 text-[13.5px] font-medium text-zinc-400">Услуги и цены</a>
            <a href="#cases" class="py-1 text-[13.5px] font-medium text-zinc-400">Кейсы</a>
            <a href="#lead-form" class="py-1 text-[13.5px] font-medium text-zinc-400">Диагностика</a>
          </nav>
          <div class="flex shrink-0 items-center gap-2.5">
            <a href="#lead-form" class="hidden h-9 items-center rounded-lg bg-white px-4 text-[13px] font-semibold text-[#0E0E10] whitespace-nowrap shrink-0 sm:inline-flex">Обсудить проект</a>
            <span class="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </span>
          </div>
        </div>
      </header>
      <main>
        <section id="top" class="pulse-hero-surface relative flex h-[100svh] min-h-[620px] max-h-[960px] w-full flex-col justify-between overflow-hidden pt-16 select-none">
          <svg class="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.22]" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <circle cx="720" cy="450" r="245" fill="none" stroke="rgba(230,216,191,0.35)" stroke-width="1" stroke-dasharray="3 8"/>
            <circle cx="720" cy="450" r="336" fill="none" stroke="rgba(56,189,248,0.32)" stroke-width="1"/>
            <line x1="720" y1="70" x2="720" y2="830" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="2 8"/>
            <line x1="160" y1="450" x2="1280" y2="450" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="2 10"/>
          </svg>
          <div class="relative z-10 m-auto flex max-w-[1380px] flex-col items-center px-4 text-center">
            <h1 class="sr-only">ПУЛЬС (${escapeHtml(
              PULSE_CONTACTS.legalEntity
            )}) — Сайты по 152-ФЗ, системный маркетинг и GEO/AEO (${escapeHtml(
    PULSE_CONTACTS.region
  )})</h1>
            <div class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-baseline md:gap-x-14 lg:gap-x-24">
              <a href="#sites" class="font-display text-[3rem] font-extrabold leading-[0.94] tracking-[-0.045em] text-white/85 md:text-right md:text-[4.75rem] lg:text-[6.5rem] whitespace-nowrap">САЙТЫ</a>
              <a href="#marketing" class="font-display text-[3rem] font-extrabold leading-[0.94] tracking-[-0.045em] text-white/85 md:text-left md:text-[4.75rem] lg:text-[6.5rem] whitespace-nowrap">МАРКЕТИНГ</a>
            </div>
          </div>
          <div class="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-2.5 px-5 pb-40 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-20">
            <div class="min-h-[42px] text-sm leading-snug text-zinc-200 sm:text-[15px]">
              <div class="font-medium text-white">Быстрые сайты и сервисы по 152-ФЗ</div>
              <div class="text-zinc-400">с загрузкой за 0.28 сек · работаем по РФ</div>
            </div>
            <div class="text-left text-sm leading-snug text-zinc-300 sm:text-right sm:text-[15px]">
              <div>${escapeHtml(PULSE_CONTACTS.region)},</div>
              <div class="text-zinc-400">будь в Пульсе — работай в плюсе</div>
            </div>
          </div>
        </section>

        <section id="cases" class="pulse-stone-surface border-t border-black/10 py-20 text-[#111214]">
          <div class="mx-auto max-w-[1320px] px-4 sm:px-8">
            <h2 class="heading-editorial text-3xl font-extrabold tracking-tight text-[#111214] sm:text-5xl">
              Дизайн без выручки ничего не стоит. Мы связываем скорость кода, трафик и отдел продаж.
            </h2>
            <p class="mt-4 text-sm text-[#555861]">Средний ROMI клиентов: 4.8× · Запуск статики от 72 ч · Время открытия экрана 0.28 с · Дозвон до отдела продаж 94%</p>
          </div>
        </section>

        <section id="services" class="pulse-dark-surface border-t border-white/10 py-24 text-white">
          <div class="mx-auto max-w-[1320px] px-4 sm:px-8">
            <p class="font-mono-tech text-xs tracking-[0.14em] text-[#38BDF8]">${escapeHtml(
              SERVICES_SECTION_META.kicker
            )}</p>
            <h2 class="heading-editorial mt-4 text-3xl font-extrabold text-white sm:text-5xl">${escapeHtml(
              SERVICES_SECTION_META.title
            )}</h2>
            <p class="mt-4 max-w-2xl text-sm text-zinc-300">${escapeHtml(
              SERVICES_SECTION_META.subtitle
            )}</p>
            <div class="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              ${packagesHtml}
            </div>
            <div class="mt-16">
              <h3 class="font-display text-2xl font-extrabold text-white">${escapeHtml(
                SERVICES_SECTION_META.pointTasksTitle
              )}</h3>
              <table class="mt-6 w-full border-collapse text-left">
                <thead>
                  <tr class="border-b border-white/14 text-xs text-zinc-400">
                    <th>Услуга</th>
                    <th>Что получает бизнес</th>
                    <th>Срок</th>
                    <th>Стоимость</th>
                  </tr>
                </thead>
                <tbody>${pointServicesHtml}</tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="lead-form" class="pulse-stone-surface border-t border-black/12 pt-20 pb-12 text-[#111214]">
          <div class="mx-auto max-w-[1320px] px-4 sm:px-8">
            <p class="font-mono-tech text-xs text-[#2563EB]">${escapeHtml(
              DIAGNOSTIC_SECTION_META.kicker
            )} / ${escapeHtml(PULSE_CONTACTS.region)}</p>
            <h2 class="heading-editorial mt-4 text-3xl font-extrabold text-[#111214] sm:text-5xl">${escapeHtml(
              DIAGNOSTIC_SECTION_META.title
            )}</h2>
            <p class="mt-4 text-sm text-[#42454E]">${escapeHtml(
              DIAGNOSTIC_SECTION_META.subtitle
            )}</p>
            <ul class="mt-6 divide-y divide-black/12">${benefitsHtml}</ul>
            <p class="mt-6 text-xs text-[#555861]">Каналы связи: Telegram (${escapeHtml(
              PULSE_CONTACTS.telegramHref
            )}), MAX (${escapeHtml(PULSE_CONTACTS.maxHref)}), Позвонить (${escapeHtml(
    PULSE_CONTACTS.phoneDisplay
  )}). ${escapeHtml(DIAGNOSTIC_SECTION_META.responseCaption)}</p>
          </div>
        </section>
      </main>

      <div class="pulse-stone-surface">
        <footer class="pulse-footer-surface rounded-t-[20px] border-t border-white/[0.08] py-14 text-zinc-400 md:rounded-t-[32px]">
          <div class="mx-auto max-w-[1320px] px-4 sm:px-8">
            <h2 class="heading-editorial text-3xl font-extrabold text-white sm:text-4xl">Готовы усилить сайт и поток заявок?</h2>
            <p class="mt-4">${escapeHtml(PULSE_CONTACTS.region)} · ${escapeHtml(PULSE_CONTACTS.phoneDisplay)} · ${escapeHtml(
    PULSE_CONTACTS.email
  )}</p>
            <nav class="mt-4 flex flex-wrap gap-6 text-xs">
              <a href="/privacy">Политика обработки ПДн</a>
              <a href="/consent">Согласие на обработку ПДн</a>
              <a href="/marketing-consent">Согласие на рассылку</a>
            </nav>
            <p class="mt-4 text-xs text-white/45">${escapeHtml(
              PULSE_CONTACTS.offerDisclaimer
            )}</p>
          </div>
        </footer>
      </div>
    </div>`.trim();
}
