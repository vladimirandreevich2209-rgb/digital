import React from 'react';
import { CookieConsentStatus } from '../utils/analytics';

interface CookieBannerProps {
  visible: boolean;
  onChoose: (status: Exclude<CookieConsentStatus, null>) => void;
  onOpenPolicy: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({
  visible,
  onChoose,
  onOpenPolicy,
}) => {
  if (!visible) {
    return null;
  }

  return (
    <aside
      aria-label="Уведомление об использовании файлов Cookie"
      data-testid="cookie-banner"
      className="fixed bottom-2 left-2 right-2 z-40 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-[390px] rounded-lg border border-[#2A3042] bg-[#0B0D12] px-3.5 py-3 text-white shadow-xl"
    >
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <p className="text-[11px] sm:text-xs leading-snug text-[#CBD5E1]">
          Используем технические Cookie. Метрика включается только после согласия.{' '}
          <button
            type="button"
            onClick={onOpenPolicy}
            className="text-white underline underline-offset-2 hover:text-[#60A5FA] cursor-pointer"
          >
            152-ФЗ
          </button>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChoose('accepted')}
            className="min-h-[34px] flex-1 rounded-md bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#1E40AF] cursor-pointer"
          >
            Принять все
          </button>
          <button
            type="button"
            onClick={() => onChoose('essential')}
            className="min-h-[34px] flex-1 rounded-md border border-[#2A3042] bg-[#141824] px-3 py-1 text-xs font-medium text-[#CBD5E1] whitespace-nowrap transition-colors hover:border-white hover:text-white cursor-pointer"
          >
            Только необходимые
          </button>
        </div>
      </div>
    </aside>
  );
};
