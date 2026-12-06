export type PreferredContactChannel = 'telegram' | 'max' | 'call';

export interface LeadSubmissionPayload {
  name: string;
  contact: string;
  company?: string;
  message?: string;
  preferredChannel?: PreferredContactChannel;
  website?: string; // Honeypot field — must stay empty
  consentPdn: boolean; // Mandatory 152-FZ PDn processing consent
  consentMarketing: boolean; // Optional marketing consent
}

export interface LeadValidationErrors {
  name?: string;
  contact?: string;
  consentPdn?: string;
  form?: string;
}

export interface LeadValidationResult {
  valid: boolean;
  isSpamHoneypot: boolean;
  errors: LeadValidationErrors;
  sanitized: {
    name: string;
    contact: string;
    company: string;
    message: string;
    preferredChannel: PreferredContactChannel;
    consentPdn: boolean;
    consentMarketing: boolean;
  };
}

export function sanitizePlainText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') {
    return '';
  }
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isValidContact(contact: string): boolean {
  const trimmed = contact.trim();
  if (trimmed.length < 4) {
    return false;
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (emailRegex.test(trimmed)) {
    return true;
  }

  // Phone validation: at least 10 digits for RU/CIS phone
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 15) {
    return true;
  }

  // Telegram or MAX handle / profile link (@username, t.me/username, max.ru/username)
  const handleRegex = /^(?:@[a-zA-Z0-9_.-]{3,36}|(?:https?:\/\/)?(?:t\.me|telegram\.me|max\.ru)\/[a-zA-Z0-9_.-]{3,48})$/i;
  if (handleRegex.test(trimmed)) {
    return true;
  }

  // Direct plain Telegram/MAX nick when tab selected without @ (letters/digits/underscore >= 4 chars)
  const bareNickRegex = /^[a-zA-Z][a-zA-Z0-9_]{3,31}$/;
  if (bareNickRegex.test(trimmed)) {
    return true;
  }

  return false;
}

export function normalizePreferredChannel(val: unknown): PreferredContactChannel {
  if (val === 'max' || val === 'call' || val === 'telegram') {
    return val;
  }
  return 'telegram';
}

export function validateLeadPayload(payload: LeadSubmissionPayload): LeadValidationResult {
  const honeypot = typeof payload.website === 'string' ? payload.website.trim() : '';
  const name = sanitizePlainText(payload.name, 120);
  const contact = sanitizePlainText(payload.contact, 120);
  const company = sanitizePlainText(payload.company ?? '', 240);
  const message = sanitizePlainText(payload.message ?? '', 2000);
  const preferredChannel = normalizePreferredChannel(payload.preferredChannel);
  const consentPdn = payload.consentPdn === true;
  const consentMarketing = payload.consentMarketing === true;

  if (honeypot.length > 0) {
    return {
      valid: false,
      isSpamHoneypot: true,
      errors: {},
      sanitized: {
        name,
        contact,
        company,
        message,
        preferredChannel,
        consentPdn,
        consentMarketing,
      },
    };
  }

  const errors: LeadValidationErrors = {};

  if (name.length < 2) {
    errors.name = 'Укажите ваше имя (минимум 2 символа).';
  }

  if (!isValidContact(contact)) {
    errors.contact = 'Укажите корректный телефон, ник в Telegram или MAX.';
  }

  if (!consentPdn) {
    errors.consentPdn =
      'Для отправки заявки необходимо согласие на обработку персональных данных (152-ФЗ).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    isSpamHoneypot: false,
    errors,
    sanitized: {
      name,
      contact,
      company,
      message,
      preferredChannel,
      consentPdn,
      consentMarketing,
    },
  };
}
