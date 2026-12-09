import { X } from 'lucide-react';
import { useEffect } from 'react';
import { ORIENTIR_CONTACTS } from '../data/contacts';
import type { LegalDocTab } from './ConfiguratorLeadSection';

interface PrivacyPolicyModalProps {
  open: boolean;
  activeTab: LegalDocTab;
  onChangeTab: (tab: LegalDocTab) => void;
  onClose: () => void;
}

const DOC_TABS: { id: LegalDocTab; href: string; label: string }[] = [
  { id: 'privacy', href: '/privacy', label: 'Политика обработки ПДн' },
  { id: 'consent', href: '/consent', label: 'Согласие на обработку ПДн' },
  { id: 'marketing-consent', href: '/marketing-consent', label: 'Согласие на рассылку' },
];

export function PrivacyPolicyModal({
  open,
  activeTab,
  onChangeTab,
  onClose,
}: PrivacyPolicyModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        data-native-scroll="true"
        className="pulse-stone-surface max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-black/15 text-[#111214] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 border-b border-black/10 bg-[#F3F0E8]/95 px-6 pt-4 pb-3">
          <div className="flex items-center justify-between gap-4">
            <h3 id="privacy-modal-title" className="font-display text-base font-bold text-[#111214]">
              Юридические документы и комплаенс 152-ФЗ / 38-ФЗ
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть окно документов 152-ФЗ"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white text-[#111214] hover:bg-black/5 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Выбор правового документа"
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {DOC_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <a
                  key={tab.id}
                  href={tab.href}
                  role="tab"
                  aria-selected={selected}
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeTab(tab.id);
                  }}
                  className={`inline-flex min-h-[36px] items-center border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selected
                      ? 'border-[#111214] bg-[#111214] text-white'
                      : 'border-black/15 bg-white text-[#555861] hover:text-[#111214]'
                  }`}
                >
                  {tab.label}
                </a>
              );
            })}
          </div>
        </div>

        <div className="space-y-5 p-6 text-sm leading-relaxed text-[#42454E]">
          {activeTab === 'privacy' && (
            <>
              <section>
                <h4 className="font-semibold text-[#111214]">1. Общие положения</h4>
                <p className="mt-1.5">
                  Настоящая Политика разработана {ORIENTIR_CONTACTS.legalEntity} (агентство «
                  {ORIENTIR_CONTACTS.brand}», {ORIENTIR_CONTACTS.legalMeta}, география:{' '}
                  {ORIENTIR_CONTACTS.region}) в соответствии с Федеральным законом от 27.07.2006 №
                  152-ФЗ «О персональных данных».
                </p>
              </section>
              <section>
                <h4 className="font-semibold text-[#111214]">
                  2. Цели и состав обрабатываемых данных
                </h4>
                <p className="mt-1.5">
                  Оператор обрабатывает данные, предоставляемые добровольно через форму диагностики:
                  имя, ссылку на сайт или название в 2ГИС, телефон или ник в Telegram / MAX, а также
                  выбранный способ связи. Обработка выполняется строго для проведения
                  экспресс-аудита сайта и конкурентов, подготовки сметы и заключения договора.
                </p>
              </section>
              <section>
                <h4 className="font-semibold text-[#111214]">
                  3. Локализация в РФ и отказ от зарубежных CDN (ч. 5 ст. 18 152-ФЗ)
                </h4>
                <p className="mt-1.5">
                  Сбор, систематизация и хранение персональных данных выполняются на серверах в
                  Российской Федерации. На сайте используются только локальные файлы шрифтов; внешние
                  запросы к Google Fonts и зарубежным трекерам полностью исключены.
                </p>
              </section>
              <section>
                <h4 className="font-semibold text-[#111214]">4. Cookie и Яндекс.Метрика</h4>
                <p className="mt-1.5">
                  Сервис веб-аналитики «Яндекс.Метрика» инициализируется исключительно после нажатия
                  кнопки «Принять» в cookie-баннере. При нажатии «Отклонить» аналитические скрипты не
                  запускаются.
                </p>
              </section>
            </>
          )}

          {activeTab === 'consent' && (
            <>
              <section>
                <h4 className="font-semibold text-[#111214]">
                  Согласие на обработку персональных данных (/consent)
                </h4>
                <p className="mt-1.5">
                  Оставляя заявку на сайте, я свободно, своей волей и в своём интересе даю согласие{' '}
                  {ORIENTIR_CONTACTS.legalEntity} на обработку указанных мной персональных данных
                  (имя, контактный номер телефона, идентификатор в мессенджерах Telegram / MAX,
                  сведения о сайте или карточке организации) в целях подготовки аудита и карты роста,
                  коммерческого предложения и исполнения договора.
                </p>
              </section>
              <section>
                <h4 className="font-semibold text-[#111214]">Срок действия и отзыв согласия</h4>
                <p className="mt-1.5">
                  Согласие действует до момента достижения целей обработки либо до его отзыва
                  субъектом персональных данных. Отозвать согласие можно в любой момент, направив
                  уведомление на{' '}
                  <a
                    href={ORIENTIR_CONTACTS.emailHref}
                    className="font-medium text-[#1D4ED8] underline underline-offset-2"
                  >
                    {ORIENTIR_CONTACTS.email}
                  </a>
                  .
                </p>
              </section>
            </>
          )}

          {activeTab === 'marketing-consent' && (
            <>
              <section>
                <h4 className="font-semibold text-[#111214]">
                  Согласие на получение информационных и рекламных сообщений (/marketing-consent)
                </h4>
                <p className="mt-1.5">
                  В соответствии с ч. 1 ст. 18 Федерального закона от 13.03.2006 № 38-ФЗ «О рекламе»
                  даю отдельное добровольное согласие {ORIENTIR_CONTACTS.legalEntity} на направление
                  информационных материалов, кейсов, рекомендаций по 152-ФЗ и специальных
                  предложений по указанным контактам (Telegram, MAX, телефон, email).
                </p>
              </section>
              <section>
                <h4 className="font-semibold text-[#111214]">Право на мгновенный отказ</h4>
                <p className="mt-1.5">
                  Данное согласие является необязательным для получения карты аудита или расчёта
                  стоимости. Вы можете отозвать его в любой момент ответным сообщением в Telegram /
                  MAX или письмом на{' '}
                  <a
                    href={ORIENTIR_CONTACTS.emailHref}
                    className="font-medium text-[#1D4ED8] underline underline-offset-2"
                  >
                    {ORIENTIR_CONTACTS.email}
                  </a>
                  .
                </p>
              </section>
            </>
          )}

          <section className="border-t border-black/10 pt-4 text-xs text-[#555861]">
            Контакты оператора: {ORIENTIR_CONTACTS.legalEntity}, {ORIENTIR_CONTACTS.region}, тел.{' '}
            {ORIENTIR_CONTACTS.phoneDisplay}, {ORIENTIR_CONTACTS.email}.
          </section>
        </div>

        <div className="flex justify-end border-t border-black/10 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-[#111214] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
}
