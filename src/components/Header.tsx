import { useEffect, useState } from 'react';
import { ORIENTIR_CONTACTS } from '../data/contacts';
import { SiteDirectionView } from '../utils/directionRouting';

interface HeaderProps {
  activeDirection: SiteDirectionView;
  onSelectDirection: (view: SiteDirectionView, anchor?: string) => void;
}

const TRACKED_SECTION_IDS = ['cases', 'services', 'lead-form'] as const;

export function Header({ activeDirection, onSelectDirection }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('top');

  useEffect(() => {
    if (activeDirection !== 'overview') {
      setActiveSection(activeDirection);
      return;
    }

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
  }, [activeDirection]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const navItems: {
    id: string;
    href: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'sites',
      href: '#sites',
      label: 'Сайты',
      active: activeDirection === 'sites',
      onClick: () => onSelectDirection('sites'),
    },
    {
      id: 'marketing',
      href: '#marketing',
      label: 'Маркетинг',
      active: activeDirection === 'marketing',
      onClick: () => onSelectDirection('marketing'),
    },
    {
      id: 'services',
      href: '#services',
      label: 'Услуги и цены',
      active: activeDirection === 'overview' && activeSection === 'services',
      onClick: () => onSelectDirection('overview', 'services'),
    },
    {
      id: 'cases',
      href: '#cases',
      label: 'Кейсы',
      active: activeDirection === 'overview' && activeSection === 'cases',
      onClick: () => onSelectDirection('overview', 'cases'),
    },
    {
      id: 'lead-form',
      href: '#lead-form',
      label: 'Диагностика',
      active: activeSection === 'lead-form',
      onClick: () => {
        const el = document.getElementById('lead-form');
        el?.scrollIntoView({ behavior: 'smooth' });
      },
    },
  ];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 border-b border-white/10 bg-[#07090D]/94">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-8">
          {/* Zone 1: Clean Architectural Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectDirection('overview', 'top');
            }}
            className="inline-flex shrink-0 items-center whitespace-nowrap font-display text-lg font-extrabold tracking-[-0.04em] text-white sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {ORIENTIR_CONTACTS.brand}
          </a>

          {/* Zone 2: 4 Single-line Nav Links with Minimalist 4x4px Active Dot */}
          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Основная навигация"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  item.onClick();
                }}
                className={`relative flex flex-col items-center whitespace-nowrap shrink-0 py-1 text-[13.5px] font-medium transition-colors ${
                  item.active ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-1 w-1 rounded-full bg-white transition-opacity duration-300 ${
                    item.active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            ))}
          </nav>

          {/* Zone 3: Kinetic Double-Flip Primary CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href="#lead-form"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative hidden h-9 items-center overflow-hidden rounded-lg bg-white px-4 text-[13px] font-semibold text-[#0E0E10] whitespace-nowrap shrink-0 sm:inline-flex"
            >
              <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[140%]">
                Обсудить проект
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 flex translate-y-[140%] items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
              >
                Обсудить проект
              </span>
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden"
            >
              {menuOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 top-16 z-30 flex flex-col justify-between bg-[#08090B] px-6 py-8 md:hidden"
          role="dialog"
          aria-label="Мобильное меню"
        >
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  item.onClick();
                }}
                className="flex min-h-[48px] items-center justify-between border-b border-white/10 font-display text-xl font-bold text-white"
              >
                <span>{item.label}</span>
                <span className="font-mono-tech text-xs text-zinc-400">↗</span>
              </a>
            ))}
          </nav>

          <div className="space-y-4">
            <a
              href="#lead-form"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-[#0E0E10]"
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
