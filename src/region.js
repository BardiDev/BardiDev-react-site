import { apiOrigin } from './runtime.js';

let detected;

export function regionalProvider() {
  if (!apiOrigin) return Promise.resolve(null);
  detected ??= fetch(apiOrigin + '/api/video-source', {
    credentials:'omit', signal:AbortSignal.timeout(3000)
  }).then(response => response.ok ? response.json() : null)
    .then(result => ['aparat', 'youtube'].includes(result?.source) ? result.source : null)
    .catch(() => null);
  return detected;
}
