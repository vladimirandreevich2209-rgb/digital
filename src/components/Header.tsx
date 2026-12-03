import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';

const TRACKED_SECTION_IDS = ['cases', 'capabilities', 'standards', 'lead-form'] as const;

const NAV_ITEMS = [
  { id: 'cases', href: '#cases', label: 'Кейсы' },
  { id: 'capabilities', href: '#capabilities', label: 'Компетенции' },
  { id: 'standards', href: '#standards', label: '152-ФЗ' },
  { id: 'lead-form', href: '#lead-form', label: 'Старт проекта' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('top');

  useEffect(() => {
    const elements = TRACKED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const nextId = visible[0].target.id;
          setActiveSection((prev) => (prev === nextId ? prev : nextId));
        } else if (window.scrollY < 260) {
          setActiveSection((prev) => (prev === 'top' ? prev : 'top'));
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 border-b border-white/10 bg-[#0E0E10]/94">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
          >
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#14B8A6]"
              aria-hidden="true"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.5 12.5 12.5 3.5M12.5 3.5H6M12.5 3.5V10"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-display text-[15px] font-extrabold tracking-tight">
              {ORIENTIR_CONTACTS.brand}
            </span>
          </a>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav
            className="hidden items-center gap-7 md:flex"
            aria-label="Основная навигация"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative whitespace-nowrap shrink-0 py-1 text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#14B8A6] transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href="#lead-form"
              className="hidden whitespace-nowrap shrink-0 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-[#0E0E10] transition-colors hover:bg-sky-300 sm:inline-flex"
            >
              Обсудить проект
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 top-16 z-30 flex flex-col justify-between bg-[#0E0E10] px-6 py-8 md:hidden"
          role="dialog"
          aria-label="Мобильное меню"
        >
          <nav className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-between border-b border-white/10 font-display text-xl font-bold text-white"
              >
                <span>{item.label}</span>
                <span className="font-mono-tech text-xs text-sky-400">↗</span>
              </a>
            ))}
          </nav>

          <div className="space-y-4">
            <a
              href="#lead-form"
              onClick={() => setMenuOpen(false)}
              className="btn-pacific-cta flex min-h-[48px] w-full items-center justify-center rounded-xl text-sm font-semibold"
            >
              Обсудить проект
            </a>
            <div className="font-mono-tech text-xs text-zinc-400">
              {ORIENTIR_CONTACTS.phoneDisplay} · {ORIENTIR_CONTACTS.region}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
