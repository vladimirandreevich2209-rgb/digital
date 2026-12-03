import React, { useEffect, useState } from 'react';
import { AGENCY_CONTACTS } from '../data/agencyData';
import {
  LeadValidationErrors,
  validateLeadPayload,
} from '../utils/leadValidation';
import {
  ArrowRightIcon,
  CheckIcon,
  MailIcon,
  MaxMessengerIcon,
  PhoneIcon,
  ShieldLockIcon,
  TelegramIcon,
  VkIcon,
} from './Icons';

interface LeadFormSectionProps {
  message: string;
  onMessageChange: (value: string) => void;
  resetSuccessNonce: number;
  onOpenPrivacyPolicy: () => void;
}

export const LeadFormSection: React.FC<LeadFormSectionProps> = ({
  message,
  onMessageChange,
  resetSuccessNonce,
  onOpenPrivacyPolicy,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot trap

  // Strictly TWO separate checkboxes, BOTH unchecked by default (152-FZ)
  const [consentPdn, setConsentPdn] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);

  const [errors, setErrors] = useState<LeadValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  useEffect(() => {
    if (resetSuccessNonce > 0) {
      setSubmittedLeadId(null);
    }
  }, [resetSuccessNonce]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    const check = validateLeadPayload({
      name,
      contact,
      company,
      message,
      website,
      consentPdn,
      consentMarketing,
    });

    if (check.isSpamHoneypot) {
      // Silent neutral response for bots
      setSubmittedLeadId('REQ-OK');
      return;
    }

    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: check.sanitized.name,
          contact: check.sanitized.contact,
          company: check.sanitized.company,
          message: check.sanitized.message,
          website,
          consentPdn,
          consentMarketing,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        leadId?: string;
        errors?: LeadValidationErrors;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setErrors(
          data.errors ?? {
            form: data.error ?? 'Не удалось отправить заявку. Проверьте заполненные поля.',
          }
        );
        return;
      }

      setSubmittedLeadId(data.leadId ?? 'KNT-2026');
      setName('');
      setContact('');
      setCompany('');
      onMessageChange('');
      setConsentPdn(false);
      setConsentMarketing(false);
    } catch {
      setErrors({
        form: 'Сбой соединения с сервером. Свяжитесь с нами по телефону или через Telegram.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="lead-form" className="scroll-mt-16 border-b border-[#E4E7EC] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left column: Allowed channels & legal entity details */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#1D4ED8]">Прямой контакт</p>
              <h2 className="heading-tight mt-2 text-3xl sm:text-4xl font-bold text-[#0B0D12]">
                Обсудим ваш проект на уровне архитектуры
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#525866]">
                Отвечаем в течение рабочего дня по Москве. На первую встречу выходят партнёр по
                стратегии и ведущий технический архитектор без менеджеров-посредников.
              </p>

              <div className="mt-8 space-y-3 border-t border-[#E4E7EC] pt-6">
                <a
                  href={AGENCY_CONTACTS.phoneHref}
                  className="flex min-h-[44px] items-center gap-3 text-sm font-medium text-[#0B0D12] hover:text-[#1D4ED8]"
                >
                  <PhoneIcon className="w-4 h-4 text-[#525866]" />
                  <span className="tabular-nums">{AGENCY_CONTACTS.phoneDisplay}</span>
                </a>

                <a
                  href={AGENCY_CONTACTS.emailHref}
                  className="flex min-h-[44px] items-center gap-3 text-sm font-medium text-[#0B0D12] hover:text-[#1D4ED8]"
                >
                  <MailIcon className="w-4 h-4 text-[#525866]" />
                  <span>{AGENCY_CONTACTS.email}</span>
                </a>
              </div>

              {/* Strictly allowed messengers: Telegram, ВКонтакте, MAX */}
              <div className="mt-6">
                <div className="text-xs text-[#525866]">Мессенджеры для быстрой связи</div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <a
                    href={AGENCY_CONTACTS.telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E4E7EC] bg-[#FAFAFB] px-4 py-2 text-xs font-medium text-[#0B0D12] whitespace-nowrap transition-colors hover:border-[#0B0D12]"
                  >
                    <TelegramIcon className="w-4 h-4 text-[#1D4ED8]" />
                    <span>Telegram</span>
                  </a>

                  <a
                    href={AGENCY_CONTACTS.vkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E4E7EC] bg-[#FAFAFB] px-4 py-2 text-xs font-medium text-[#0B0D12] whitespace-nowrap transition-colors hover:border-[#0B0D12]"
                  >
                    <VkIcon className="w-4 h-4 text-[#1D4ED8]" />
                    <span>ВКонтакте</span>
                  </a>

                  <a
                    href={AGENCY_CONTACTS.maxHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#E4E7EC] bg-[#FAFAFB] px-4 py-2 text-xs font-medium text-[#0B0D12] whitespace-nowrap transition-colors hover:border-[#0B0D12]"
                  >
                    <MaxMessengerIcon className="w-4 h-4 text-[#1D4ED8]" />
                    <span>MAX</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-10 rounded-lg border border-[#E4E7EC] bg-[#FAFAFB] p-5 text-xs leading-relaxed text-[#525866]">
              <div className="font-semibold text-[#0B0D12]">{AGENCY_CONTACTS.legalName}</div>
              <div className="tabular-nums mt-1">
                {AGENCY_CONTACTS.inn} · {AGENCY_CONTACTS.ogrn}
              </div>
              <div className="mt-1">{AGENCY_CONTACTS.address}</div>
            </div>
          </div>

          {/* Right column: 152-FZ Compliant Lead Form */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#E4E7EC] bg-[#FAFAFB] p-6 sm:p-8">
              {submittedLeadId ? (
                <div
                  data-testid="lead-success"
                  className="rounded-md border border-[#1D4ED8]/25 bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#1D4ED8]">
                    <CheckIcon className="w-5 h-5" />
                    <span>Заявка зарегистрирована</span>
                  </div>
                  <h3 className="heading-tight mt-3 text-2xl font-bold text-[#0B0D12]">
                    Спасибо за обращение
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                    Номер обращения в защищённом шлюзе:{' '}
                    <span className="tabular-nums font-semibold text-[#0B0D12]">
                      {submittedLeadId}
                    </span>
                    . Мы проверим контекст и свяжемся с вами в рабочее время.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedLeadId(null)}
                    className="mt-6 inline-flex min-h-[42px] items-center rounded-md border border-[#E4E7EC] bg-[#FAFAFB] px-4 py-2 text-sm font-medium text-[#0B0D12] hover:border-[#0B0D12] cursor-pointer"
                  >
                    Отправить ещё один запрос
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Honeypot anti-spam trap */}
                  <div className="hp-field" aria-hidden="true">
                    <label htmlFor="lead-website">Сайт</label>
                    <input
                      id="lead-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="lead-name"
                        className="block text-xs font-medium text-[#0B0D12]"
                      >
                        Имя и фамилия *
                      </label>
                      <input
                        id="lead-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Алексей Смирнов"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0B0D12] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-[#1D4ED8] ${
                          errors.name ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                        }`}
                      />
                      {errors.name && (
                        <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lead-contact"
                        className="block text-xs font-medium text-[#0B0D12]"
                      >
                        Телефон, Email или @telegram *
                      </label>
                      <input
                        id="lead-contact"
                        name="contact"
                        type="text"
                        required
                        placeholder="+7 (916) 000-00-00 или name@company.ru"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        aria-invalid={Boolean(errors.contact)}
                        className={`mt-1.5 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0B0D12] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-[#1D4ED8] ${
                          errors.contact ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                        }`}
                      />
                      {errors.contact && (
                        <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                          {errors.contact}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-company"
                      className="block text-xs font-medium text-[#0B0D12]"
                    >
                      Компания и отрасль
                    </label>
                    <input
                      id="lead-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      placeholder="ООО «ТехноПром», промышленное оборудование"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B0D12] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-message"
                      className="block text-xs font-medium text-[#0B0D12]"
                    >
                      Кратко о задаче и сроках
                    </label>
                    <textarea
                      id="lead-message"
                      name="message"
                      rows={4}
                      placeholder="Опишите продукт, целевые метрики или перенесите расчёт из калькулятора выше."
                      value={message}
                      onChange={(e) => onMessageChange(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0B0D12] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-[#1D4ED8]"
                    />
                  </div>

                  {/* Strictly TWO separate unchecked checkboxes below form (152-FZ) */}
                  <div className="space-y-3 border-t border-[#E4E7EC] pt-4">
                    <div>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          id="consent-pdn"
                          name="consentPdn"
                          type="checkbox"
                          checked={consentPdn}
                          onChange={(e) => setConsentPdn(e.target.checked)}
                          aria-invalid={Boolean(errors.consentPdn)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#94A3B8] text-[#1D4ED8] focus:ring-[#1D4ED8] cursor-pointer"
                        />
                        <span className="text-xs leading-relaxed text-[#0B0D12]">
                          Я даю согласие на обработку моих персональных данных в соответствии с{' '}
                          <button
                            type="button"
                            onClick={onOpenPrivacyPolicy}
                            className="font-semibold text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF] cursor-pointer"
                          >
                            Политикой обработки персональных данных (152-ФЗ)
                          </button>
                          . *
                        </span>
                      </label>
                      {errors.consentPdn && (
                        <p role="alert" className="mt-1.5 pl-7 text-xs text-[#DC2626]">
                          {errors.consentPdn}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          id="consent-marketing"
                          name="consentMarketing"
                          type="checkbox"
                          checked={consentMarketing}
                          onChange={(e) => setConsentMarketing(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#94A3B8] text-[#1D4ED8] focus:ring-[#1D4ED8] cursor-pointer"
                        />
                        <span className="text-xs leading-relaxed text-[#525866]">
                          Я согласен(на) на получение информационных, аналитических и рекламных
                          материалов от {AGENCY_CONTACTS.legalName} (необязательно).
                        </span>
                      </label>
                    </div>
                  </div>

                  {errors.form && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]"
                    >
                      {errors.form}
                    </div>
                  )}

                  <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-xs text-[#525866]">
                      <ShieldLockIcon className="w-4 h-4 shrink-0 text-[#1D4ED8]" />
                      <span>Передача по TLS, хранение строго в РФ</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1E40AF] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
                    >
                      <span>{submitting ? 'Отправка...' : 'Отправить заявку'}</span>
                      <ArrowRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
