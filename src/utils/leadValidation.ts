export interface LeadSubmissionPayload {
  name: string;
  contact: string;
  company?: string;
  message?: string;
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
  if (trimmed.length < 5) {
    return false;
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (emailRegex.test(trimmed)) {
    return true;
  }

  // Phone / Telegram handle validation: at least 10 digits for RU/CIS phone or @username
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 15) {
    return true;
  }

  const tgHandleRegex = /^@[a-zA-Z0-9_]{4,32}$/;
  if (tgHandleRegex.test(trimmed)) {
    return true;
  }

  return false;
}

export function validateLeadPayload(payload: LeadSubmissionPayload): LeadValidationResult {
  const honeypot = typeof payload.website === 'string' ? payload.website.trim() : '';
  const name = sanitizePlainText(payload.name, 120);
  const contact = sanitizePlainText(payload.contact, 120);
  const company = sanitizePlainText(payload.company ?? '', 160);
  const message = sanitizePlainText(payload.message ?? '', 2000);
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
    errors.contact = 'Укажите корректный телефон, корпоративный email или @telegram.';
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
      consentPdn,
      consentMarketing,
    },
  };
}
