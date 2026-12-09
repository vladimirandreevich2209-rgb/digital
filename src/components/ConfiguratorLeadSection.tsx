import {
  ArrowUpRight,
  Calculator,
  Check,
  ChevronDown,
  Copy,
  FileDown,
  FileText,
  Phone,
  Send,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import expertPortraitImg from '../assets/images/expert_lead_portrait_1796732595301.jpg';
import { DIRECTION_CONTENT } from '../data/directionData';
import {
  DIAGNOSTIC_EXPERT,
  GROWTH_MAP_ARTIFACTS,
  ORIENTIR_CONTACTS,
  PDF_PRESENTATION_FILENAME,
  PDF_PRESENTATION_URL,
} from '../data/orientirData';
import {
  DIAGNOSTIC_BENEFITS,
  DIAGNOSTIC_SECTION_META,
} from '../data/servicesData';
import {
  buildDiagnosticBriefData,
  DIAGNOSTIC_GOAL_OPTIONS,
  DiagnosticGoalBranch,
  getDiagnosticGoalOption,
} from '../utils/diagnosticOffer';
import {
  PreferredContactChannel,
  validateLeadPayload,
} from '../utils/leadValidation';
import { emitConfiguratorReaction } from '../utils/overviewParticleEngine';
import { estimateRevenueLeak, formatRubAmount } from '../utils/revenueLeakMath';
import {
  ChannelId,
  LegalEntityMode,
  recommendTariffConfig,
  SituationId,
} from '../utils/tariffConfigurator';
import { DirectionBackdropArt } from './DirectionBackdropArt';
import { GrowthMapSampleModal } from './GrowthMapSampleModal';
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
  const [competitors, setCompetitors] = useState('');
  const [goalBranch, setGoalBranch] = useState<DiagnosticGoalBranch>('rework');
  const [contact, setContact] = useState('');
  const [preferredChannel, setPreferredChannel] =
    useState<PreferredContactChannel>('telegram');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [consentPdn, setConsentPdn] = useState(false); // Strictly unchecked by default (152-FZ)
  const [consentAds, setConsentAds] = useState(false); // Strictly unchecked by default (38-FZ)
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error' | 'fallback';
    text: string;
  }>({
    type: 'idle',
    text: '',
  });
  const [fallbackBrief, setFallbackBrief] = useState('');
  const [briefCopied, setBriefCopied] = useState(false);

  // Expert Growth Map preview, specimen modal & portrait fallback flag
  const [showAuditPreview, setShowAuditPreview] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  // Interactive revenue-leak estimator (instant pre-form value hook)
  const [showLeakEstimator, setShowLeakEstimator] = useState(false);
  const [monthlyLeads, setMonthlyLeads] = useState(45);
  const [avgDealCheck, setAvgDealCheck] = useState(35_000);
  const [missedCallRatePct, setMissedCallRatePct] = useState(28);
  const [mobileLoadSec, setMobileLoadSec] = useState(3.2);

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
      setGoalBranch(presetDirection === 'marketing' ? 'marketing' : 'new_site');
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

  const leakEstimate = useMemo(
    () =>
      estimateRevenueLeak({
        monthlyLeads,
        avgDealCheck,
        missedCallRatePct,
        mobileLoadSec,
      }),
    [monthlyLeads, avgDealCheck, missedCallRatePct, mobileLoadSec]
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

  const activeGoalMeta = useMemo(
    () => getDiagnosticGoalOption(goalBranch),
    [goalBranch]
  );

  const handleSelectGoalBranch = (branch: DiagnosticGoalBranch) => {
    setGoalBranch(branch);
    const option = getDiagnosticGoalOption(branch);
    cfgNonceRef.current += 1;
    emitConfiguratorReaction(channels.length, option.recommendedSphereShare, cfgNonceRef.current);
  };

  const handleApplyLeakToForm = () => {
    setMessage((prev) => {
      const cleaned = prev
        .split('\n')
        .filter((line) => !line.startsWith('Расчёт потерь выручки:'))
        .join('\n')
        .trim();
      return cleaned ? `${cleaned}\n${leakEstimate.summaryText}` : leakEstimate.summaryText;
    });
    cfgNonceRef.current += 1;
    emitConfiguratorReaction(channels.length, 0.72, cfgNonceRef.current);
    document.getElementById('leadName')?.focus({ preventScroll: true });
  };

  const handleCopyBrief = async () => {
    if (!fallbackBrief) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fallbackBrief);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = fallbackBrief;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore
      }
      document.body.removeChild(ta);
    }
    setBriefCopied(true);
    window.setTimeout(() => setBriefCopied(false), 2000);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: 'idle', text: '' });
    setFallbackBrief('');
    setBriefCopied(false);

    const briefData = buildDiagnosticBriefData({
      name,
      contact,
      siteOr2gis,
      competitors,
      goalBranch,
      preferredChannelLabel: activeTabMeta.label,
      preferredChannelId: preferredChannel,
      selectedPackage,
      calculatorSummary: showCalculator
        ? `${recommendation.budgetLabel} (${recommendation.formTasks.join(', ')})`
        : null,
      message,
    });

    const validation = validateLeadPayload({
      name,
      contact,
      company: siteOr2gis,
      message: briefData.contextLines.join(' | '),
      preferredChannel,
      website,
      consentPdn,
      consentMarketing: consentAds,
    });

    if (validation.isSpamHoneypot) {
      setStatus({
        type: 'success',
        text: 'Заявка на карту роста принята. Отвечу лично в рабочее время (UTC+10).',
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

    const builtBrief = briefData.formattedBrief;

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
            ...briefData.tasks,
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
          text: `Заявка${reqId} принята! Подготовим экспресс-карту роста по вашему сайту и конкурентам и отправим в ${activeTabMeta.label} за 1 рабочий день (UTC+10).`,
        });
        setName('');
        setSiteOr2gis('');
        setCompetitors('');
        setContact('');
        setMessage('');
        setConsentPdn(false);
        setConsentAds(false);
        onClearPackage?.();
      } else if (
        response.status === 404 ||
        response.status === 405 ||
        response.status === 501 ||
        !data
      ) {
        setFallbackBrief(builtBrief);
        setStatus({
          type: 'fallback',
          text: 'Прямой серверный шлюз недоступен на текущем статическом домене — отправьте готовый бриф в мессенджер в 1 клик или скопируйте:',
        });
      } else {
        setStatus({
          type: 'error',
          text: data?.error || 'Не удалось отправить заявку. Проверьте заполнение полей.',
        });
      }
    } catch {
      setFallbackBrief(builtBrief);
      setStatus({
        type: 'fallback',
        text: 'Серверный шлюз недоступен — отправьте готовый бриф напрямую в Telegram / MAX или скопируйте текст:',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={backdropDirection === 'sites' ? 'pulse-sites-surface' : backdropDirection === 'marketing' ? 'pulse-marketing-surface' : 'pulse-dark-surface'}>
      <section
        id="lead-form"
        aria-labelledby="diagnostic-section-heading"
        className="pulse-stone-surface relative scroll-mt-20 overflow-hidden rounded-t-[28px] border-t border-white/60 pt-20 pb-10 text-[#111214] shadow-[0_-24px_60px_rgba(0,0,0,0.38)] sm:rounded-t-[40px] sm:pt-24 sm:pb-12"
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
              {/* Expert Attribution + Interactive Growth Map Specimen */}
              <div
                data-testid="diagnostic-expert-card"
                className="stone-sculpted-card mt-7 rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-black/15 bg-[#111214]">
                    {!portraitFailed ? (
                      <img
                        src={expertPortraitImg}
                        alt={DIAGNOSTIC_EXPERT.name}
                        width={112}
                        height={112}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-sm font-extrabold text-white">
                        ВА
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-sm font-extrabold text-[#111214]">
                      {DIAGNOSTIC_EXPERT.name}
                    </div>
                    <div className="font-mono-tech text-[11px] text-[#555861]">
                      {DIAGNOSTIC_EXPERT.role} · {DIAGNOSTIC_EXPERT.regionLine}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#42454E]">
                      {DIAGNOSTIC_EXPERT.note}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 border-t border-black/10 pt-3">
                  <button
                    type="button"
                    aria-expanded={showAuditPreview}
                    data-testid="toggle-audit-preview"
                    onClick={() => setShowAuditPreview((prev) => !prev)}
                    className="flex min-h-[36px] w-full items-center justify-between gap-3 text-left font-mono-tech text-xs font-semibold text-[#111214] transition-colors hover:text-[#2563EB] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileText size={13} className="text-[#2563EB]" aria-hidden="true" />
                      <span>Пример Карты роста (что получите за 24 часа)</span>
                    </span>
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      className={`shrink-0 transition-transform duration-200 ${
                        showAuditPreview ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showAuditPreview && (
                    <div
                      data-testid="audit-preview-drawer"
                      className="mt-3 grid grid-cols-1 gap-4 border-t border-black/10 pt-3.5 sm:grid-cols-12 sm:items-start"
                    >
                      <button
                        type="button"
                        data-testid="open-growth-map-sample"
                        onClick={() => setShowSampleModal(true)}
                        className="group relative block overflow-hidden border border-black/18 bg-[#FBF9F4] p-3 text-left transition-colors hover:border-[#2563EB] sm:col-span-5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between border-b border-black/10 pb-1.5">
                          <span className="font-mono-tech text-[9px] font-bold tracking-[0.08em] text-[#111214]">
                            КАРТА РОСТА · ПУЛЬС
                          </span>
                          <span className="font-mono-tech text-[9px] text-[#2563EB]">
                            1 СТР.
                          </span>
                        </div>
                        <div className="mt-2 space-y-1.5">
                          <div className="flex items-center justify-between text-[9px] font-mono-tech text-[#555861]">
                            <span>Ваш сайт</span>
                            <span className="text-rose-700 font-bold">3.4 с · 152-ФЗ</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#ECEAE2]">
                            <div className="h-full w-[30%] bg-rose-500" />
                          </div>
                          <div className="flex items-center justify-between text-[9px] font-mono-tech text-[#555861]">
                            <span>Конкурент</span>
                            <span className="text-[#111214] font-bold">0.9 с · ТОП-2</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#ECEAE2]">
                            <div className="h-full w-[82%] bg-sky-500" />
                          </div>
                          <div className="flex items-center justify-between text-[9px] font-mono-tech text-[#555861]">
                            <span>План ПУЛЬС</span>
                            <span className="text-teal-700 font-bold">0.28 с · Смета</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#ECEAE2]">
                            <div className="h-full w-[96%] bg-teal-600" />
                          </div>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between border-t border-black/10 pt-2 font-mono-tech text-[10px] font-semibold text-[#2563EB] group-hover:underline">
                          <span>Открыть образец крупнее</span>
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </div>
                      </button>

                      <ol className="space-y-2.5 sm:col-span-7">
                        {GROWTH_MAP_ARTIFACTS.map((item) => (
                          <li key={item.code} className="text-xs leading-snug">
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span className="font-mono-tech text-[10px] font-bold text-[#2563EB] tabular-nums">
                                {item.code}
                              </span>
                              <span className="font-semibold text-[#111214]">{item.title}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#555861]">{item.detail}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </div>

              {/* Instant Pre-Form Value Hook: Revenue Leak Calculator */}
              <div
                data-testid="revenue-leak-estimator"
                className="stone-sculpted-card mt-4 rounded-2xl p-5 sm:p-6"
              >
                <button
                  type="button"
                  aria-expanded={showLeakEstimator}
                  data-testid="toggle-leak-estimator"
                  onClick={() => setShowLeakEstimator((prev) => !prev)}
                  className="flex min-h-[38px] w-full items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2563EB]">
                      <Calculator size={13} aria-hidden="true" />
                      <span>Калькулятор упущенной выручки</span>
                    </div>
                    <div className="mt-1 font-display text-base font-extrabold text-[#111214] tabular-nums sm:text-lg">
                      Сейчас сгорает ≈ {formatRubAmount(leakEstimate.totalMonthlyLeakRub)} / мес
                    </div>
                  </div>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 text-[#555861] transition-transform duration-200 ${
                      showLeakEstimator ? 'rotate-180 text-[#111214]' : ''
                    }`}
                  />
                </button>

                {showLeakEstimator && (
                  <div className="mt-4 space-y-4 border-t border-black/10 pt-4">
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <label className="block text-xs">
                        <div className="flex justify-between font-mono-tech text-[11px] text-[#555861]">
                          <span>Обращений в месяц</span>
                          <span className="font-bold text-[#111214] tabular-nums">{monthlyLeads}</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={250}
                          step={5}
                          value={monthlyLeads}
                          onChange={(e) => setMonthlyLeads(Number(e.target.value))}
                          className="mt-1.5 w-full accent-[#2563EB] cursor-pointer"
                        />
                      </label>

                      <label className="block text-xs">
                        <div className="flex justify-between font-mono-tech text-[11px] text-[#555861]">
                          <span>Средний чек</span>
                          <span className="font-bold text-[#111214] tabular-nums">
                            {formatRubAmount(avgDealCheck)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={5000}
                          max={200000}
                          step={5000}
                          value={avgDealCheck}
                          onChange={(e) => setAvgDealCheck(Number(e.target.value))}
                          className="mt-1.5 w-full accent-[#2563EB] cursor-pointer"
                        />
                      </label>

                      <label className="block text-xs">
                        <div className="flex justify-between font-mono-tech text-[11px] text-[#555861]">
                          <span>Недозвон / потери ОП</span>
                          <span className="font-bold text-[#111214] tabular-nums">
                            {missedCallRatePct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={6}
                          max={50}
                          step={2}
                          value={missedCallRatePct}
                          onChange={(e) => setMissedCallRatePct(Number(e.target.value))}
                          className="mt-1.5 w-full accent-[#2563EB] cursor-pointer"
                        />
                      </label>

                      <label className="block text-xs">
                        <div className="flex justify-between font-mono-tech text-[11px] text-[#555861]">
                          <span>Загрузка на мобильном</span>
                          <span className="font-bold text-[#111214] tabular-nums">
                            {mobileLoadSec.toFixed(1)} с
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.3}
                          max={6.0}
                          step={0.1}
                          value={mobileLoadSec}
                          onChange={(e) => setMobileLoadSec(Number(e.target.value))}
                          className="mt-1.5 w-full accent-[#2563EB] cursor-pointer"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-y border-black/10 py-3 font-mono-tech text-xs">
                      <div>
                        <div className="text-[10px] text-[#555861]">Потери за год</div>
                        <div
                          data-testid="leak-annual-value"
                          className="mt-0.5 font-display text-sm font-extrabold text-[#111214] tabular-nums"
                        >
                          {formatRubAmount(leakEstimate.annualLeakRub)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#555861]">Возврат лидов</div>
                        <div className="mt-0.5 font-display text-sm font-extrabold text-[#0F766E] tabular-nums">
                          +{leakEstimate.recoverableLeadsPerMonth} / мес
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#555861]">Окупаемость</div>
                        <div className="mt-0.5 font-display text-sm font-extrabold text-[#2563EB] tabular-nums">
                          {leakEstimate.paybackLabel}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="apply-leak-to-form"
                      onClick={handleApplyLeakToForm}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 border border-[#111214] bg-[#111214] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] hover:border-[#2563EB] cursor-pointer"
                    >
                      <span>Прикрепить расчёт к заявке на аудит</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Direct Channels Bar + PDF Presentation + Optional Budget Configurator Switch */}
            <div className="mt-8 space-y-5">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#555861]">
                  Прямая связь без ожидания (РФ · UTC+10)
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <a
                    href={ORIENTIR_CONTACTS.telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 bg-white/85 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#111214] hover:bg-[#111214] hover:text-white"
                  >
                    <Send size={13} aria-hidden="true" />
                    <span>Telegram</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <a
                    href={ORIENTIR_CONTACTS.maxHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 bg-white/85 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#111214] hover:bg-[#111214] hover:text-white"
                  >
                    <span>MAX</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <a
                    href={ORIENTIR_CONTACTS.phoneHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 bg-white/85 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                  >
                    <Phone size={13} aria-hidden="true" />
                    <span>Позвонить</span>
                  </a>
                  <a
                    href={PDF_PRESENTATION_URL}
                    download={PDF_PRESENTATION_FILENAME}
                    data-testid="lead-download-pdf"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 bg-white/55 px-4 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <FileDown size={13} aria-hidden="true" />
                    <span>PDF-презентация</span>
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

          {/* Right Column: High-Contrast Concept 1 Diagnostic Form Card */}
          <div className="lg:col-span-6">
            <form
              id="leadForm"
              onSubmit={handleSubmit}
              noValidate
              className="scroll-mt-24 overflow-hidden rounded-2xl border border-black/[0.11] bg-white shadow-[0_28px_68px_-28px_rgba(17,18,20,0.22)]"
            >
              {/* Obsidian Signature Top Header Bar */}
              <div className="relative flex flex-wrap items-center justify-between gap-2 bg-[#090C13] px-6 py-4 text-white sm:px-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#14B8A6]"
                />
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-zinc-300">
                  Экспресс-карта роста · 152-ФЗ РФ
                </span>
                <span className="font-mono-tech text-[11px] font-semibold text-sky-300">
                  {ORIENTIR_CONTACTS.legalEntity}
                </span>
              </div>

              <div className="p-6 sm:p-10">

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

              {selectedPackage && (
                <div
                  data-testid="selected-package-banner"
                  className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#2563EB]/30 bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#111214]"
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

              <div className="space-y-5">
                {/* 3-Branch Self-Qualification: Rework vs New Site vs Marketing */}
                <div>
                  <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]">
                    Что у вас сейчас в приоритете
                  </div>
                  <div
                    data-testid="goal-branch-group"
                    className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3"
                  >
                    {DIAGNOSTIC_GOAL_OPTIONS.map((option) => {
                      const active = goalBranch === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          data-testid={`goal-branch-${option.id}`}
                          onClick={() => handleSelectGoalBranch(option.id)}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-[11px] font-semibold leading-snug transition-colors cursor-pointer ${
                            active
                              ? 'border-[#090C13] bg-[#090C13] text-white'
                              : 'border-black/15 bg-[#FAF9F6] text-[#42454E] hover:border-black/35 hover:text-[#111214]'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                  <p
                    data-testid="goal-branch-outcome"
                    className="mt-2 font-mono-tech text-[11px] leading-relaxed text-[#555861]"
                  >
                    {activeGoalMeta.targetOutcome}
                  </p>
                </div>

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
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-black/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="leadCompany"
                      className="block font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]"
                    >
                      Ваш сайт или 2ГИС
                    </label>
                    <input
                      id="leadCompany"
                      type="text"
                      placeholder="https://... или компания и город"
                      value={siteOr2gis}
                      onChange={(e) => setSiteOr2gis(e.target.value)}
                      className="mt-2 min-h-[48px] w-full rounded-xl border border-black/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="leadCompetitors"
                      className="block font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]"
                    >
                      1–2 конкурента (по желанию)
                    </label>
                    <input
                      id="leadCompetitors"
                      type="text"
                      placeholder="С кем сравнить в городе или нише"
                      value={competitors}
                      onChange={(e) => setCompetitors(e.target.value)}
                      className="mt-2 min-h-[48px] w-full rounded-xl border border-black/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Preferred Delivery Tabs: Telegram | MAX | Позвонить */}
                <div>
                  <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111214]">
                    Куда прислать карту роста
                  </div>
                  <div
                    role="tablist"
                    aria-label="Куда прислать карту роста"
                    className="mt-2 grid grid-cols-3 overflow-hidden rounded-xl border border-black/15 bg-[#FAF9F6]"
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
                          className={`min-h-[44px] border-r border-black/12 px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors last:border-r-0 cursor-pointer ${
                            active
                              ? 'bg-[#090C13] text-white'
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
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-black/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#111214] placeholder-[#8A8D96] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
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
                        : status.type === 'fallback'
                          ? 'border-[#2563EB]/35 bg-[#EFF6FF] text-[#111214]'
                          : 'border-rose-700/35 bg-rose-50 text-rose-950'
                    }`}
                  >
                    <p>{status.text}</p>
                    {status.type === 'fallback' && fallbackBrief && (
                      <div className="mt-3 space-y-2.5 border-t border-black/10 pt-3">
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`${ORIENTIR_CONTACTS.telegramHref}?text=${encodeURIComponent(fallbackBrief)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid="fallback-send-telegram"
                            className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#111214] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                          >
                            <Send size={12} aria-hidden="true" />
                            <span>Отправить в Telegram</span>
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </a>
                          <a
                            href={ORIENTIR_CONTACTS.maxHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#111214]"
                          >
                            <span>Открыть MAX</span>
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyBrief}
                            data-testid="fallback-copy-brief"
                            className="inline-flex min-h-[38px] items-center gap-1.5 border border-black/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#111214] whitespace-nowrap transition-colors hover:border-[#111214] cursor-pointer"
                          >
                            {briefCopied ? (
                              <>
                                <Check size={12} className="text-emerald-700" aria-hidden="true" />
                                <span>Скопировано</span>
                              </>
                            ) : (
                              <>
                                <Copy size={12} aria-hidden="true" />
                                <span>Скопировать бриф</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="lead-submit-btn"
                  className="group btn-pacific-cta btn-pulse-aura flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <KineticLabel>
                    {submitting ? 'Отправка заявки...' : DIAGNOSTIC_SECTION_META.submitLabel}
                  </KineticLabel>
                </button>

                <p className="text-center font-mono-tech text-[11px] text-[#555861]">
                  {DIAGNOSTIC_SECTION_META.responseCaption}
                </p>
              </div>
              </div>
            </form>
          </div>
        </div>
      </div>
      <GrowthMapSampleModal
        open={showSampleModal}
        onClose={() => setShowSampleModal(false)}
        goalBranch={goalBranch}
        siteOr2gis={siteOr2gis}
        competitors={competitors}
        onRequestOwnMap={() => {
          setShowSampleModal(false);
          document.getElementById('leadName')?.focus({ preventScroll: true });
        }}
      />
    </section>
    </div>
  );
}
