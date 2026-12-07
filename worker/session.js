import { digestToken, randomToken, seal, unseal } from './crypto.js';
import { HttpError } from './http.js';

const SESSION = '__Host-bardi-session';
const SESSION_SECONDS = 3600;
const sessionToken = /^[A-Za-z0-9_-]{43}$/;
const now = () => Math.floor(Date.now() / 1000);

export function cookieValue(request, name) {
  return request.headers.get('Cookie')?.split(';').map(item => item.trim())
    .find(item => item.startsWith(name + '='))?.slice(name.length + 1);
}

export function cookie(name, value, duration, sameSite) {
  return name + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=' + sameSite + '; Max-Age=' + duration;
}

export const clearSession = () => cookie(SESSION, '', 0, 'Strict');

export function sessionDb(env) {
  if (!env.SESSION_DB?.prepare) throw new HttpError(503, 'notConfigured');
  return env.SESSION_DB;
}

export async function startSession(env, token, expiresIn) {
  const browserToken = randomToken();
  const hash = await digestToken(browserToken);
  const reportedLifetime = Number(expiresIn);
  const duration = Number.isFinite(reportedLifetime) && reportedLifetime > 0
    ? Math.max(1, Math.min(SESSION_SECONDS, Math.floor(reportedLifetime))) : SESSION_SECONDS;
  const expires = now() + duration;
  const ciphertext = await seal(env, 'session:' + hash, {token, owner: env.ADMIN_GITHUB_ID, expires});
  await sessionDb(env).prepare(
    'INSERT INTO admin_sessions (owner_id, session_hash, ciphertext, expires_at) VALUES (?, ?, ?, ?) ' +
    'ON CONFLICT(owner_id) DO UPDATE SET session_hash = excluded.session_hash, ciphertext = excluded.ciphertext, expires_at = excluded.expires_at'
  ).bind(env.ADMIN_GITHUB_ID, hash, ciphertext, expires).run();
  return cookie(SESSION, browserToken, duration, 'Strict');
}

async function sessionHash(request) {
  const token = cookieValue(request, SESSION);
  return sessionToken.test(token || '') ? digestToken(token) : null;
}

export async function requireSession(request, env) {
  const hash = await sessionHash(request);
  if (!hash) throw new HttpError(401, 'signInRequired');
  const row = await sessionDb(env).prepare(
    'SELECT ciphertext FROM admin_sessions WHERE owner_id = ? AND session_hash = ? AND expires_at > ?'
  ).bind(env.ADMIN_GITHUB_ID, hash, now()).first();
  const session = await unseal(env, 'session:' + hash, row?.ciphertext);
  if (!session || session.owner !== env.ADMIN_GITHUB_ID || !Number.isSafeInteger(session.expires) ||
      session.expires <= now() || typeof session.token !== 'string') {
    throw new HttpError(401, 'signInRequired');
  }
  return session;
}

export async function endSession(request, env) {
  const hash = await sessionHash(request);
  if (!hash) return null;
  const row = await sessionDb(env).prepare(
    'DELETE FROM admin_sessions WHERE owner_id = ? AND session_hash = ? RETURNING ciphertext'
  ).bind(env.ADMIN_GITHUB_ID, hash).first();
  const session = await unseal(env, 'session:' + hash, row?.ciphertext);
  return session?.owner === env.ADMIN_GITHUB_ID ? session.token : null;
}
