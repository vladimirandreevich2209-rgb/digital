import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';
import { SiteDirectionView } from '../utils/directionRouting';
import { getVladivostokWorkStatus, getZoneTimeInfo } from '../utils/footerTime';
import type { LegalDocTab } from './ConfiguratorLeadSection';
import { DirectionBackdropArt } from './DirectionBackdropArt';
import { KineticLabel } from './KineticLabel';

interface FooterProps {
  onOpenPrivacyPolicy: (tab?: LegalDocTab) => void;
  onResetCookies: () => void;
  onSelectDirection: (view: SiteDirectionView, anchor?: string) => void;
  backdropDirection?: 'sites' | 'marketing' | null;
}

export function Footer({
  onOpenPrivacyPolicy,
  onResetCookies,
  onSelectDirection,
  backdropDirection = null,
}: FooterProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [copied, setCopied] = useState(false);
  const [ctaMessenger, setCtaMessenger] = useState<'telegram' | 'max'>('telegram');
  const [spotlightActive, setSpotlightActive] = useState(false);

  const wordmarkStageRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearInterval(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const vvoInfo = getZoneTimeInfo(now, 'Asia/Vladivostok', 10);
  const mskInfo = getZoneTimeInfo(now, 'Europe/Moscow', 3);
  const workStatus = getVladivostokWorkStatus(now);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(ORIENTIR_CONTACTS.email);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = ORIENTIR_CONTACTS.email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(ta);
    }

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleStartDiagnostic = () => {
    const leadEl = document.getElementById('lead-form');
    if (leadEl) {
      leadEl.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => {
        document.getElementById('leadName')?.focus({ preventScroll: true });
      }, 360);
      return;
    }
    onSelectDirection('overview', 'lead-form');
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWordmarkPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wordmarkStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (!spotlightActive) {
      setSpotlightActive(true);
    }
  };

  const handleWordmarkPointerLeave = () => {
    setSpotlightActive(false);
  };

  const secondaryMessengerHref =
    ctaMessenger === 'telegram' ? ORIENTIR_CONTACTS.telegramHref : ORIENTIR_CONTACTS.maxHref;
  const secondaryMessengerLabel =
    ctaMessenger === 'telegram' ? 'Написать в Telegram' : 'Написать в MAX';

  return (
    <div className="pulse-stone-surface">
      <footer className="pulse-footer-surface relative overflow-hidden rounded-t-[20px] pt-16 pb-8 text-zinc-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.09)] md:rounded-t-[32px] md:pt-24">
        {backdropDirection ? (
          <DirectionBackdropArt direction={backdropDirection} variant="footer" />
        ) : (
          <div
            data-overview-anchor="footer"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[860px] select-none"
          />
        )}
        <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
          {/* Tier 1: Final CTA («Живой Пульс») */}
          <div className="grid grid-cols-1 gap-8 border-b border-white/[0.08] pb-12 lg:grid-cols-12 lg:items-end lg:pb-14">
            <div className="space-y-5 lg:col-span-6">
              <div
                data-testid="footer-live-status"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono-tech text-xs text-zinc-200"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                  <span
                    className={`pulse-status-ring absolute inline-flex h-full w-full rounded-full ${
                      workStatus.isOnline ? 'bg-emerald-400/75' : 'bg-emerald-400/45'
                    }`}
                  />
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      workStatus.isOnline ? 'bg-emerald-400' : 'bg-emerald-300'
                    }`}
                  />
                </span>
                <span>{workStatus.label}</span>
              </div>

              <h2 className="heading-editorial max-w-xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Готовы усилить сайт и поток заявок?
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:flex-nowrap lg:justify-end">
              <button
                type="button"
                onClick={handleStartDiagnostic}
                data-testid="footer-cta-diagnostic"
                className="group btn-pulse-aura inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#0E0E10] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-zinc-200 active:scale-[0.98] cursor-pointer"
              >
                <KineticLabel trailing={<ArrowRight size={16} aria-hidden="true" />}>
                  Запустить диагностику
                </KineticLabel>
              </button>

              <div className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] p-1">
                <a
                  href={secondaryMessengerHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="footer-cta-messenger"
                  className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.08]"
                >
                  <KineticLabel trailing={<ArrowUpRight size={15} aria-hidden="true" />}>
                    {secondaryMessengerLabel}
                  </KineticLabel>
                </a>

                <div
                  role="group"
                  aria-label="Выбор мессенджера для связи"
                  className="flex items-center gap-0.5 border-l border-white/10 pl-1"
                >
                  <button
                    type="button"
                    aria-pressed={ctaMessenger === 'telegram'}
                    onClick={() => setCtaMessenger('telegram')}
                    className={`min-h-[36px] rounded-full px-2.5 font-mono-tech text-[11px] font-semibold transition-colors cursor-pointer ${
                      ctaMessenger === 'telegram'
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    TG
                  </button>
                  <button
                    type="button"
                    data-testid="footer-toggle-max"
                    aria-pressed={ctaMessenger === 'max'}
                    onClick={() => setCtaMessenger('max')}
                    className={`min-h-[36px] rounded-full px-2.5 font-mono-tech text-[11px] font-semibold transition-colors cursor-pointer ${
                      ctaMessenger === 'max'
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    MAX
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tier 2: Structural 3-Column Top-Aligned Grid */}
          <div className="grid grid-cols-1 gap-10 border-b border-white/[0.08] py-12 lg:grid-cols-12 lg:items-start lg:py-14">
            {/* Column 1: Dual Clocks + Positioning */}
            <div className="space-y-5 lg:col-span-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5">
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] tracking-wider text-zinc-400">
                    <span>ВЛАДИВОСТОК · UTC+10</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span
                      data-testid="clock-vvo"
                      className="font-mono-tech text-lg font-bold text-white tabular-nums"
                    >
                      {vvoInfo.timeString}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-zinc-400">
                      {vvoInfo.isDaylight ? (
                        <Sun size={11} className="text-amber-300" aria-hidden="true" />
                      ) : (
                        <Moon size={11} className="text-sky-300" aria-hidden="true" />
                      )}
                      <span>{vvoInfo.dayPeriodLabel}</span>
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3.5">
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] tracking-wider text-zinc-400">
                    <span>МОСКВА · UTC+3</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span
                      data-testid="clock-msk"
                      className="font-mono-tech text-lg font-bold text-zinc-200 tabular-nums"
                    >
                      {mskInfo.timeString}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-zinc-400">
                      {mskInfo.isDaylight ? (
                        <Sun size={11} className="text-amber-300" aria-hidden="true" />
                      ) : (
                        <Moon size={11} className="text-sky-300" aria-hidden="true" />
                      )}
                      <span>{mskInfo.dayPeriodLabel}</span>
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-zinc-400">
                Находка · Владивосток · Работаем по РФ. Быстрые сайты без тяжёлых CMS по 152-ФЗ,
                системный трафик и аналитика по договору с {ORIENTIR_CONTACTS.legalEntity} и ЭДО.
              </p>
            </div>

            {/* Column 2: Tactile Direct Contacts */}
            <div className="space-y-4 lg:col-span-4">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                Прямые контакты
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-testid="footer-copy-email"
                  className="group inline-flex min-h-[44px] items-center gap-2.5 text-left font-display text-[24px] font-extrabold tracking-tight text-white whitespace-nowrap transition-colors hover:text-[#38BDF8] sm:text-[27px] cursor-pointer"
                  title="Скопировать электронную почту"
                >
                  <span>{ORIENTIR_CONTACTS.email}</span>
                  <Copy
                    size={18}
                    className="shrink-0 text-zinc-500 transition-colors group-hover:text-[#38BDF8]"
                    aria-hidden="true"
                  />
                </button>

                {copied && (
                  <span
                    role="status"
                    data-testid="footer-copied-badge"
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-emerald-300"
                  >
                    <Check size={12} aria-hidden="true" />
                    <span>Скопировано</span>
                  </span>
                )}
              </div>

              <div>
                <a
                  href={ORIENTIR_CONTACTS.phoneHref}
                  className="inline-flex min-h-[44px] items-center font-mono-tech text-xl font-bold tracking-tight text-zinc-100 tabular-nums transition-colors hover:text-[#38BDF8] sm:text-2xl"
                >
                  {ORIENTIR_CONTACTS.phoneDisplay}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={ORIENTIR_CONTACTS.telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.02] px-4 py-2 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:border-[#38BDF8]/60 hover:bg-[#38BDF8]/10 hover:text-white"
                >
                  <span>Telegram</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href={ORIENTIR_CONTACTS.maxHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.02] px-4 py-2 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:border-emerald-400/60 hover:bg-emerald-400/10 hover:text-white"
                >
                  <span>MAX</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href={ORIENTIR_CONTACTS.vkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.02] px-4 py-2 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:border-white/40 hover:bg-white/[0.08] hover:text-white"
                >
                  <span>VK</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Column 3: Navigation + 152-FZ Documents (2 vertical lists) */}
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-[auto_1fr] lg:col-span-4 lg:gap-7">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                  Навигация
                </div>
                <nav aria-label="Разделы сайта" className="mt-4 flex flex-col gap-3 text-sm">
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('overview', 'services');
                    }}
                    className="w-fit font-medium text-zinc-300 transition-colors hover:text-white"
                  >
                    Услуги и цены
                  </a>
                  <a
                    href="#cases"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('overview', 'cases');
                    }}
                    className="w-fit font-medium text-zinc-300 transition-colors hover:text-white"
                  >
                    Кейсы и цифры
                  </a>
                  <a
                    href="#sites"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('sites');
                    }}
                    className="w-fit font-medium text-zinc-300 transition-colors hover:text-white"
                  >
                    Разработка сайтов
                  </a>
                  <a
                    href="#marketing"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('marketing');
                    }}
                    className="w-fit font-medium text-zinc-300 transition-colors hover:text-white"
                  >
                    Системный маркетинг
                  </a>
                </nav>
              </div>

              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                  Документы
                </div>
                <nav aria-label="Юридические документы 152-ФЗ" className="mt-4 flex flex-col gap-3 text-sm">
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPrivacyPolicy('privacy');
                    }}
                    className="w-fit text-zinc-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                  >
                    Политика обработки ПДн
                  </a>
                  <a
                    href="/consent"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPrivacyPolicy('consent');
                    }}
                    className="w-fit text-zinc-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                  >
                    Согласие на обработку ПДн
                  </a>
                  <a
                    href="/marketing-consent"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPrivacyPolicy('marketing-consent');
                    }}
                    className="w-fit text-zinc-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                  >
                    Согласие на рассылку
                  </a>
                  <button
                    type="button"
                    onClick={onResetCookies}
                    className="w-fit text-left text-zinc-400 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white cursor-pointer"
                  >
                    Настройки Cookie
                  </button>
                </nav>
              </div>
            </div>
          </div>

          {/* Tier 3: Meta Signature + Interactive Full-Width SVG Wordmark + Legal Line */}
          <div className="pt-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span
                data-testid="footer-slogan"
                className="font-mono-tech text-[10px] uppercase tracking-[0.11em] text-zinc-400 sm:text-[11px] sm:tracking-[0.14em]"
              >
                {ORIENTIR_CONTACTS.slogan}
              </span>

              <button
                type="button"
                onClick={handleScrollTop}
                data-testid="footer-back-to-top"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold text-zinc-300 whitespace-nowrap transition-colors hover:border-white/30 hover:text-white cursor-pointer"
              >
                <span>Наверх</span>
                <ArrowUp size={13} aria-hidden="true" />
              </button>
            </div>

            {/* Full-width Edge-to-Edge Interactive Flashlight SVG Wordmark */}
            <div
              ref={wordmarkStageRef}
              data-testid="footer-monumental-brand"
              data-spotlight={spotlightActive ? 'true' : 'false'}
              onPointerMove={handleWordmarkPointerMove}
              onPointerLeave={handleWordmarkPointerLeave}
              className="footer-wordmark-stage relative w-full select-none overflow-hidden py-1"
            >
              {/* Base Layer: Dark Graphite Fill + Subtle Hairline Stroke */}
              <svg
                viewBox="0 0 1000 225"
                width="100%"
                preserveAspectRatio="none"
                className="block h-auto w-full select-none"
                role="img"
                aria-label={ORIENTIR_CONTACTS.brand}
              >
                <text
                  x="500"
                  y="196"
                  textAnchor="middle"
                  textLength="996"
                  lengthAdjust="spacing"
                  fontFamily="var(--font-display)"
                  fontWeight="800"
                  fontSize="244"
                  letterSpacing="-4"
                  fill="#12151D"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1.4"
                >
                  {ORIENTIR_CONTACTS.brand}
                </text>
              </svg>

              {/* Flashlight Illumination Layer (Warm White + Emerald Gradient Masked to Cursor) */}
              <svg
                viewBox="0 0 1000 225"
                width="100%"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="footer-wordmark-glow pointer-events-none absolute inset-0 block h-full w-full select-none"
              >
                <defs>
                  <linearGradient id="pulseWordmarkGlowFill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.56)" />
                    <stop offset="52%" stopColor="rgba(167, 243, 208, 0.44)" />
                    <stop offset="100%" stopColor="rgba(52, 211, 153, 0.38)" />
                  </linearGradient>
                  <linearGradient id="pulseWordmarkGlowStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.92)" />
                    <stop offset="55%" stopColor="rgba(110, 231, 183, 0.96)" />
                    <stop offset="100%" stopColor="rgba(248, 250, 252, 0.9)" />
                  </linearGradient>
                </defs>
                <text
                  x="500"
                  y="196"
                  textAnchor="middle"
                  textLength="996"
                  lengthAdjust="spacing"
                  fontFamily="var(--font-display)"
                  fontWeight="800"
                  fontSize="244"
                  letterSpacing="-4"
                  fill="url(#pulseWordmarkGlowFill)"
                  stroke="url(#pulseWordmarkGlowStroke)"
                  strokeWidth="2.2"
                >
                  {ORIENTIR_CONTACTS.brand}
                </text>
              </svg>
            </div>

            <p
              data-testid="footer-offer-disclaimer"
              className="mt-5 max-w-4xl text-xs leading-relaxed text-white/45"
            >
              {ORIENTIR_CONTACTS.offerDisclaimer}
            </p>

            <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-5 text-[11px] text-zinc-500 sm:flex-row sm:items-center">
              <span>
                © 2026 {ORIENTIR_CONTACTS.brand} · ООО «iPulse» · Договор с ИП и ООО · ЭДО (Диадок / СБИС)
              </span>
              <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-zinc-400">
                <span>Zero-CDN</span>
                <span aria-hidden="true">·</span>
                <span>Локальные шрифты</span>
                <span aria-hidden="true">·</span>
                <span>152-ФЗ и 38-ФЗ</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
