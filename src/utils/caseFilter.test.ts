import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCasesByTag, type CaseItem } from './caseFilter';

const SAMPLE_CASES: CaseItem[] = [
  { id: 'case-01', tags: ['site-traffic', 'calltracking'] },
  { id: 'case-02', tags: ['site-traffic', 'calltracking'] },
  { id: 'case-03', tags: ['site-traffic', 'b2b'] },
  { id: 'case-04', tags: ['site-traffic'] },
];

test('returns all cases when activeTag is all', () => {
  assert.equal(filterCasesByTag(SAMPLE_CASES, 'all').length, 4);
});

test('filters calltracking cases accurately', () => {
  const res = filterCasesByTag(SAMPLE_CASES, 'calltracking');
  assert.deepEqual(
    res.map((c) => c.id),
    ['case-01', 'case-02']
  );
});

test('filters b2b cases accurately', () => {
  const res = filterCasesByTag(SAMPLE_CASES, 'b2b');
  assert.deepEqual(
    res.map((c) => c.id),
    ['case-03']
  );
});
