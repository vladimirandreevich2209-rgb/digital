import { useCallback, useEffect, useRef, useState } from 'react';
import { ApproachStandardsSection } from './components/ApproachStandardsSection';
import { BentoCapabilitiesSection } from './components/BentoCapabilitiesSection';
import { CaseTransitionModal } from './components/CaseTransitionModal';
import { ConfiguratorLeadSection } from './components/ConfiguratorLeadSection';
import { CookieBanner } from './components/CookieBanner';
import { CustomCursor, setFloatingCursorLabel } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ManifestoCasesSection } from './components/ManifestoCasesSection';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { DUAL_LAYER_CASES, DualLayerCase } from './data/orientirData';
import {
  clearCookieConsent,
  CookieConsentStatus,
  getSavedCookieConsent,
  initYandexMetrikaDeferred,
  saveCookieConsent,
} from './utils/analytics';
import { mountInertiaScroll } from './utils/inertiaScroll';

export default function App() {
  const [selectedCase, setSelectedCase] = useState<DualLayerCase | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.hash.match(/^#case=([a-z0-9-]+)$/i);
    if (!match) return null;
    return DUAL_LAYER_CASES.find((c) => c.id === match[1]) ?? null;
  });
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [externalNote, setExternalNote] = useState('');
  const [externalNoteNonce, setExternalNoteNonce] = useState(0);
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

  // Sync #case=<id> hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#case=([a-z0-9-]+)$/i);
      if (match) {
        const found = DUAL_LAYER_CASES.find((c) => c.id === match[1]) ?? null;
        setSelectedCase(found);
      } else if (selectedCase) {
        setSelectedCase(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [selectedCase]);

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
      try {
        window.history.replaceState(null, '', '#cases');
      } catch {
        // Ignore restricted history state
      }
    }
  }, []);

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

      <Header />

      <main>
        <HeroSection />
        <ManifestoCasesSection onSelectCase={handleSelectCase} />
        <BentoCapabilitiesSection />
        <ApproachStandardsSection />
        <ConfiguratorLeadSection
          externalNote={externalNote}
          externalNoteNonce={externalNoteNonce}
          onOpenPrivacy={() => setPrivacyOpen(true)}
        />
      </main>

      <Footer
        onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
        onResetCookies={handleResetCookies}
      />

      <CaseTransitionModal
        caseItem={selectedCase}
        onClose={handleCloseCase}
        onApplyToProject={handleApplyCaseToProject}
      />

      <PrivacyPolicyModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />

      <CookieBanner
        visible={cookieConsent === null}
        onChoose={handleCookieChoice}
        onOpenPolicy={() => setPrivacyOpen(true)}
      />

      <CustomCursor />
    </div>
  );
}
