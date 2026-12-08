import { ArrowUpRight, Check, Phone, Send, SlidersHorizontal, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';
import { DIRECTION_CONTENT } from '../data/directionData';
import {
  DIAGNOSTIC_BENEFITS,
  DIAGNOSTIC_SECTION_META,
} from '../data/servicesData';
import {
  PreferredContactChannel,
  validateLeadPayload,
} from '../utils/leadValidation';
import { emitConfiguratorReaction } from '../utils/overviewParticleEngine';
import {
  ChannelId,
  LegalEntityMode,
  recommendTariffConfig,
  SituationId,
} from '../utils/tariffConfigurator';
import { DirectionBackdropArt } from './DirectionBackdropArt';
import { KineticLabel } from './KineticLabel';

export type LegalDocTab = 'privacy' | 'consent' | 'marketing-consent';

interface ConfiguratorLeadSectionProps {
  selectedPackage?: string | null;
  onClearPackage?: () => void;
  externalNote: string;
  externalNoteNonce: number;
  presetDirection?: 'sites' | 'marketing' | null;
  presetNonce?: number;
  backdropDirection?: 'sites' | 'marketing' | null;
  onOpenPrivacy: (tab?: LegalDocTab) => void;
}

const DELIVERY_TABS: {
  id: PreferredContactChannel;
  label: string;
  placeholder: string;
}[] = [
  {
    id: 'telegram',
    label: 'Telegram',
    placeholder: '@username или +7 (914) 000-00-00',
  },
  {
    id: 'max',
    label: 'MAX',
    placeholder: 'Ник / номер в MAX (+7 914 ...)',
  },
  {
    id: 'call',
    label: 'Позвонить',
    placeholder: '+7 (914) 000-00-00',
  },
];

const CHANNEL_BUTTONS: { id: ChannelId; label: string }[] = [
  { id: 'site', label: 'Сайт под 152-ФЗ' },
  { id: 'direct', label: 'Яндекс Директ' },
  { id: 'maps', label: '2ГИС / Карты' },
  { id: 'farpost', label: 'FarPost / Авито' },
  { id: 'calltracking', label: 'Коллтрекинг' },
  { id: 'bot', label: 'Telegram-бот' },
];

export function ConfiguratorLeadSection({
  selectedPackage = null,
  onClearPackage,
  externalNote,
  externalNoteNonce,
  presetDirection = null,
  presetNonce = 0,
  backdropDirection = null,
  onOpenPrivacy,
}: ConfiguratorLeadSectionProps) {
  const [name, setName] = useState('');
  const [siteOr2gis, setSiteOr2gis] = useState('');
  const [contact, setContact] = useState('');
  const [preferredChannel, setPreferredChannel] =
    useState<PreferredContactChannel>('telegram');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [consentPdn, setConsentPdn] = useState(false); // Strictly unchecked by default (152-FZ)
  const [consentAds, setConsentAds] = useState(false); // Strictly unchecked by default (38-FZ)
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    text: string;
  }>({
    type: 'idle',
    text: '',
  });

  // Optional module budget configurator toggle (for presets coming from /#sites or /#marketing)
  const [showCalculator, setShowCalculator] = useState(false);
  const [situation, setSituation] = useState<SituationId>('no_site');
  const [channels, setChannels] = useState<ChannelId[]>(['site', 'direct']);
  const [legalMode, setLegalMode] = useState<LegalEntityMode>('ip_simple');

  useEffect(() => {
    if (externalNoteNonce > 0 && externalNote) {
      setMessage(externalNote);
    }
  }, [externalNote, externalNoteNonce]);

  useEffect(() => {
    if (presetNonce > 0 && presetDirection) {
      const cfg = DIRECTION_CONTENT[presetDirection];
      setChannels(cfg.presetChannels);
      setSituation(cfg.presetSituation);
      setShowCalculator(true);
    }
  }, [presetDirection, presetNonce]);

  const recommendation = useMemo(
    () =>
      recommendTariffConfig({
        situation,
        channels,
        legalMode,
      }),
    [situation, channels, legalMode]
  );

  const cfgNonceRef = useRef(0);
  const cfgMountedRef = useRef(false);

  useEffect(() => {
    if (!cfgMountedRef.current) {
      cfgMountedRef.current = true;
      return;
    }
    const mktCount = channels.filter(
      (c) => c === 'direct' || c === 'maps' || c === 'farpost' || c === 'calltracking'
    ).length;
    const share = channels.length > 0 ? mktCount / channels.length : 0.5;
    cfgNonceRef.current += 1;
    emitConfiguratorReaction(channels.length, share, cfgNonceRef.current);
  }, [channels, situation, legalMode, showCalculator]);

  const toggleChannel = (id: ChannelId) => {
    setChannels((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const activeTabMeta =
    DELIVERY_TABS.find((t) => t.id === preferredChannel) ?? DELIVERY_TABS[0];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: 'idle', text: '' });

    const contextLines = [
      selectedPackage ? `Формат / пакет: ${selectedPackage}` : '',
      siteOr2gis.trim() ? `Сайт / 2ГИС: ${siteOr2gis.trim()}` : '',
      `Способ связи для видеоразбора: ${activeTabMeta.label}`,
      message.trim(),
    ].filter(Boolean);

    const validation = validateLeadPayload({
      name,
      contact,
      company: siteOr2gis,
      message: contextLines.join(' | '),
      preferredChannel,
      website,
      consentPdn,
      consentMarketing: consentAds,
    });

    if (validation.isSpamHoneypot) {
      setStatus({
        type: 'success',
        text: 'Заявка на видеоразбор принята. Отвечу лично в рабочее время (UTC+10).',
      });
      return;
    }

    if (!validation.valid) {
      const firstErr =
        validation.errors.name ||
        validation.errors.contact ||
        validation.errors.consentPdn ||
        'Проверьте корректность заполнения обязательных полей.';
      setStatus({ type: 'error', text: firstErr });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('./send.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: validation.sanitized.name,
          company: validation.sanitized.company,
          contact: validation.sanitized.contact,
          message: validation.sanitized.message,
          tasks: [
            `Видеоразбор (${activeTabMeta.label})`,
            ...(selectedPackage ? [selectedPackage] : []),
            ...(showCalculator ? recommendation.formTasks : []),
          ],
          website,
          consent_pd: true,
          consent_ads: validation.sanitized.consentMarketing,
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.ok) {
        const reqId = data.id ? ` #${data.id}` : '';
        setStatus({
          type: 'success',
          text: `Заявка${reqId} на 10-минутный видеоразбор принята! Направим разбор в ${activeTabMeta.label} в течение рабочего дня (UTC+10).`,
        });
        setName('');
        setSiteOr2gis('');
        setContact('');
        setMessage('');
        setConsentPdn(false);
        setConsentAds(false);
        onClearPackage?.();
      } else {
        setStatus({
          type: 'error',
          text: data?.error || 'Не удалось отправить заявку. Проверьте заполнение полей.',
        });
      }
    } catch {
      setStatus({
        type: 'error',
        text: `Ошибка соединения с сервером. Свяжитесь напрямую: ${ORIENTIR_CONTACTS.phoneDisplay}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="lead-form"
      aria-labelledby="diagnostic-section-heading"
      className="pulse-stone-surface relative overflow-hidden border-t border-black/12 pt-20 pb-10 text-[#111214] sm:pt-24 sm:pb-12"
    >
      {backdropDirection ? (
        <DirectionBackdropArt direction={backdropDirection} variant="lead" />
      ) : (
        <div
          data-overview-anchor="lead"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[860px] select-none"
        />
      )}
      <div className="relative z-[2] mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Free 10-min Video Audit Value Proposition */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-xs">
                <span className="font-semibold tracking-[0.14em] text-[#2563EB]">
                  {DIAGNOSTIC_SECTION_META.kicker}
                </span>
                <span className="text-black/25" aria-hidden="true">
                  /
                </span>
                <span
                  data-testid="local-marker-region"
                  className="text-[#555861]"
                >
                  {ORIENTIR_CONTACTS.region}
                </span>
              </div>

              <h2
                id="diagnostic-section-heading"
                className="heading-editorial mt-5 text-3xl font-extrabold tracking-tight text-[#111214] sm:text-5xl"
              >
                {DIAGNOSTIC_SECTION_META.title}
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#42454E] sm:text-base">
                {DIAGNOSTIC_SECTION_META.subtitle}
              </p>

              <ul className="mt-8 divide-y divide-black/12 border-y border-black/12">
                {DIAGNOSTIC_BENEFITS.map((item, idx) => (
                  <li key={item.id} className="flex items-start gap-4 py-5">
                    <span className="font-mono-tech text-xs font-bold text-[#2563EB] tabular-nums pt-0.5">
                      0{idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-[#111214]">
                      <strong className="font-bold">{item.title}</strong>{' '}
                      <span className="text-[#42454E]">{item.description}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Channels Bar + Optional Budget Configurator Switch */}
            <div className="mt-10 space-y-5">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#555861]">
                  Прямая связь без ожидания (РФ · UTC+10)
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <a
                    href={ORIENTIR_CONTACTS.telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-black/20 bg-white/70 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#111214] hover:bg-[#111214] hover:text-white"
                  >
                    <Send size={13} aria-hidden="true" />
                    <span>Telegram</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <a
                    href={ORIENTIR_CONTACTS.maxHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-black/20 bg-white/70 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#111214] hover:bg-[#111214] hover:text-white"
                  >
                    <span>MAX</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <a
                    href={ORIENTIR_CONTACTS.phoneHref}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-black/20 bg-white/70 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                  >
                    <Phone size={13} aria-hidden="true" />
                    <span>Позвонить</span>
                  </a>
                </div>
              </div>

              <div className="border-t border-black/10 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCalculator((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-2 font-mono-tech text-xs font-medium text-[#555861] underline decoration-black/25 underline-offset-4 transition-colors hover:text-[#111214] cursor-pointer"
                >
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  <span>
                    {showCalculator
                      ? 'Скрыть калькулятор модулей'
                      : 'Дополнительно: собрать смету по модулям и ЭДО'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: High-Contrast Diagnostic Form Card */}
          <div className="lg:col-span-6">
            <form
              id="leadForm"
              onSubmit={handleSubmit}
              noValidate
              className="border border-black/15 bg-white p-6 shadow-[0_24px_54px_-28px_rgba(17,18,20,0.2)] sm:p-10"
            >
              {/* Hidden Honeypot */}
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="hpWebsite">Ваш сайт (служебное поле)</label>
                <input
                  id="hpWebsite"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#555861]">
                  Заявка на видеоразбор · 152-ФЗ РФ
                </span>
                <span className="font-mono-tech text-[11px] font-semibold text-[#111214]">
                  {ORIENTIR_CONTACTS.legalEntity}
                </span>
              </div>

              {selectedPackage && (
                <div
                  data-testid="selected-package-banner"
                  className="mt-5 flex items-center justify-between gap-3 border border-[#2563EB]/30 bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#111214]"
                >
                  <span>
                    Выбран формат:{' '}
                    <strong className="font-semibold">{selectedPackage}</strong>
                  </span>
                  {onClearPackage && (
                    <button
                      type="button"
                      onClick={onClearPackage}
                      aria-label="Сбросить выбранный формат"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#555861] hover:text-[#111214] cursor-pointer"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="leadName"
                    className="block font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]"
                  >
                    Ваше имя *
                  </label>
                  <input
                    id="leadName"
                    type="text"
                    required
                    placeholder="Например, Алексей"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 min-h-[48px] w-full border border-black/18 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="leadCompany"
                    className="block font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]"
                  >
                    Ссылка на сайт или название в 2ГИС
                  </label>
                  <input
                    id="leadCompany"
                    type="text"
                    placeholder="https://... или название компании и город"
                    value={siteOr2gis}
                    onChange={(e) => setSiteOr2gis(e.target.value)}
                    className="mt-2 min-h-[48px] w-full border border-black/18 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Preferred Delivery Tabs: Telegram | MAX | Позвонить */}
                <div>
                  <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]">
                    Куда прислать разбор
                  </div>
                  <div
                    role="tablist"
                    aria-label="Куда прислать разбор"
                    className="mt-2 grid grid-cols-3 border border-black/18 bg-[#FAF9F6]"
                  >
                    {DELIVERY_TABS.map((tab) => {
                      const active = preferredChannel === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          data-testid={`channel-tab-${tab.id}`}
                          onClick={() => setPreferredChannel(tab.id)}
                          className={`min-h-[44px] border-r border-black/15 px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors last:border-r-0 cursor-pointer ${
                            active
                              ? 'bg-[#111214] text-white'
                              : 'bg-transparent text-[#555861] hover:text-[#111214]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="leadContact"
                    className="block font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]"
                  >
                    Телефон или ник в Telegram / MAX *
                  </label>
                  <input
                    id="leadContact"
                    type="text"
                    required
                    placeholder={activeTabMeta.placeholder}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="mt-2 min-h-[48px] w-full border border-black/18 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                {(message.length > 0 || showCalculator) && (
                  <div>
                    <label
                      htmlFor="leadMessage"
                      className="block font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]"
                    >
                      Комментарий к задаче
                    </label>
                    <textarea
                      id="leadMessage"
                      rows={2}
                      placeholder="Направление, город и приоритетные задачи..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-2 w-full resize-none border border-black/18 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                {showCalculator && (
                  <div className="space-y-4 border border-black/12 bg-[#F6F4ED] p-4">
                    <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#555861]">
                      <span>МОДУЛЬНЫЙ КОНФИГУРАТОР</span>
                      <span className="font-semibold text-[#111214] tabular-nums">
                        {recommendation.budgetLabel} · {recommendation.timelineLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {CHANNEL_BUTTONS.map((btn) => {
                        const selected = channels.includes(btn.id);
                        return (
                          <button
                            key={btn.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleChannel(btn.id)}
                            className={`inline-flex min-h-[36px] items-center gap-1 border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                              selected
                                ? 'border-[#111214] bg-[#111214] text-white'
                                : 'border-black/15 bg-white text-[#555861] hover:text-[#111214]'
                            }`}
                          >
                            {selected && <Check size={11} aria-hidden="true" />}
                            <span>{btn.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 border border-black/15 bg-white">
                      <button
                        type="button"
                        onClick={() => setLegalMode('ip_simple')}
                        className={`min-h-[38px] border-r border-black/15 px-2 text-[11px] font-semibold ${
                          legalMode === 'ip_simple'
                            ? 'bg-[#111214] text-white'
                            : 'text-[#555861]'
                        }`}
                      >
                        ИП / Быстрый старт
                      </button>
                      <button
                        type="button"
                        onClick={() => setLegalMode('ooo_edo')}
                        className={`min-h-[38px] px-2 text-[11px] font-semibold ${
                          legalMode === 'ooo_edo'
                            ? 'bg-[#111214] text-white'
                            : 'text-[#555861]'
                        }`}
                      >
                        ООО · Безнал и ЭДО
                      </button>
                    </div>
                  </div>
                )}

                {/* Two Strictly Unchecked-by-Default 152-FZ / 38-FZ Checkboxes */}
                <div className="space-y-3 border-t border-black/10 pt-4">
                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#111214]">
                    <input
                      id="consentPd"
                      type="checkbox"
                      checked={consentPdn}
                      onChange={(e) => setConsentPdn(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#2563EB]"
                    />
                    <span>
                      Я даю согласие на обработку моих персональных данных в соответствии с{' '}
                      <a
                        href="/privacy"
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenPrivacy('privacy');
                        }}
                        className="font-medium text-[#2563EB] underline underline-offset-2 hover:text-[#111214]"
                      >
                        Политикой обработки персональных данных
                      </a>{' '}
                      и{' '}
                      <a
                        href="/consent"
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenPrivacy('consent');
                        }}
                        className="font-medium text-[#2563EB] underline underline-offset-2 hover:text-[#111214]"
                      >
                        Согласием на обработку ПДн
                      </a>
                      .
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#555861]">
                    <input
                      id="consentAds"
                      type="checkbox"
                      checked={consentAds}
                      onChange={(e) => setConsentAds(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#2563EB]"
                    />
                    <span>
                      Я даю согласие на получение информационных и рекламных сообщений (можно отозвать в любой момент).
                    </span>
                  </label>
                </div>
              </div>

              <div className="mt-7 space-y-3">
                {status.type !== 'idle' && (
                  <div
                    role="status"
                    data-testid="lead-form-status"
                    className={`border px-4 py-3 text-xs font-medium leading-relaxed ${
                      status.type === 'success'
                        ? 'border-emerald-700/30 bg-emerald-50 text-emerald-950'
                        : 'border-rose-700/35 bg-rose-50 text-rose-950'
                    }`}
                  >
                    {status.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="lead-submit-btn"
                  className="group btn-pacific-cta btn-pulse-aura flex min-h-[54px] w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <KineticLabel>
                    {submitting ? 'Отправка заявки...' : DIAGNOSTIC_SECTION_META.submitLabel}
                  </KineticLabel>
                </button>

                <p className="text-center font-mono-tech text-[11px] text-[#555861]">
                  {DIAGNOSTIC_SECTION_META.responseCaption}
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
