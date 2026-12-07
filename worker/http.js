export class HttpError extends Error {
  constructor(status, code, details) {
    super(code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function json(payload, status = 200, headers = {}) {
  return Response.json(payload, {
    status,
    headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Strict-Transport-Security': 'max-age=31536000', ...headers}
  });
}

export function redirect(location, cookies = [], status = 303) {
  const headers = new Headers({'Location': location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000'});
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, {status, headers});
}

export async function readJson(request, maxBytes) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new HttpError(415, 'jsonRequired');
  }
  if (Number(request.headers.get('content-length')) > maxBytes) throw new HttpError(413, 'tooLarge');
  if (!request.body) throw new HttpError(400, 'invalidJson');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new HttpError(413, 'tooLarge');
      }
      chunks.push(value);
    }
    const data = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { data.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(data));
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'invalidJson');
  } finally {
    reader.releaseLock();
  }
}

export function allowOrigin(request, origin) {
  if (request.headers.get('Origin') !== origin) throw new HttpError(403, 'originDenied');
}

export async function limitRequest(request, binding, prefix) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (!binding) throw new HttpError(503, 'notConfigured');
  if (!(await binding.limit({key: prefix + ':' + ip})).success) throw new HttpError(429, 'rateLimited');
}

export function fetchOptions(options = {}) {
  return {redirect: 'error', signal: AbortSignal.timeout(18000), ...options};
}
