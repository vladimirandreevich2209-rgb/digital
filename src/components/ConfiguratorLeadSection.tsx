import { ArrowUpRight, Check } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ORIENTIR_CONTACTS } from '../data/orientirData';
import { validateLeadPayload } from '../utils/leadValidation';
import {
  ChannelId,
  LegalEntityMode,
  recommendTariffConfig,
  SituationId,
} from '../utils/tariffConfigurator';

import { DIRECTION_CONTENT } from '../data/directionData';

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
      className="grid-obsidian border-t border-white/10 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="max-w-3xl">
          <p className="font-mono-tech text-xs font-medium text-sky-400">
            05 · Конфигуратор-терминал и старт проекта
          </p>
          <h2 className="heading-editorial mt-3 text-3xl font-extrabold text-white sm:text-5xl">
            Соберите конфигурацию под задачу и получите точный расчёт
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Engineering Configurator Terminal */}
          <div className="rounded-2xl border border-white/12 bg-[#14161B] p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono-tech text-xs text-zinc-400">
              <span>Конфигуратор бюджета и сроков</span>
              <span className="text-teal-400">{recommendation.standardLabel}</span>
            </div>

            {/* Step 1: Situation */}
            <div className="mt-6">
              <div className="font-mono-tech text-xs text-zinc-400">1. Текущая ситуация</div>
              <div className="mt-2.5 grid grid-cols-1 gap-2">
                {(
                  [
                    { id: 'no_site', label: 'Нужен быстрый запуск сайта и заявок с нуля' },
                    { id: 'has_site_risk', label: 'Есть сайт — нужен трафик и аудит 152-ФЗ' },
                    { id: 'losing_calls', label: 'Заявки есть, теряются звонки в отделе продаж' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSituation(item.id)}
                    className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                      situation === item.id
                        ? 'border-sky-400/60 bg-sky-500/15 text-white'
                        : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Modules / Channels */}
            <div className="mt-6">
              <div className="font-mono-tech text-xs text-zinc-400">
                2. Модули и каналы запуска
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CHANNEL_BUTTONS.map((btn) => {
                  const selected = channels.includes(btn.id);
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChannel(btn.id)}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        selected
                          ? 'border-teal-400/60 bg-teal-500/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {selected && <Check size={13} className="text-teal-400" />}
                      <span>{btn.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Legal Entity Mode */}
            <div className="mt-6">
              <div className="font-mono-tech text-xs text-zinc-400">
                3. Формат договора и бухгалтерии
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setLegalMode('ip_simple')}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    legalMode === 'ip_simple'
                      ? 'border-sky-400/60 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white'
                  }`}
                >
                  ИП / Быстрый старт
                </button>
                <button
                  type="button"
                  onClick={() => setLegalMode('ooo_edo')}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    legalMode === 'ooo_edo'
                      ? 'border-sky-400/60 bg-sky-500/15 text-white'
                      : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white'
                  }`}
                >
                  ООО · Безнал и ЭДО
                </button>
              </div>
            </div>

            {/* Real-time Output Card */}
            <div className="mt-7 rounded-xl border border-sky-400/30 bg-[#0B0D11] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="font-mono-tech text-[11px] text-sky-400">
                    Рекомендуемый контур
                  </div>
                  <div className="mt-1 font-display text-xl font-extrabold text-white">
                    {recommendation.tariffTitle}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-tech text-xl font-bold text-teal-400 tabular-nums">
                    {recommendation.budgetLabel}
                  </div>
                  <div className="font-mono-tech text-[11px] text-zinc-400">
                    {recommendation.timelineLabel}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                {recommendation.reason}
              </p>

              <button
                type="button"
                onClick={applyConfigToForm}
                className="mt-4 min-h-[42px] w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2 font-mono-tech text-xs font-semibold text-white transition-colors hover:border-sky-400/50 hover:bg-sky-500/15"
              >
                Перенести смету в заявку →
              </button>
            </div>
          </div>

          {/* Right Column: Clean 152-FZ Lead Form */}
          <form
            id="leadForm"
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#14161B] p-6 sm:p-8 lg:col-span-6"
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

            <div className="space-y-5">
              <div>
                <div className="font-mono-tech text-xs text-teal-400">
                  Локальный сервер РФ · Отклик за 1 час
                </div>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
                  Контакты для расчёта
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="leadName" className="block text-xs font-medium text-zinc-300">
                    Имя *
                  </label>
                  <input
                    id="leadName"
                    type="text"
                    required
                    placeholder="Алексей"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0B0D11] px-4 text-sm text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="leadContact" className="block text-xs font-medium text-zinc-300">
                    Телефон или Telegram *
                  </label>
                  <input
                    id="leadContact"
                    type="text"
                    required
                    placeholder="+7 (914) 000-00-00"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0B0D11] px-4 text-sm text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="leadCompany" className="block text-xs font-medium text-zinc-300">
                  Компания (необязательно)
                </label>
                <input
                  id="leadCompany"
                  type="text"
                  placeholder="ООО «ДальТехСервис»"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#0B0D11] px-4 text-sm text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="leadMessage" className="block text-xs font-medium text-zinc-300">
                  Комментарий или перенесённая смета
                </label>
                <textarea
                  id="leadMessage"
                  rows={3}
                  placeholder="Направление, город и ориентир по срокам..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0B0D11] p-4 text-sm text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              {/* Separate Unchecked 152-FZ Consents */}
              <div className="space-y-3 pt-1">
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-zinc-300">
                  <input
                    id="consentPd"
                    type="checkbox"
                    checked={consentPdn}
                    onChange={(e) => setConsentPdn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-sky-500"
                  />
                  <span>
                    Я даю согласие на обработку персональных данных в соответствии с{' '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="underline decoration-sky-400/60 underline-offset-2 hover:text-sky-300"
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
                    className="mt-0.5 h-4 w-4 shrink-0 accent-sky-500"
                  />
                  <span>
                    Согласен(на) на получение коммерческих и аналитических материалов (необязательно).
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {status.type !== 'idle' && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                    status.type === 'success'
                      ? 'border-teal-400/40 bg-teal-500/15 text-teal-200'
                      : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {status.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-pacific-cta inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
              >
                <span>{submitting ? 'Отправка...' : 'Отправить заявку'}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono-tech text-[11px] text-zinc-400">
                <span>{ORIENTIR_CONTACTS.legalMeta}</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
