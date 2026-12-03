import React, { useEffect } from 'react';
import { AGENCY_CONTACTS } from '../data/agencyData';
import { CloseIcon } from './Icons';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ open, onClose }) => {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/75 p-4 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E4E7EC] bg-white text-[#0B0D12] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white px-6 py-4">
          <h3 id="privacy-modal-title" className="text-base font-bold text-[#0B0D12]">
            Политика обработки персональных данных (152-ФЗ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть политику обработки персональных данных"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E7EC] text-[#0B0D12] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-5 p-6 text-sm leading-relaxed text-[#525866]">
          <section>
            <h4 className="font-semibold text-[#0B0D12]">1. Общие положения</h4>
            <p className="mt-1.5">
              Настоящая Политика разработана {AGENCY_CONTACTS.legalName} ({AGENCY_CONTACTS.inn},{' '}
              {AGENCY_CONTACTS.ogrn}, адрес: {AGENCY_CONTACTS.address}) в соответствии с
              Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных» и определяет
              порядок обработки и защиты персональных данных пользователей сайта.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#0B0D12]">
              2. Цели и состав обрабатываемых данных
            </h4>
            <p className="mt-1.5">
              Оператор обрабатывает следующие данные, предоставляемые субъектом добровольно через
              форму обратной связи: имя и фамилия, контактный телефон, адрес электронной почты или
              идентификатор в мессенджере, наименование компании и описание проектной задачи.
              Обработка осуществляется исключительно для подготовки коммерческого предложения,
              коммуникации по запросу и заключения договора B2B-услуг.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#0B0D12]">
              3. Локализация баз данных на территории РФ (ч. 5 ст. 18 152-ФЗ)
            </h4>
            <p className="mt-1.5">
              Запись, систематизация, накопление, хранение и уточнение персональных данных граждан
              Российской Федерации осуществляются с использованием баз данных и серверных
              мощностей, расположенных на территории Российской Федерации. На сайте не
              используются зарубежные CDN, сторонние шрифтовые серверы и иностранные системы
              веб-аналитики.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#0B0D12]">
              4. Рекламные рассылки и файлы Cookie
            </h4>
            <p className="mt-1.5">
              Направление информационных и рекламных материалов допускается только при наличии
              отдельного добровольного согласия субъекта (ст. 18 Федерального закона № 38-ФЗ «О
              рекламе»). Веб-аналитика Яндекс.Метрика инициализируется только после явного
              подтверждения согласия в баннере Cookie.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#0B0D12]">
              5. Порядок отзыва согласия и контакты
            </h4>
            <p className="mt-1.5">
              Субъект персональных данных вправе в любой момент запросить уточнение, блокирование
              или удаление своих данных, направив обращение на электронную почту{' '}
              <a
                href={AGENCY_CONTACTS.emailHref}
                className="font-medium text-[#1D4ED8] underline underline-offset-2"
              >
                {AGENCY_CONTACTS.email}
              </a>
              .
            </p>
          </section>
        </div>

        <div className="flex justify-end border-t border-[#E4E7EC] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md bg-[#0B0D12] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
};
