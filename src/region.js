import { apiOrigin } from './runtime.js';
import { withTimeout } from './with-timeout.js';

let detected;

export function browserRegion() {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Tehran' ? 'aparat' : null;
}

async function detect() {
  const fallback = browserRegion();
  if (!apiOrigin) return fallback;
  try {
    return await withTimeout(3000, async signal => {
      const response = await fetch(apiOrigin + '/api/video-source', {credentials:'omit', signal});
      const source = response.ok ? (await response.json())?.source : null;
      return source === 'aparat' || source === 'youtube' ? source : fallback;
    });
  } catch {
    return fallback;
  }
}

export function regionalProvider() {
  detected ??= detect();
  return detected;
}
