import { HttpError } from './http.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let cachedKey;

export function base64(bytes) {
  if (bytes.toBase64) return bytes.toBase64();
  let binary = '';
  for (let index = 0; index < bytes.length; index += 8192) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 8192));
  }
  return btoa(binary);
}

function base64Url(value) {
  return base64(value).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function bytes(value) {
  return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), character => character.charCodeAt(0));
}

export function randomToken() {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)));
}

export async function digestToken(value) {
  return base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));
}

function keyFor(secret) {
  if (!cachedKey || cachedKey.secret !== secret) {
    let raw;
    try { raw = bytes(secret || ''); } catch { /* Treat malformed configuration as missing. */ }
    if (raw?.byteLength !== 32) throw new HttpError(503, 'notConfigured');
    cachedKey = {secret, key: crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt','decrypt'])};
  }
  return cachedKey.key;
}

function parameters(env, purpose, iv) {
  return {
    name: 'AES-GCM',
    iv,
    additionalData: encoder.encode(env.WORKER_ORIGIN + '|' + env.GITHUB_REPOSITORY_ID + '|' + purpose)
  };
}

export async function seal(env, purpose, payload) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(parameters(env, purpose, iv),
    await keyFor(env.SESSION_KEY), encoder.encode(JSON.stringify(payload)));
  return base64Url(iv) + '.' + base64Url(new Uint8Array(encrypted));
}

export async function unseal(env, purpose, value) {
  if (!value || value.length > 3500) return null;
  const key = await keyFor(env.SESSION_KEY);
  try {
    const [iv, encrypted, extra] = value.split('.');
    if (!iv || !encrypted || extra !== undefined) return null;
    const plain = await crypto.subtle.decrypt(parameters(env, purpose, bytes(iv)), key, bytes(encrypted));
    return JSON.parse(decoder.decode(plain));
  } catch {
    return null;
  }
}
