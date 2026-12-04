import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDirectionHash,
  isSectionAnchorHash,
  parseDirectionFromHash,
} from './directionRouting';

test('parses #sites and #marketing hashes into dedicated direction views', () => {
  assert.equal(parseDirectionFromHash('#sites'), 'sites');
  assert.equal(parseDirectionFromHash('#/sites'), 'sites');
  assert.equal(parseDirectionFromHash('#sites/b2b'), 'sites');
  assert.equal(parseDirectionFromHash('#marketing'), 'marketing');
  assert.equal(parseDirectionFromHash('#/marketing'), 'marketing');
});

test('falls back to overview for empty or section hashes', () => {
  assert.equal(parseDirectionFromHash(''), 'overview');
  assert.equal(parseDirectionFromHash('#top'), 'overview');
  assert.equal(parseDirectionFromHash('#cases'), 'overview');
  assert.equal(parseDirectionFromHash('#case=nakhodka-barbershop-mmc'), 'overview');
});

test('recognizes section anchor hashes vs direction views', () => {
  assert.equal(isSectionAnchorHash('#cases'), true);
  assert.equal(isSectionAnchorHash('#lead-form'), true);
  assert.equal(isSectionAnchorHash('#sites'), false);
  assert.equal(isSectionAnchorHash('#marketing'), false);
});

test('builds clean GitHub-Pages-safe hashes for each direction view', () => {
  assert.equal(getDirectionHash('sites'), '#sites');
  assert.equal(getDirectionHash('marketing'), '#marketing');
  assert.equal(getDirectionHash('overview'), '#top');
});
