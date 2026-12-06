import { ArrowUpRight } from 'lucide-react';
import { SiteDirectionView } from '../utils/directionRouting';
import { setFloatingCursorLabel } from './CustomCursor';

interface DirectionBridgeSectionProps {
  onSelectDirection: (view: SiteDirectionView) => void;
}

const DIRECTION_ROWS: {
  view: 'sites' | 'marketing';
  href: string;
  index: string;
  title: string;
  summary: string;
  metrics: string;
}[] = [
  {
    view: 'sites',
    href: '#sites',
    index: '01',
    title: 'Разработка сайтов',
    summary:
      'Быстрая статика без CMS от 72 часов, стандарты А и Б по 152-ФЗ, каталоги, квизы и интеграция с YClients.',
    metrics: 'PageSpeed 99/100 · от 35 000 ₽',
  },
  {
    view: 'marketing',
    href: '#marketing',
    index: '02',
    title: 'Системный маркетинг',
    summary:
      'Яндекс Директ по Приморью, вывод карточек в ТОП-3 2ГИС, FarPost и коллтрекинг +7 (423) с записью звонков.',
    metrics: 'ROMI 4.8× · от 20 000 ₽/мес',
  },
];

export function DirectionBridgeSection({ onSelectDirection }: DirectionBridgeSectionProps) {
  return (
    <section
      id="directions"
      className="pulse-dark-surface border-t border-white/10 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-8 pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="font-mono-tech text-xs tracking-[0.14em] text-zinc-500">
              [ 03 ]
            </p>
            <h2 className="heading-editorial mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Направления работы
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-zinc-400 md:col-span-4">
            Тарифы, сметы, стандарты 152-ФЗ, инструменты рекламы и регламент работы из 8 шагов —
            вынесены в отдельные хабы без перегруза главной страницы.
          </p>
        </div>

        <div className="border-b border-white/12">
          {DIRECTION_ROWS.map((row) => (
            <a
              key={row.view}
              href={row.href}
              onMouseEnter={() => setFloatingCursorLabel('Открыть раздел ↗')}
              onMouseLeave={() => setFloatingCursorLabel(null)}
              onClick={(e) => {
                e.preventDefault();
                setFloatingCursorLabel(null);
                onSelectDirection(row.view);
              }}
              className="group grid grid-cols-1 items-center gap-6 border-t border-white/12 px-2 py-10 transition-colors duration-300 hover:bg-white/[0.03] sm:px-4 md:grid-cols-12 md:py-12"
            >
              <div className="font-mono-tech text-xs tracking-[0.14em] text-zinc-500 transition-colors group-hover:text-white md:col-span-1">
                {row.index}
              </div>

              <div className="md:col-span-6">
                <h3 className="font-display text-3xl font-bold tracking-tight text-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 sm:text-5xl">
                  {row.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 transition-colors group-hover:text-zinc-300">
                  {row.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-6 md:col-span-5 md:justify-end">
                <span className="font-mono-tech text-xs text-zinc-300 tabular-nums transition-colors group-hover:text-white sm:text-sm">
                  {row.metrics}
                </span>
                <ArrowUpRight
                  size={28}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="shrink-0 text-zinc-400 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 group-hover:-translate-y-1.5 group-hover:text-white sm:h-8 sm:w-8"
                />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
