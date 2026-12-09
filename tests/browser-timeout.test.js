import test from 'node:test';
import assert from 'node:assert/strict';
import { withTimeout } from '../src/with-timeout.js';

test('the browser timeout aborts an optional request without AbortSignal.timeout', async t => {
  t.mock.method(AbortSignal, 'timeout', () => { throw new Error('Unsupported browser API'); });
  assert.equal(await withTimeout(200, async signal => signal.aborted), false);
  await assert.rejects(withTimeout(10, signal => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), {once:true});
  })), {name:'AbortError'});
});
