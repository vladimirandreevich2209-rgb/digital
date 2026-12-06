import { CookieConsentStatus } from '../utils/analytics';

interface CookieBannerProps {
  visible: boolean;
  onChoose: (status: Exclude<CookieConsentStatus, null>) => void;
  onOpenPolicy: () => void;
}

export function CookieBanner({ visible, onChoose, onOpenPolicy }: CookieBannerProps) {
  if (!visible) {
    return null;
  }

  return (
    <aside
      aria-label="Уведомление об использовании файлов Cookie"
      data-testid="cookie-banner"
      className="fixed bottom-3 left-3 right-3 z-40 rounded-2xl border border-white/15 bg-[#12141A]/95 px-4 py-3 text-white shadow-2xl md:bottom-3 md:left-1/2 md:right-auto md:w-[min(880px,calc(100vw-3rem))] md:-translate-x-1/2 md:py-2.5"
    >
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-4">
        <p className="text-xs leading-relaxed text-zinc-300">
          Мы используем файлы cookie и сервис аналитики «Яндекс.Метрика» для корректной работы сайта и
          улучшения сервиса. Подробнее — в{' '}
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              onOpenPolicy();
            }}
            className="font-medium text-sky-300 underline underline-offset-2 hover:text-sky-200 cursor-pointer"
          >
            Политике обработки ПДн
          </a>
          .
        </p>

        <div className="grid shrink-0 grid-cols-2 gap-2 md:flex md:items-center">
          <button
            type="button"
            data-testid="cookie-accept-btn"
            onClick={() => onChoose('accepted')}
            className="btn-pacific-cta flex min-h-[40px] items-center justify-center rounded-xl px-5 text-xs font-semibold whitespace-nowrap cursor-pointer md:min-h-[36px]"
          >
            Принять
          </button>
          <button
            type="button"
            data-testid="cookie-decline-btn"
            onClick={() => onChoose('declined')}
            className="flex min-h-[40px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 text-xs font-medium text-zinc-200 whitespace-nowrap transition-colors hover:border-white/35 hover:text-white cursor-pointer md:min-h-[36px]"
          >
            Отклонить
          </button>
        </div>
      </div>
    </aside>
  );
}
