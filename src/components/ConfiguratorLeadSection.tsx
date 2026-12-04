import { ArrowUpRight, Check } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { DIRECTION_CONTENT } from '../data/directionData';
import { ORIENTIR_CONTACTS } from '../data/orientirData';
import { validateLeadPayload } from '../utils/leadValidation';
import {
  ChannelId,
  LegalEntityMode,
  recommendTariffConfig,
  SituationId,
} from '../utils/tariffConfigurator';

interface ConfiguratorLeadSectionProps {
  externalNote: string;
  externalNoteNonce: number;
  presetDirection?: 'sites' | 'marketing' | null;
  presetNonce?: number;
  onOpenPrivacy: () => void;
}

const CHANNEL_BUTTONS: { id: ChannelId; label: string }[] = [
  { id: 'site', label: 'Сайт под 152-ФЗ' },
  { id: 'direct', label: 'Яндекс Директ' },
  { id: 'maps', label: '2ГИС / Карты' },
  { id: 'farpost', label: 'FarPost / Авито' },
  { id: 'calltracking', label: 'Коллтрекинг' },
  { id: 'bot', label: 'Telegram-бот' },
];

export function ConfiguratorLeadSection({
  externalNote,
  externalNoteNonce,
  presetDirection = null,
  presetNonce = 0,
  onOpenPrivacy,
}: ConfiguratorLeadSectionProps) {
  const [situation, setSituation] = useState<SituationId>('no_site');
  const [channels, setChannels] = useState<ChannelId[]>(['site', 'direct']);
  const [legalMode, setLegalMode] = useState<LegalEntityMode>('ip_simple');

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [consentPdn, setConsentPdn] = useState(false); // Unchecked by default (152-FZ)
  const [consentAds, setConsentAds] = useState(false); // Unchecked by default
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({
    type: 'idle',
    text: '',
  });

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

  const toggleChannel = (id: ChannelId) => {
    setChannels((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((item) => item !== id) : prev) : [...prev, id]
    );
  };

  const applyConfigToForm = () => {
    setMessage(recommendation.briefText);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: 'idle', text: '' });

    const validation = validateLeadPayload({
      name,
      contact,
      company,
      message: message || recommendation.briefText,
      website,
      consentPdn,
      consentMarketing: consentAds,
    });

    if (validation.isSpamHoneypot) {
      setStatus({
        type: 'success',
        text: 'Заявка принята. Мы свяжемся с вами в рабочее время по Приморскому краю.',
      });
      return;
    }

    if (!validation.valid) {
      const firstErr =
        validation.errors.consentPdn ||
        validation.errors.name ||
        validation.errors.contact ||
        'Проверьте корректность заполнения полей.';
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
          tasks: recommendation.formTasks,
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
          text: `Заявка${reqId} принята. Мы выйдем на связь в течение 1 рабочего часа.`,
        });
        setName('');
        setContact('');
        setCompany('');
        setMessage('');
        setConsentPdn(false);
        setConsentAds(false);
      } else {
        setStatus({
          type: 'error',
          text: data?.error || 'Не удалось отправить заявку. Проверьте заполнение полей.',
        });
      }
    } catch {
      setStatus({
        type: 'error',
        text: `Ошибка соединения с сервером. Позвоните ${ORIENTIR_CONTACTS.phoneDisplay}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="lead-form"
      className="grid-obsidian border-t border-white/12 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="max-w-3xl border-b border-white/12 pb-12">
          <p className="font-mono-tech text-xs tracking-[0.14em] text-zinc-400">
            [ 04 ]
          </p>
          <h2 className="heading-editorial mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Конфигуратор бюджета и старт проекта
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Minimalist Architectural Configurator */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/12 pb-4 font-mono-tech text-xs text-zinc-400">
                <span>Параметры сметы</span>
                <span className="text-zinc-200">{recommendation.standardLabel}</span>
              </div>

              {/* Step 1: Situation */}
              <div className="mt-7">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                  01 / Текущая ситуация
                </div>
                <div className="mt-3 divide-y divide-white/10 border-y border-white/10">
                  {(
                    [
                      { id: 'no_site', label: 'Нужен быстрый запуск сайта и заявок с нуля' },
                      { id: 'has_site_risk', label: 'Есть сайт — нужен трафик и аудит 152-ФЗ' },
                      { id: 'losing_calls', label: 'Заявки есть, теряются звонки в отделе продаж' },
                    ] as const
                  ).map((item) => {
                    const active = situation === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSituation(item.id)}
                        className={`flex min-h-[48px] w-full items-center justify-between py-3 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                            active ? 'bg-white' : 'bg-white/15'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Modules / Channels */}
              <div className="mt-7">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                  02 / Модули и каналы запуска
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CHANNEL_BUTTONS.map((btn) => {
                    const selected = channels.includes(btn.id);
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleChannel(btn.id)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                          selected
                            ? 'border-white bg-white text-[#111214]'
                            : 'border-white/15 bg-transparent text-zinc-400 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {selected && <Check size={13} className="text-[#111214]" />}
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Legal Entity Mode */}
              <div className="mt-7">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                  03 / Договор и бухгалтерия
                </div>
                <div className="mt-3 grid grid-cols-2 border border-white/15">
                  <button
                    type="button"
                    onClick={() => setLegalMode('ip_simple')}
                    className={`min-h-[44px] border-r border-white/15 px-3 py-2 text-xs font-semibold transition-colors ${
                      legalMode === 'ip_simple'
                        ? 'bg-white text-[#111214]'
                        : 'bg-transparent text-zinc-400 hover:text-white'
                    }`}
                  >
                    ИП / Быстрый старт
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalMode('ooo_edo')}
                    className={`min-h-[44px] px-3 py-2 text-xs font-semibold transition-colors ${
                      legalMode === 'ooo_edo'
                        ? 'bg-white text-[#111214]'
                        : 'bg-transparent text-zinc-400 hover:text-white'
                    }`}
                  >
                    ООО · Безнал и ЭДО
                  </button>
                </div>
              </div>
            </div>

            {/* Real-time Output Strip (1px divider, high contrast) */}
            <div className="mt-9 border-t border-white/25 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                    Рекомендуемый контур
                  </div>
                  <div className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-white">
                    {recommendation.tariffTitle}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {recommendation.budgetLabel}
                  </div>
                  <div className="font-mono-tech text-[11px] text-zinc-400">
                    {recommendation.timelineLabel}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                {recommendation.reason}
              </p>

              <button
                type="button"
                onClick={applyConfigToForm}
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-between border border-white/25 bg-transparent px-4 py-2 font-mono-tech text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-[#111214]"
              >
                <span>Перенести расчёт в заявку</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Column: Borderless Underline Inputs + 152-FZ Consents */}
          <form
            id="leadForm"
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col justify-between border-t border-white/12 pt-8 lg:col-span-6 lg:border-t-0 lg:border-l lg:border-white/12 lg:pl-12 lg:pt-0"
          >
            {/* Hidden Honeypot */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="hpWebsite">Ваш сайт</label>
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

            <div className="space-y-6">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-zinc-400">
                  Локальный сервер РФ · Отклик за 1 час
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-white">
                  Контакты для расчёта
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="leadName" className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                    Имя *
                  </label>
                  <input
                    id="leadName"
                    type="text"
                    required
                    placeholder="Алексей"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-none border-0 border-b border-white/20 bg-transparent px-0 py-3.5 text-sm text-white placeholder-zinc-500 transition-colors focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="leadContact" className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                    Телефон или Telegram *
                  </label>
                  <input
                    id="leadContact"
                    type="text"
                    required
                    placeholder="+7 (914) 000-00-00"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full rounded-none border-0 border-b border-white/20 bg-transparent px-0 py-3.5 text-sm text-white placeholder-zinc-500 transition-colors focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="leadCompany" className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                  Компания (необязательно)
                </label>
                <input
                  id="leadCompany"
                  type="text"
                  placeholder="ООО «ДальТехСервис»"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-none border-0 border-b border-white/20 bg-transparent px-0 py-3.5 text-sm text-white placeholder-zinc-500 transition-colors focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="leadMessage" className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                  Комментарий или перенесённая смета
                </label>
                <textarea
                  id="leadMessage"
                  rows={3}
                  placeholder="Направление, город и ориентир по срокам..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full resize-none rounded-none border-0 border-b border-white/20 bg-transparent px-0 py-3.5 text-sm text-white placeholder-zinc-500 transition-colors focus:border-white focus:outline-none"
                />
              </div>

              {/* Separate Unchecked 152-FZ Consents */}
              <div className="space-y-3 pt-2">
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-zinc-300">
                  <input
                    id="consentPd"
                    type="checkbox"
                    checked={consentPdn}
                    onChange={(e) => setConsentPdn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#2563EB]"
                  />
                  <span>
                    Я даю согласие на обработку персональных данных в соответствии с{' '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="underline decoration-white/40 underline-offset-2 hover:text-white"
                    >
                      Политикой обработки ПДн (152-ФЗ)
                    </button>
                    . *
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-zinc-400">
                  <input
                    id="consentAds"
                    type="checkbox"
                    checked={consentAds}
                    onChange={(e) => setConsentAds(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#2563EB]"
                  />
                  <span>
                    Согласен(на) на получение коммерческих и аналитических материалов (необязательно).
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              {status.type !== 'idle' && (
                <div
                  role="status"
                  className={`border px-4 py-3 text-xs font-medium ${
                    status.type === 'success'
                      ? 'border-white/30 bg-white/[0.06] text-white'
                      : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {status.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[54px] w-full items-center justify-between border border-white bg-white px-6 py-3.5 text-sm font-semibold text-[#111214] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white disabled:opacity-60"
              >
                <span>{submitting ? 'Отправка...' : 'Отправить заявку'}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>

              <div className="pt-1 font-mono-tech text-[11px] text-zinc-500">
                <span>{ORIENTIR_CONTACTS.legalMeta}</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
