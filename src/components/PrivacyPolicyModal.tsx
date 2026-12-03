import { X } from 'lucide-react';
import { useEffect } from 'react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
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
        className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-black/15 bg-[#F5F4F0] text-[#111214] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-black/10 bg-[#F5F4F0] px-6 py-4">
          <h3 id="privacy-modal-title" className="font-display text-base font-bold text-[#111214]">
            Политика обработки персональных данных (152-ФЗ)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть политику обработки персональных данных"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white text-[#111214] hover:bg-black/5 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-6 text-sm leading-relaxed text-[#42454E]">
          <section>
            <h4 className="font-semibold text-[#111214]">1. Общие положения</h4>
            <p className="mt-1.5">
              Настоящая Политика разработана агентством «{ORIENTIR_CONTACTS.brand}» (
              {ORIENTIR_CONTACTS.legalMeta}, регион: {ORIENTIR_CONTACTS.region}) в соответствии с
              Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных» и определяет
              порядок обработки и защиты персональных данных пользователей сайта.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#111214]">
              2. Цели и состав обрабатываемых данных
            </h4>
            <p className="mt-1.5">
              Оператор обрабатывает данные, предоставляемые субъектом добровольно через форму
              обратной связи: имя, контактный телефон, адрес электронной почты или идентификатор в
              мессенджере, название компании и описание задачи. Обработка осуществляется
              исключительно для подготовки сметы, коммерческого предложения и заключения договора
              B2B-услуг.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#111214]">
              3. Локализация баз данных в РФ (ч. 5 ст. 18 152-ФЗ)
            </h4>
            <p className="mt-1.5">
              Запись, систематизация, накопление и хранение персональных данных граждан Российской
              Федерации выполняются с использованием серверных мощностей, расположенных на
              территории Российской Федерации. Сайт не использует зарубежные CDN, Google Fonts,
              облачные 3D-серверы и иностранные трекеры.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#111214]">
              4. Рекламные сообщения и файлы Cookie (38-ФЗ)
            </h4>
            <p className="mt-1.5">
              Направление информационных и рекламных материалов допускается только при наличии
              отдельного добровольного согласия субъекта (ст. 18 Федерального закона № 38-ФЗ «О
              рекламе»). Аналитика Яндекс.Метрика активируется исключительно после явного клика
              «Принять все» в баннере Cookie.
            </p>
          </section>

          <section>
            <h4 className="font-semibold text-[#111214]">
              5. Порядок отзыва согласия и контакты
            </h4>
            <p className="mt-1.5">
              Вы вправе в любой момент запросить уточнение, блокирование или удаление своих данных,
              направив обращение на адрес{' '}
              <a
                href={ORIENTIR_CONTACTS.emailHref}
                className="font-medium text-[#1D4ED8] underline underline-offset-2"
              >
                {ORIENTIR_CONTACTS.email}
              </a>{' '}
              или позвонив по номеру {ORIENTIR_CONTACTS.phoneDisplay}.
            </p>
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
