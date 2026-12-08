import { Component, lazy, ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { DualLayerCase } from './data/orientirData';
import type { LegalDocTab } from './components/ConfiguratorLeadSection';
import { CaseTransitionModal } from './components/CaseTransitionModal';
import { CookieBanner } from './components/CookieBanner';
import { CustomCursor, setFloatingCursorLabel } from './components/CustomCursor';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OverviewParticleCanvas } from './components/OverviewParticleCanvas';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { SitePulseEngine } from './components/SitePulseEngine';
import {
  clearCookieConsent,
  CookieConsentStatus,
  getSavedCookieConsent,
  initYandexMetrikaDeferred,
  saveCookieConsent,
} from './utils/analytics';
import {
  getDirectionHash,
  parseDirectionFromHash,
  SiteDirectionView,
} from './utils/directionRouting';
import { importWithRetry } from './utils/lazyRetry';
import { mountInertiaScroll } from './utils/inertiaScroll';

const loadManifestoCases = () =>
  importWithRetry(() =>
    import('./components/ManifestoCasesSection').then((m) => ({
      default: m.ManifestoCasesSection,
    }))
  );
const loadServicesPricing = () =>
  importWithRetry(() =>
    import('./components/ServicesPricingSection').then((m) => ({
      default: m.ServicesPricingSection,
    }))
  );
const loadConfiguratorLead = () =>
  importWithRetry(() =>
    import('./components/ConfiguratorLeadSection').then((m) => ({
      default: m.ConfiguratorLeadSection,
    }))
  );
const loadFooter = () =>
  importWithRetry(() =>
    import('./components/Footer').then((m) => ({
      default: m.Footer,
    }))
  );
const loadDirectionHub = () =>
  importWithRetry(() =>
    import('./components/DirectionHubPage').then((m) => ({
      default: m.DirectionHubPage,
    }))
  );

const ManifestoCasesSection = lazy(loadManifestoCases);
const ServicesPricingSection = lazy(loadServicesPricing);
const ConfiguratorLeadSection = lazy(loadConfiguratorLead);
const Footer = lazy(loadFooter);
const DirectionHubPage = lazy(loadDirectionHub);

class ChunkErrorBoundary extends Component<
  { children: ReactNode; onRecover?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="pulse-dark-surface flex min-h-[320px] flex-col items-center justify-center gap-4 px-6 py-16 text-center text-white">
          <p className="font-mono-tech text-xs uppercase tracking-[0.12em] text-zinc-400">
            Соединение с модулем прервалось
          </p>
          <p className="max-w-md text-sm text-zinc-300">
            Сервер обновил сборку или временно потеряна сеть. Нажмите ниже, чтобы загрузить раздел заново.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRecover?.();
              }}
              className="min-h-[42px] rounded-full bg-white px-5 py-2 text-xs font-bold text-[#0E0E10] transition-colors hover:bg-zinc-200 cursor-pointer"
            >
              Повторить загрузку
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[42px] rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/45 cursor-pointer"
            >
              Обновить страницу
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function parseLegalTabFromPath(pathname: string): LegalDocTab | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean.endsWith('/privacy')) return 'privacy';
  if (clean.endsWith('/consent')) return 'consent';
  if (clean.endsWith('/marketing-consent')) return 'marketing-consent';
  return null;
}

