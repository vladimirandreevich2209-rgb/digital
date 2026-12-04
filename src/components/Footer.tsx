import { ArrowUpRight } from 'lucide-react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';
import { SiteDirectionView } from '../utils/directionRouting';

interface FooterProps {
  onOpenPrivacyPolicy: () => void;
  onResetCookies: () => void;
  onSelectDirection: (view: SiteDirectionView, anchor?: string) => void;
}

export function Footer({
  onOpenPrivacyPolicy,
  onResetCookies,
  onSelectDirection,
}: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0E0E10] py-12 text-xs text-zinc-400">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 text-white">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#14B8A6]"
                aria-hidden="true"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3.5 12.5 12.5 3.5M12.5 3.5H6M12.5 3.5V10"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-display text-base font-extrabold tracking-tight">
                {ORIENTIR_CONTACTS.brand}
              </span>
            </div>
            <p className="mt-3 max-w-sm leading-relaxed text-zinc-400">
              {ORIENTIR_CONTACTS.region}. Сайты по стандартам 152-ФЗ от 72 часов,
              системный трафик и коллтрекинг +7 (423) по договору и ЭДО.
            </p>
            <p className="mt-2 font-mono-tech text-[11px] text-zinc-500">
              {ORIENTIR_CONTACTS.legalMeta}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-500">
                Направления и разделы
              </div>
              <ul className="mt-3 space-y-2 text-zinc-300">
                <li>
                  <a
                    href="#sites"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('sites');
                    }}
                    className="hover:text-sky-300 transition-colors"
                  >
                    Разработка сайтов
                  </a>
                </li>
                <li>
                  <a
                    href="#marketing"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('marketing');
                    }}
                    className="hover:text-sky-300 transition-colors"
                  >
                    Системный маркетинг
                  </a>
                </li>
                <li>
                  <a
                    href="#cases"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('overview', 'cases');
                    }}
                    className="hover:text-sky-300 transition-colors"
                  >
                    Кейсы и цифры
                  </a>
                </li>
                <li>
                  <a
                    href="#sites"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectDirection('sites', 'direction-standards');
                    }}
                    className="hover:text-sky-300 transition-colors"
                  >
                    Стандарты 152-ФЗ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-500">
                Связь
              </div>
              <ul className="mt-3 space-y-2 text-zinc-300">
                <li>
                  <a href={ORIENTIR_CONTACTS.phoneHref} className="font-mono-tech hover:text-sky-300">
                    {ORIENTIR_CONTACTS.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={ORIENTIR_CONTACTS.emailHref} className="hover:text-sky-300">
                    {ORIENTIR_CONTACTS.email}
                  </a>
                </li>
                <li className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={ORIENTIR_CONTACTS.telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-sky-300"
                  >
                    Telegram <ArrowUpRight size={12} />
                  </a>
                  <a
                    href={ORIENTIR_CONTACTS.vkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-sky-300"
                  >
                    VK <ArrowUpRight size={12} />
                  </a>
                  <a
                    href={ORIENTIR_CONTACTS.maxHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-sky-300"
                  >
                    MAX <ArrowUpRight size={12} />
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-500">
                Документы РФ
              </div>
              <div className="mt-3 flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={onOpenPrivacyPolicy}
                  className="text-left text-zinc-300 underline underline-offset-4 hover:text-sky-300 cursor-pointer"
                >
                  Политика ПДн (152-ФЗ)
                </button>
                <button
                  type="button"
                  onClick={onResetCookies}
                  className="text-left text-zinc-400 underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  Сбросить настройки Cookie
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-[11px] text-zinc-500 sm:flex-row sm:items-center">
          <span>© 2026 {ORIENTIR_CONTACTS.brand}. Приморский край, Россия.</span>
          <span className="font-mono-tech">Zero-CDN · Локальные шрифты · 152-ФЗ и 38-ФЗ</span>
        </div>
      </div>
    </footer>
  );
}
