import assert from 'node:assert/strict';
import test from 'node:test';
import { importWithRetry } from './lazyRetry';

test('importWithRetry resolves immediately on first-attempt success', async () => {
  let calls = 0;
  const result = await importWithRetry(async () => {
    calls += 1;
    return 'loaded';
  });
  assert.equal(result, 'loaded');
  assert.equal(calls, 1);
});

test('importWithRetry recovers after transient dynamic import failures', async () => {
  let calls = 0;
  const result = await importWithRetry(
    async () => {
      calls += 1;
      if (calls < 3) {
        throw new TypeError('Failed to fetch dynamically imported module');
      }
      return { ok: true };
    },
    3,
    1
  );
  assert.deepEqual(result, { ok: true });
  assert.equal(calls, 3);
});

test('importWithRetry propagates error when all attempts fail', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      importWithRetry(
        async () => {
          calls += 1;
          throw new TypeError('Failed to fetch dynamically imported module');
        },
        2,
        1
      ),
    /Failed to fetch dynamically imported module/
  );
  assert.equal(calls, 2);
});