export default function App() {
  const [activeDirection, setActiveDirection] = useState<SiteDirectionView>(() => {
    if (typeof window === 'undefined') return 'overview';
    return parseDirectionFromHash(window.location.hash);
  });

  const [selectedCase, setSelectedCase] = useState<DualLayerCase | null>(null);
  const [legalModalTab, setLegalModalTab] = useState<LegalDocTab>(() => {
    if (typeof window === 'undefined') return 'privacy';
    return parseLegalTabFromPath(window.location.pathname) ?? 'privacy';
  });
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseLegalTabFromPath(window.location.pathname) !== null;
  });

  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [externalNote, setExternalNote] = useState('');
  const [externalNoteNonce, setExternalNoteNonce] = useState(0);
  const [presetDirection, setPresetDirection] = useState<'sites' | 'marketing' | null>(() => {
    if (typeof window === 'undefined') return null;
    const initialDir = parseDirectionFromHash(window.location.hash);
    return initialDir === 'overview' ? null : initialDir;
  });
  const [presetNonce, setPresetNonce] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    return parseDirectionFromHash(window.location.hash) === 'overview' ? 0 : 1;
  });
  const [cookieConsent, setCookieConsent] = useState<CookieConsentStatus>(() =>
    getSavedCookieConsent()
  );

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const modalOpenRef = useRef(false);
  modalOpenRef.current = Boolean(selectedCase || privacyOpen);

  useEffect(() => {
    if (cookieConsent === 'accepted') {
      initYandexMetrikaDeferred();
    }
  }, [cookieConsent]);

  // Warm below-the-fold and interactive chunks right after first paint (non-blocking)
  useEffect(() => {
    const warmBelowFold = () => {
      void loadManifestoCases().catch(() => {});
      void loadServicesPricing().catch(() => {});
      void loadConfiguratorLead().catch(() => {});
      void loadFooter().catch(() => {});
      void loadDirectionHub().catch(() => {});
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(warmBelowFold, { timeout: 600 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warmBelowFold, 120);
    return () => window.clearTimeout(timer);
  }, []);

  // Resolve initial #case=<id> dynamically without bloating critical JS bundle
  useEffect(() => {
    const match = window.location.hash.match(/^#case=([a-z0-9-]+)$/i);
    if (!match) return;
    let active = true;
    importWithRetry(() => import('./data/orientirData'))
      .then(({ DUAL_LAYER_CASES }) => {
        if (!active) return;
        const found = DUAL_LAYER_CASES.find((c) => c.id === match[1]) ?? null;
        if (found) setSelectedCase(found);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Zero-reflow inertia scroll + progress bar driven from a single rAF/observer
  useEffect(() => {
    return mountInertiaScroll(
      () => modalOpenRef.current,
      (ratio) => {
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${ratio})`;
        }
      }
    );
  }, []);

  // Sync #sites, #marketing, #case=<id>, and browser back/forward for legal paths
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      const caseMatch = hash.match(/^#case=([a-z0-9-]+)$/i);
      if (caseMatch) {
        importWithRetry(() => import('./data/orientirData'))
          .then(({ DUAL_LAYER_CASES }) => {
            const found = DUAL_LAYER_CASES.find((c) => c.id === caseMatch[1]) ?? null;
            setSelectedCase(found);
          })
          .catch(() => {});
        return;
      }
      if (selectedCase) {
        setSelectedCase(null);
      }
      const nextDir = parseDirectionFromHash(hash);
      setActiveDirection(nextDir);
      if (nextDir === 'sites' || nextDir === 'marketing') {
        setPresetDirection(nextDir);
        setPresetNonce((n) => n + 1);
      }
    };
    const onPopState = () => {
      const tab = parseLegalTabFromPath(window.location.pathname);
      if (tab) {
        setLegalModalTab(tab);
        setPrivacyOpen(true);
      } else {
        setPrivacyOpen(false);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onPopState);
    };
  }, [selectedCase]);

  const handleSelectDirection = useCallback((view: SiteDirectionView, anchor?: string) => {
    setFloatingCursorLabel(null);
    setActiveDirection(view);

    const nextHash =
      view === 'overview' && anchor ? `#${anchor}` : getDirectionHash(view);
    try {
      window.history.replaceState(null, '', nextHash);
    } catch {
      // Ignore restricted history state
    }

    if (view === 'sites' || view === 'marketing') {
      setPresetDirection(view);
      setPresetNonce((n) => n + 1);
    }

    const scrollTarget = () => {
      if (anchor && anchor !== 'top') {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    };

    window.requestAnimationFrame(() => {
      if (!scrollTarget() && anchor && anchor !== 'top') {
        window.setTimeout(scrollTarget, 140);
      }
    });
  }, []);

  const handleSelectServicePackage = useCallback((label: string, summary?: string) => {
    setSelectedPackage(label);
    if (summary) {
      setExternalNote(summary);
      setExternalNoteNonce((n) => n + 1);
    }
    const target = document.getElementById('lead-form');
    target?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleApplyDirectionPreset = useCallback((dir: 'sites' | 'marketing') => {
    setPresetDirection(dir);
    setPresetNonce((n) => n + 1);
    document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSelectCase = useCallback((item: DualLayerCase) => {
    setFloatingCursorLabel(null);
    setSelectedCase(item);
    try {
      window.history.replaceState(null, '', `#case=${item.id}`);
    } catch {
      // Ignore restricted history state
    }
  }, []);

  const handleCloseCase = useCallback(() => {
    setSelectedCase(null);
    if (window.location.hash.startsWith('#case=')) {
      const fallbackHash =
        activeDirection === 'overview' ? '#cases' : getDirectionHash(activeDirection);
      try {
        window.history.replaceState(null, '', fallbackHash);
      } catch {
        // Ignore restricted history state
      }
    }
  }, [activeDirection]);

  const handleApplyCaseToProject = useCallback((item: DualLayerCase) => {
    setSelectedCase(null);
    if (window.location.hash.startsWith('#case=')) {
      try {
        window.history.replaceState(null, '', '#lead-form');
      } catch {
        // Ignore
      }
    }
    setExternalNote(
      `Интересует аналогичный результат как в кейсе «${item.title}» (${item.primaryResult}, ${item.secondaryResult}).`
    );
    setExternalNoteNonce((n) => n + 1);
    const target = document.getElementById('lead-form');
    target?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleOpenLegalDoc = useCallback((tab: LegalDocTab = 'privacy') => {
    setLegalModalTab(tab);
    setPrivacyOpen(true);
    try {
      window.history.pushState(null, '', `/${tab}`);
    } catch {
      // Ignore restricted history state
    }
  }, []);

  const handleChangeLegalTab = useCallback((tab: LegalDocTab) => {
    setLegalModalTab(tab);
    try {
      window.history.replaceState(null, '', `/${tab}`);
    } catch {
      // Ignore
    }
  }, []);

  const handleCloseLegalModal = useCallback(() => {
    setPrivacyOpen(false);
    if (parseLegalTabFromPath(window.location.pathname) !== null) {
      try {
        window.history.replaceState(null, '', '/');
      } catch {
        // Ignore
      }
    }
  }, []);

  const handleCookieChoice = (status: Exclude<CookieConsentStatus, null>) => {
    saveCookieConsent(status);
    setCookieConsent(status);
  };

  const handleResetCookies = () => {
    clearCookieConsent();
    setCookieConsent(null);
  };

  return (
    <div className="pulse-dark-surface min-h-screen overflow-x-clip text-[#F4F5F7]">
      {/* Fixed 3px Pacific Cobalt -> Sky -> Teal Scroll Progress */}
      <div
        id="scrollProgress"
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-40 h-[3px] bg-white/5"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#14B8A6] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <Header
        activeDirection={activeDirection}
        onSelectDirection={handleSelectDirection}
      />
      <SitePulseEngine activeDirection={activeDirection} />

      <main>
        {activeDirection === 'overview' ? (
          <>
            <OverviewParticleCanvas />
            <HeroSection onSelectDirection={handleSelectDirection} />
            <ChunkErrorBoundary>
              <Suspense fallback={<div className="pulse-stone-surface min-h-[900px]" />}>
                <ManifestoCasesSection
                  onSelectCase={handleSelectCase}
                  onSelectDirection={handleSelectDirection}
                />
                <ServicesPricingSection
                  onSelectServicePackage={handleSelectServicePackage}
                  onSelectDirection={handleSelectDirection}
                />
              </Suspense>
            </ChunkErrorBoundary>
          </>
        ) : (
          <ChunkErrorBoundary onRecover={() => setActiveDirection(activeDirection)}>
            <Suspense fallback={<div className="pulse-dark-surface min-h-screen" />}>
              <DirectionHubPage
                direction={activeDirection}
                onSelectDirection={handleSelectDirection}
                onSelectCase={handleSelectCase}
                onApplyDirectionPreset={handleApplyDirectionPreset}
              />
            </Suspense>
          </ChunkErrorBoundary>
        )}

        <ChunkErrorBoundary>
          <Suspense fallback={<div className="pulse-stone-surface min-h-[680px]" />}>
            <ConfiguratorLeadSection
              selectedPackage={selectedPackage}
              onClearPackage={() => setSelectedPackage(null)}
              externalNote={externalNote}
              externalNoteNonce={externalNoteNonce}
              presetDirection={presetDirection}
              presetNonce={presetNonce}
              backdropDirection={activeDirection === 'overview' ? null : activeDirection}
              onOpenPrivacy={handleOpenLegalDoc}
            />
          </Suspense>
        </ChunkErrorBoundary>
      </main>

      <ChunkErrorBoundary>
        <Suspense fallback={null}>
          <Footer
            onOpenPrivacyPolicy={handleOpenLegalDoc}
            onResetCookies={handleResetCookies}
            onSelectDirection={handleSelectDirection}
            backdropDirection={activeDirection === 'overview' ? null : activeDirection}
          />
        </Suspense>
      </ChunkErrorBoundary>

      {selectedCase && (
        <CaseTransitionModal
          caseItem={selectedCase}
          onClose={handleCloseCase}
          onApplyToProject={handleApplyCaseToProject}
        />
      )}

      {privacyOpen && (
        <PrivacyPolicyModal
          open={privacyOpen}
          activeTab={legalModalTab}
          onChangeTab={handleChangeLegalTab}
          onClose={handleCloseLegalModal}
        />
      )}

      {cookieConsent === null && (
        <CookieBanner
          visible
          onChoose={handleCookieChoice}
          onOpenPolicy={() => handleOpenLegalDoc('privacy')}
        />
      )}

      <CustomCursor />
    </div>
  );
}
