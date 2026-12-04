import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { DualLayerCase } from './data/orientirData';
import { CustomCursor, setFloatingCursorLabel } from './components/CustomCursor';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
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
import { mountInertiaScroll } from './utils/inertiaScroll';

const loadManifestoCases = () =>
  import('./components/ManifestoCasesSection').then((m) => ({
    default: m.ManifestoCasesSection,
  }));
const loadDirectionBridge = () =>
  import('./components/DirectionBridgeSection').then((m) => ({
    default: m.DirectionBridgeSection,
  }));
const loadConfiguratorLead = () =>
  import('./components/ConfiguratorLeadSection').then((m) => ({
    default: m.ConfiguratorLeadSection,
  }));
const loadFooter = () =>
  import('./components/Footer').then((m) => ({
    default: m.Footer,
  }));
const loadDirectionHub = () =>
  import('./components/DirectionHubPage').then((m) => ({
    default: m.DirectionHubPage,
  }));
const loadCaseModal = () =>
  import('./components/CaseTransitionModal').then((m) => ({
    default: m.CaseTransitionModal,
  }));
const loadPrivacyModal = () =>
  import('./components/PrivacyPolicyModal').then((m) => ({
    default: m.PrivacyPolicyModal,
  }));
const loadCookieBanner = () =>
  import('./components/CookieBanner').then((m) => ({
    default: m.CookieBanner,
  }));

const ManifestoCasesSection = lazy(loadManifestoCases);
const DirectionBridgeSection = lazy(loadDirectionBridge);
const ConfiguratorLeadSection = lazy(loadConfiguratorLead);
const Footer = lazy(loadFooter);
const DirectionHubPage = lazy(loadDirectionHub);
const CaseTransitionModal = lazy(loadCaseModal);
const PrivacyPolicyModal = lazy(loadPrivacyModal);
const CookieBanner = lazy(loadCookieBanner);

export default function App() {
  const [activeDirection, setActiveDirection] = useState<SiteDirectionView>(() => {
    if (typeof window === 'undefined') return 'overview';
    return parseDirectionFromHash(window.location.hash);
  });

  const [selectedCase, setSelectedCase] = useState<DualLayerCase | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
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
      void loadManifestoCases();
      void loadDirectionBridge();
      void loadConfiguratorLead();
      void loadFooter();
      void loadCookieBanner();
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
    import('./data/orientirData').then(({ DUAL_LAYER_CASES }) => {
      if (!active) return;
      const found = DUAL_LAYER_CASES.find((c) => c.id === match[1]) ?? null;
      if (found) setSelectedCase(found);
    });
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

  // Sync #sites, #marketing, and #case=<id> hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      const caseMatch = hash.match(/^#case=([a-z0-9-]+)$/i);
      if (caseMatch) {
        import('./data/orientirData').then(({ DUAL_LAYER_CASES }) => {
          const found = DUAL_LAYER_CASES.find((c) => c.id === caseMatch[1]) ?? null;
          setSelectedCase(found);
        });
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
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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
        // Retry once lazy chunk commits DOM element
        window.setTimeout(scrollTarget, 140);
      }
    });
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

  const handleCookieChoice = (status: Exclude<CookieConsentStatus, null>) => {
    saveCookieConsent(status);
    setCookieConsent(status);
  };

  const handleResetCookies = () => {
    clearCookieConsent();
    setCookieConsent(null);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#0E0E10] text-[#F4F5F7]">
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

      <main>
        {activeDirection === 'overview' ? (
          <>
            <HeroSection onSelectDirection={handleSelectDirection} />
            <Suspense fallback={<div className="min-h-[900px] bg-[#F5F4F0]" />}>
              <ManifestoCasesSection onSelectCase={handleSelectCase} />
              <DirectionBridgeSection onSelectDirection={handleSelectDirection} />
            </Suspense>
          </>
        ) : (
          <Suspense fallback={<div className="min-h-screen bg-[#0E0E10]" />}>
            <DirectionHubPage
              direction={activeDirection}
              onSelectDirection={handleSelectDirection}
              onSelectCase={handleSelectCase}
              onApplyDirectionPreset={handleApplyDirectionPreset}
            />
          </Suspense>
        )}

        <Suspense fallback={<div className="min-h-[680px] bg-[#0E0E10]" />}>
          <ConfiguratorLeadSection
            externalNote={externalNote}
            externalNoteNonce={externalNoteNonce}
            presetDirection={presetDirection}
            presetNonce={presetNonce}
            onOpenPrivacy={() => setPrivacyOpen(true)}
          />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer
          onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
          onResetCookies={handleResetCookies}
          onSelectDirection={handleSelectDirection}
        />
      </Suspense>

      {selectedCase && (
        <Suspense fallback={null}>
          <CaseTransitionModal
            caseItem={selectedCase}
            onClose={handleCloseCase}
            onApplyToProject={handleApplyCaseToProject}
          />
        </Suspense>
      )}

      {privacyOpen && (
        <Suspense fallback={null}>
          <PrivacyPolicyModal
            open={privacyOpen}
            onClose={() => setPrivacyOpen(false)}
          />
        </Suspense>
      )}

      {cookieConsent === null && (
        <Suspense fallback={null}>
          <CookieBanner
            visible
            onChoose={handleCookieChoice}
            onOpenPolicy={() => setPrivacyOpen(true)}
          />
        </Suspense>
      )}

      <CustomCursor />
    </div>
  );
}
