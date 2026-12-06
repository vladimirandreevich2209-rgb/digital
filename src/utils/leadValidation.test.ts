import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidContact, sanitizePlainText, validateLeadPayload } from './leadValidation';

test('rejects submission when mandatory 152-FZ PDn consent is unchecked', () => {
  const res = validateLeadPayload({
    name: 'Алексей Смирнов',
    contact: 'alexey@company.ru',
    consentPdn: false,
    consentMarketing: true,
    website: '',
  });

  assert.equal(res.valid, false);
  assert.equal(res.isSpamHoneypot, false);
  assert.ok(res.errors.consentPdn);
});

test('accepts submission when mandatory PDn consent is true and marketing consent is false', () => {
  const res = validateLeadPayload({
    name: 'Екатерина Волкова',
    contact: '+7 (495) 128-44-90',
    company: 'ПромТехИнжиниринг',
    message: 'Нужен аудит сайта и сквозная аналитика',
    consentPdn: true,
    consentMarketing: false,
    website: '',
  });

  assert.equal(res.valid, true);
  assert.equal(res.isSpamHoneypot, false);
  assert.equal(res.sanitized.consentMarketing, false);
});

test('flags spam when hidden honeypot field website is filled', () => {
  const res = validateLeadPayload({
    name: 'Bot User',
    contact: 'bot@spam.example',
    consentPdn: true,
    consentMarketing: true,
    website: 'https://spam.example',
  });

  assert.equal(res.valid, false);
  assert.equal(res.isSpamHoneypot, true);
});

test('strips angle brackets and control characters in plain text sanitization', () => {
  const cleaned = sanitizePlainText('<script>alert(1)</script> Иван', 100);
  assert.equal(cleaned, 'scriptalert(1)/script Иван');
});

test('validates email, Russian phone, telegram and MAX handle/link formats', () => {
  assert.equal(isValidContact('cto@factory.ru'), true);
  assert.equal(isValidContact('+7 916 555-35-35'), true);
  assert.equal(isValidContact('@ivan_petrov'), true);
  assert.equal(isValidContact('max.ru/ipulse_dv'), true);
  assert.equal(isValidContact('t.me/ipulse_dv'), true);
  assert.equal(isValidContact('ivan_dv'), true);
  assert.equal(isValidContact('123'), false);
});

test('normalizes preferred delivery channel cleanly', () => {
  const res = validateLeadPayload({
    name: 'Игорь',
    contact: 'max.ru/igor_vvo',
    preferredChannel: 'max',
    consentPdn: true,
    consentMarketing: false,
  });
  assert.equal(res.valid, true);
  assert.equal(res.sanitized.preferredChannel, 'max');
});
