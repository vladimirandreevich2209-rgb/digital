import { ArrowUpRight } from 'lucide-react';
import { SiteDirectionView } from '../utils/directionRouting';

interface DirectionBridgeSectionProps {
  onSelectDirection: (view: SiteDirectionView) => void;
}

export function DirectionBridgeSection({ onSelectDirection }: DirectionBridgeSectionProps) {
  return (
    <section
      id="directions"
      className="grid-obsidian border-t border-white/10 py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tech text-xs font-medium text-sky-400">
              Два ключевых направления
            </p>
            <h2 className="heading-editorial mt-2 text-3xl font-extrabold text-white sm:text-5xl">
              Выберите раздел для детального разбора
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Тарифы, сметы, стандарты 152-ФЗ, инструменты рекламы и регламент работы из 8 шагов —
            вынесены в отдельные хабы без перегруза главной страницы.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <a
            href="#sites"
            onClick={(e) => {
              e.preventDefault();
              onSelectDirection('sites');
            }}
            className="spotlight-glass group flex flex-col justify-between rounded-2xl p-7 sm:p-9"
          >
            <div>
              <div className="flex items-center justify-between font-mono-tech text-xs text-sky-400">
                <span>01 · ВЕБ-РАЗРАБОТКА</span>
                <span className="inline-flex items-center gap-1 text-zinc-300 transition-colors group-hover:text-sky-300">
                  Смотреть раздел <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white transition-colors group-hover:text-sky-300 sm:text-4xl">
                Разработка сайтов
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Быстрая статика без CMS от 72 часов, стандарты А и Б по 152-ФЗ, B2B-каталоги,
                квиз-калькуляторы и записи YClients.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono-tech text-xs text-zinc-400">
              <span>PageSpeed 99/100 · Zero-CDN РФ</span>
              <span className="font-bold text-teal-400">от 35 000 ₽</span>
            </div>
          </a>

          <a
            href="#marketing"
            onClick={(e) => {
              e.preventDefault();
              onSelectDirection('marketing');
            }}
            className="spotlight-glass group flex flex-col justify-between rounded-2xl p-7 sm:p-9"
          >
            <div>
              <div className="flex items-center justify-between font-mono-tech text-xs text-teal-400">
                <span>02 · ТРАФИК И АНАЛИТИКА</span>
                <span className="inline-flex items-center gap-1 text-zinc-300 transition-colors group-hover:text-teal-300">
                  Смотреть раздел <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white transition-colors group-hover:text-teal-300 sm:text-4xl">
                Системный маркетинг
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Яндекс Директ по Приморью, вывод карточек в ТОП-3 2ГИС, FarPost, запись 100% звонков
                +7 (423) и отчётность до сделки.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono-tech text-xs text-zinc-400">
              <span>ROMI 4.8× · Дозвон 94%</span>
              <span className="font-bold text-sky-400">от 20 000 ₽/мес</span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
