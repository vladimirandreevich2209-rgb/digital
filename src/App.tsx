import { useEffect, useState } from 'react';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { CaseModal } from './components/CaseModal';
import { CasesSection } from './components/CasesSection';
import { CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LeadFormSection } from './components/LeadFormSection';
import { MethodologyEstimator } from './components/MethodologyEstimator';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { CaseStudy } from './data/agencyData';
import {
  clearCookieConsent,
  CookieConsentStatus,
  getSavedCookieConsent,
  initYandexMetrikaDeferred,
  saveCookieConsent,
} from './utils/analytics';

export default function App() {
  const [selectedCase, setSelectedCase] = useState<CaseStudy | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [leadMessage, setLeadMessage] = useState('');
  const [leadSubmittedNonce, setLeadSubmittedNonce] = useState(0);
  const [cookieConsent, setCookieConsent] = useState<CookieConsentStatus>(() =>
    getSavedCookieConsent()
  );

  useEffect(() => {
    if (cookieConsent === 'accepted') {
      initYandexMetrikaDeferred();
    }
  }, [cookieConsent]);

  const scrollToLeadForm = () => {
    const target = document.getElementById('lead-form');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTransferBrief = (briefText: string) => {
    setLeadMessage(briefText);
    setLeadSubmittedNonce((n) => n + 1);
    scrollToLeadForm();
  };

  const handleRequestSimilarCase = (caseTitle: string) => {
    setSelectedCase(null);
    setLeadMessage(`Интересует аналогичный проект по кейсу: «${caseTitle}».`);
    setLeadSubmittedNonce((n) => n + 1);
    scrollToLeadForm();
  };

  const handleCookieChoice = (status: Exclude<CookieConsentStatus, null>) => {
    saveCookieConsent(status);
    setCookieConsent(status);
  };

  const handleResetCookies = () => {
    clearCookieConsent();
    setCookieConsent(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-[#0B0D12]">
      <Header onNavigateToForm={scrollToLeadForm} />

      <main>
        <HeroSection onNavigateToForm={scrollToLeadForm} />
        <CapabilitiesSection />
        <CasesSection onSelectCase={setSelectedCase} />
        <MethodologyEstimator onTransferBrief={handleTransferBrief} />
        <LeadFormSection
          message={leadMessage}
          onMessageChange={setLeadMessage}
          resetSuccessNonce={leadSubmittedNonce}
          onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
        />
      </main>

      <Footer
        onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
        onResetCookies={handleResetCookies}
      />

      <CaseModal
        caseItem={selectedCase}
        onClose={() => setSelectedCase(null)}
        onRequestSimilar={handleRequestSimilarCase}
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
    </div>
  );
}
