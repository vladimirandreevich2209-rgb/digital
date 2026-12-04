import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';
import { SiteDirectionView } from '../utils/directionRouting';

interface FooterProps {
  onOpenPrivacyPolicy: () => void;
  onResetCookies: () => void;
  onSelectDirection: (view: SiteDirectionView, anchor?: string) => void;
}

function formatZoneTime(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '--:--:--';
  }
}

export function Footer({
  onOpenPrivacyPolicy,
  onResetCookies,
  onSelectDirection,
}: FooterProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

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
        // Ignore
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <footer className="border-t border-white/10 bg-[#060709] pt-20 pb-8 text-zinc-400 sm:pt-28">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Upper Tier: Live Dual Clocks + Direct Email Copy + Channels */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="space-y-6 lg:col-span-5">
            <div className="flex flex-wrap gap-8 font-mono-tech text-xs">
              <div>
                <div className="text-[10px] tracking-wider text-zinc-500">
                  ВЛАДИВОСТОК · UTC+10
                </div>
                <div
                  data-testid="clock-vvo"
                  className="mt-1 text-lg font-bold text-white tabular-nums"
                >
                  {formatZoneTime(now, 'Asia/Vladivostok')}
                </div>
              </div>
              <div>
                <div className="text-[10px] tracking-wider text-zinc-500">
                  МОСКВА · UTC+3
                </div>
                <div
                  data-testid="clock-msk"
                  className="mt-1 text-lg font-bold text-zinc-300 tabular-nums"
                >
                  {formatZoneTime(now, 'Europe/Moscow')}
                </div>
              </div>
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              {ORIENTIR_CONTACTS.region}. Сайты без тяжёлых CMS по 152-ФЗ, системный трафик и
              коллтрекинг +7 (423) по официальному договору и ЭДО.
            </p>
          </div>

          <div className="flex flex-col items-start gap-5 lg:col-span-7 lg:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                data-testid="footer-copy-email"
                className="group inline-flex min-h-[48px] items-center gap-3 font-display text-2xl font-extrabold tracking-tight text-white transition-colors hover:text-zinc-300 sm:text-4xl cursor-pointer"
                title="Скопировать электронную почту"
              >
                <span>{ORIENTIR_CONTACTS.email}</span>
                {copied ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#0E0E10]">
                    <Check size={12} aria-hidden="true" />
                    Скопировано
                  </span>
                ) : (
                  <Copy
                    size={18}
                    className="text-zinc-500 transition-colors group-hover:text-white"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-300">
              <a
                href={ORIENTIR_CONTACTS.phoneHref}
                className="font-mono-tech font-semibold text-white transition-colors hover:text-zinc-300"
              >
                {ORIENTIR_CONTACTS.phoneDisplay}
              </a>
              <span className="text-white/20" aria-hidden="true">
                /
              </span>
              <a
                href={ORIENTIR_CONTACTS.telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-white"
              >
                Telegram <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={ORIENTIR_CONTACTS.vkHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-white"
              >
                VK <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={ORIENTIR_CONTACTS.maxHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-white"
              >
                MAX <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Middle Tier: Directions Navigation + Legal RF Controls */}
        <div className="grid grid-cols-1 gap-8 border-b border-white/10 py-10 text-xs sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 lg:col-span-6">
            <a
              href="#sites"
              onClick={(e) => {
                e.preventDefault();
                onSelectDirection('sites');
              }}
              className="font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Разработка сайтов
            </a>
            <a
              href="#marketing"
              onClick={(e) => {
                e.preventDefault();
                onSelectDirection('marketing');
              }}
              className="font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Системный маркетинг
            </a>
            <a
              href="#cases"
              onClick={(e) => {
                e.preventDefault();
                onSelectDirection('overview', 'cases');
              }}
              className="font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Кейсы и цифры
            </a>
            <a
              href="#sites"
              onClick={(e) => {
                e.preventDefault();
                onSelectDirection('sites', 'direction-standards');
              }}
              className="font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Стандарты 152-ФЗ
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-6 lg:justify-end">
            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="text-zinc-300 underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
            >
              Политика ПДн (152-ФЗ)
            </button>
            <button
              type="button"
              onClick={onResetCookies}
              className="text-zinc-400 underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
            >
              Сбросить настройки Cookie
            </button>
          </div>
        </div>

        {/* Bottom Tier: Edge-to-Edge Monumental Architectural Brand Wordmark + Legal Meta */}
        <div className="pt-10">
          <div
            data-testid="footer-monumental-brand"
            className="w-full select-none text-[#F5F4F0]/[0.09] transition-colors duration-500 hover:text-[#F5F4F0]/[0.16]"
          >
            <svg
              viewBox="0 0 796 124"
              className="block h-auto w-full select-none"
              role="img"
              aria-label={ORIENTIR_CONTACTS.brand}
            >
              <text
                x="398"
                y="112"
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontWeight="800"
                fontSize="152"
                letterSpacing="-6"
                fill="currentColor"
              >
                {ORIENTIR_CONTACTS.brand}
              </text>
            </svg>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-zinc-500 sm:flex-row sm:items-center">
            <span>© 2026 {ORIENTIR_CONTACTS.brand}. {ORIENTIR_CONTACTS.legalMeta}</span>
            <span className="font-mono-tech">Zero-CDN · Локальные шрифты · 152-ФЗ и 38-ФЗ</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
