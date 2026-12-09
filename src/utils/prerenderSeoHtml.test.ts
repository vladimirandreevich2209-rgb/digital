import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPrerenderedAppHtml } from './prerenderSeoHtml';

test('prerendered HTML contains all services, flagship prices, diagnostic offer, and legal disclaimers before JS runs', () => {
  const html = buildPrerenderedAppHtml();

  // Key headings & location marker
  assert.ok(html.includes('УСЛУГИ И ФОРМАТЫ РАБОТЫ'));
  assert.ok(html.includes('Инфраструктура, которая приводит клиентов и защищает бизнес от штрафов'));
  assert.ok(html.includes('Находка · Владивосток · Работаем по РФ (UTC+10)'));

  // 3 flagship packages & highlight badge
  assert.ok(html.includes('Быстрый старт и 152-ФЗ'));
  assert.ok(html.includes('от 45 000 ₽'));
  assert.ok(html.includes('Сайт + Поток заявок'));
  assert.ok(html.includes('Оптимальный выбор'));
  assert.ok(html.includes('от 130 000 ₽'));
  assert.ok(html.includes('Партнёрство / Эксклюзив в городе'));
  assert.ok(html.includes('от 200 000 ₽'));

  // 6 point services
  assert.ok(html.includes('Если нужна точечная задача'));
  assert.ok(html.includes('Аудит и приведение сайта к 152-ФЗ'));
  assert.ok(html.includes('от 25 000 ₽'));
  assert.ok(html.includes('GEO / AEO-оптимизация (ИИ-поиск)'));
  assert.ok(html.includes('от 40 000 ₽'));

  // Free diagnostic & legal links & GK RF art 437 disclaimer
  assert.ok(html.includes('БЕСПЛАТНАЯ ДИАГНОСТИКА'));
  assert.ok(
    html.includes('Получите экспресс-карту роста: аудит сайта, конкурентов и 152-ФЗ')
  );
  assert.ok(html.includes('href="/privacy"'));
  assert.ok(html.includes('href="/consent"'));
  assert.ok(html.includes('href="/marketing-consent"'));
  assert.ok(html.includes('ст. 437 ГК РФ'));
});
