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
      className="fixed bottom-3 left-3 right-3 z-40 rounded-2xl border border-white/15 bg-[#12141A]/96 px-4 py-3.5 text-white shadow-2xl sm:bottom-5 sm:left-auto sm:right-6 sm:w-[410px]"
    >
      <div className="flex flex-col gap-3">
        <p className="text-xs leading-relaxed text-zinc-300">
          Используем только технические Cookie. Яндекс.Метрика запускается строго после вашего
          согласия.{' '}
          <button
            type="button"
            onClick={onOpenPolicy}
            className="font-medium text-sky-300 underline underline-offset-2 hover:text-sky-200 cursor-pointer"
          >
            Подробнее (152-ФЗ)
          </button>
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChoose('accepted')}
            className="btn-pacific-cta flex min-h-[44px] items-center justify-center rounded-xl px-3 text-xs font-semibold cursor-pointer"
          >
            Принять все
          </button>
          <button
            type="button"
            onClick={() => onChoose('essential')}
            className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
          >
            Только необходимые
          </button>
        </div>
      </div>
    </aside>
  );
}
