import React from 'react';
import { AGENCY_CONTACTS } from '../data/agencyData';

interface FooterProps {
  onOpenPrivacyPolicy: () => void;
  onResetCookies: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacyPolicy,
  onResetCookies,
}) => {
  return (
    <footer className="bg-[#FAFAFB] py-10 text-xs text-[#525866]">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
        <div>
          <div className="text-sm font-bold tracking-[-0.03em] text-[#0B0D12]">
            {AGENCY_CONTACTS.brand}
          </div>
          <p className="mt-1">
            © 2026 {AGENCY_CONTACTS.legalName}. Все права защищены.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#capabilities" className="hover:text-[#0B0D12]">
            Компетенции
          </a>
          <a href="#cases" className="hover:text-[#0B0D12]">
            Кейсы
          </a>
          <a href="#methodology" className="hover:text-[#0B0D12]">
            Методология
          </a>
          <button
            type="button"
            onClick={onOpenPrivacyPolicy}
            className="underline underline-offset-2 hover:text-[#0B0D12] cursor-pointer"
          >
            Политика обработки ПДн (152-ФЗ)
          </button>
          <button
            type="button"
            onClick={onResetCookies}
            className="underline underline-offset-2 hover:text-[#0B0D12] cursor-pointer"
          >
            Настройки Cookie
          </button>
        </div>
      </div>
    </footer>
  );
};
