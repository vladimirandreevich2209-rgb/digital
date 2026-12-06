export type CookieConsentStatus = 'accepted' | 'declined' | null;

const CONSENT_STORAGE_KEY = 'ipulse_cookie_consent_v1';
const LEGACY_CONSENT_KEY = 'orientir_cookie_consent_v1';
const METRIKA_COUNTER_ID = 98765432;

declare global {
  interface Window {
    ym?: ((...args: unknown[]) => void) & {
      a?: unknown[];
      l?: number;
    };
    __pulseMetrikaInitialized?: boolean;
  }
}

export function getSavedCookieConsent(): CookieConsentStatus {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const value =
      window.localStorage.getItem(CONSENT_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_CONSENT_KEY);
    if (value === 'accepted') {
      return 'accepted';
    }
    if (value === 'declined' || value === 'essential') {
      return 'declined';
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(status: Exclude<CookieConsentStatus, null>): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, status);
  } catch {
    // Storage quota or restricted mode fallback
  }

  if (status === 'accepted') {
    initYandexMetrikaDeferred();
  }
}

export function clearCookieConsent(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_CONSENT_KEY);
  } catch {
    // Ignore storage error
  }
}

/**
 * Отложенная инициализация Яндекс.Метрики строго после нажатия «Принять».
 * На локальной среде разработки скрипт mc.yandex.ru не загружается во избежание
 * паразитных сетевых запросов при аудите, при этом очередь window.ym формируется штатно.
 */
export function initYandexMetrikaDeferred(): void {
  if (typeof window === 'undefined' || window.__pulseMetrikaInitialized) {
    return;
  }

  window.__pulseMetrikaInitialized = true;

  const ymQueue = function (...args: unknown[]) {
    (ymQueue.a = ymQueue.a || []).push(args);
  } as NonNullable<Window['ym']>;
  ymQueue.l = Date.now();
  window.ym = window.ym || ymQueue;

  window.ym(METRIKA_COUNTER_ID, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false,
  });

  const isLocalHost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  if (!isLocalHost && typeof document !== 'undefined') {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  }
}
