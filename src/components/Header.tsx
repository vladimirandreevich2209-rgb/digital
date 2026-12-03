import React, { useState } from 'react';
import { AGENCY_CONTACTS } from '../data/agencyData';
import { CloseIcon, MenuIcon } from './Icons';

interface HeaderProps {
  onNavigateToForm: () => void;
}

const NAV_LINKS = [
  { href: '#capabilities', label: 'Компетенции' },
  { href: '#cases', label: 'Кейсы' },
  { href: '#methodology', label: 'Методология' },
  { href: '#lead-form', label: 'Контакты' },
];

export const Header: React.FC<HeaderProps> = ({ onNavigateToForm }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileAction = () => {
    setMobileMenuOpen(false);
    onNavigateToForm();
  };

  return (
    <header className="md:sticky md:top-0 z-40 border-b border-[#E4E7EC] bg-[#FAFAFB]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 md:h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-lg font-bold tracking-[-0.03em] text-[#0B0D12] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          {AGENCY_CONTACTS.brand}
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525866]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0B0D12] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu toggle on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateToForm}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0B0D12] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
          >
            Обсудить проект
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации'}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-[#0B0D12] hover:bg-[#F3F4F6] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E4E7EC] bg-white px-5 py-4 md:hidden">
          <nav aria-label="Мобильная навигация" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium text-[#0B0D12] border-b border-[#F3F4F6] last:border-b-0"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleMobileAction}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white"
            >
              Обсудить проект
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
