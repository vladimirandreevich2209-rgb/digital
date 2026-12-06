import assert from 'node:assert/strict';
import test from 'node:test';
import { getVladivostokWorkStatus, getZoneTimeInfo } from './footerTime';

test('Vladivostok work status is online between 09:00 and 19:59 UTC+10', () => {
  // 09:00 VVO = 23:00 UTC previous day
  const morningVvo = new Date('2026-05-10T23:00:00Z');
  const statusMorning = getVladivostokWorkStatus(morningVvo);
  assert.equal(statusMorning.hour, 9);
  assert.equal(statusMorning.isOnline, true);
  assert.equal(statusMorning.label, 'На связи во Владивостоке · Ответим за 15 минут');

  // 19:30 VVO = 09:30 UTC
  const eveningVvo = new Date('2026-05-11T09:30:00Z');
  const statusEvening = getVladivostokWorkStatus(eveningVvo);
  assert.equal(statusEvening.hour, 19);
  assert.equal(statusEvening.isOnline, true);
});

test('Vladivostok work status switches to 24/7 offline schedule from 20:00 to 08:59 UTC+10', () => {
  // 20:00 VVO = 10:00 UTC
  const lateVvo = new Date('2026-05-11T10:00:00Z');
  const statusLate = getVladivostokWorkStatus(lateVvo);
  assert.equal(statusLate.hour, 20);
  assert.equal(statusLate.isOnline, false);
  assert.equal(statusLate.label, 'Принимаем заявки 24/7 · Ответим утром по ВДК');

  // 08:59 VVO = 22:59 UTC previous day
  const earlyVvo = new Date('2026-05-10T22:59:00Z');
  const statusEarly = getVladivostokWorkStatus(earlyVvo);
  assert.equal(statusEarly.hour, 8);
  assert.equal(statusEarly.isOnline, false);
});

test('computes independent day/night states for Vladivostok and Moscow', () => {
  // 07:00 UTC -> 17:00 VVO (Day), 10:00 MSK (Day)
  const utcDay = new Date('2026-05-11T07:00:00Z');
  assert.equal(getZoneTimeInfo(utcDay, 'Asia/Vladivostok', 10).isDaylight, true);
  assert.equal(getZoneTimeInfo(utcDay, 'Europe/Moscow', 3).isDaylight, true);

  // 17:00 UTC -> 03:00 VVO (Night), 20:00 MSK (Night)
  const utcNight = new Date('2026-05-11T17:00:00Z');
  assert.equal(getZoneTimeInfo(utcNight, 'Asia/Vladivostok', 10).isDaylight, false);
  assert.equal(getZoneTimeInfo(utcNight, 'Europe/Moscow', 3).isDaylight, false);
});
