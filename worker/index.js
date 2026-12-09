import { publishLimit } from '../shared/site-model.js';
import { httpsUrl } from '../shared/urls.js';
import { callback, login, logout } from './auth.js';
import { requireSession } from './session.js';
import { sendContact } from './contact.js';
import { commitSite, githubClient, readSite, validRepo } from './github.js';
import { allowOrigin, fetchOptions, HttpError, json, readJson, redirect } from './http.js';

function assetCsp(nonce) {
  return [
    "default-src 'none'", "script-src 'self'" + (nonce ? " 'nonce-" + nonce + "'" : ''),
    "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' https: data: blob:",
    "connect-src 'self'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'", "object-src 'none'"
  ].join('; ');
}

function createNonce() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
}

function siteSettings(request, env) {
  const site = httpsUrl(env.SITE_URL);
  const worker = httpsUrl(env.WORKER_ORIGIN);
  if (!site || site.search || site.hash || !site.pathname.endsWith('/') ||
      !worker || worker.origin !== env.WORKER_ORIGIN || worker.origin !== new URL(request.url).origin) {
    throw new HttpError(503, 'notConfigured');
  }
  return site;
}

function publicHeaders(request, site) {
  return request.headers.get('Origin') === site.origin
    ? {'Access-Control-Allow-Origin': site.origin, 'Vary': 'Origin'}
    : {'Vary': 'Origin'};
}

function withHeaders(response, values) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(values)) headers.set(name, value);
  return new Response(response.body, {status: response.status, headers});
}

function editorAsset(path, base) {
  if (!path.startsWith(base)) return '';
  const relativePath = path.slice(base.length);
  if (/^assets\/[A-Za-z0-9_-]+\.(?:js|css|woff2)$/.test(relativePath) ||
      ['images/avatar.png','images/favicon.png'].includes(relativePath)) {
    return relativePath;
  }
  return '';
}

async function studioFile(site, filename, fetcher) {
  const response = await fetcher(new URL(filename, site).href, fetchOptions());
  if (!response.ok) throw new HttpError(502, 'studioUnavailable');
  const type = response.headers.get('Content-Type') || '';
  const font = filename.endsWith('.woff2');
  const pattern = filename === 'studio/' ? /^text\/html/ : filename.endsWith('.js') ? /^(?:text|application)\/javascript/
    : filename.endsWith('.css') ? /^text\/css/ : filename.endsWith('.png') ? /^image\/png/
    : /^(?:font\/woff2|application\/(?:font-woff2|octet-stream))/;
  if (!pattern.test(type)) throw new HttpError(502, 'studioUnavailable');
  const nonce = filename === 'studio/' ? createNonce() : '';
  return new Response(response.body, {headers: {
    'Content-Type': font ? 'font/woff2' : type,
    'Cache-Control': filename === 'studio/' ? 'no-store' : 'public, max-age=3600',
    'Content-Security-Policy': assetCsp(nonce), 'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000',
    'X-Robots-Tag': 'noindex, nofollow', 'Cross-Origin-Resource-Policy': 'same-origin'
  }});
}

export function createWorker(fetcher = fetch) {
  const github = githubClient(fetcher);
  return {async fetch(request, env) {
    const {pathname} = new URL(request.url);
    const method = request.method;
    let cors = {};
    try {
      const site = siteSettings(request, env);
      if (pathname === '/api/video-source' || pathname === '/api/contact') {
        cors = publicHeaders(request, site);
        if (method === 'OPTIONS') {
          allowOrigin(request, site.origin);
          return new Response(null, {status: 204, headers: {
            ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600'
          }});
        }
        if (pathname === '/api/video-source' && method === 'GET') {
          return json({source: request.cf?.country === 'IR' ? 'aparat' : 'youtube'}, 200, cors);
        }
        if (pathname === '/api/contact' && method === 'POST') {
          return withHeaders(await sendContact(request, env, site, fetcher), cors);
        }
        throw new HttpError(405, 'methodDenied');
      }
      if (pathname.startsWith('/auth/') || pathname.startsWith('/api/admin/')) {
        if (!validRepo(env)) throw new HttpError(503, 'notConfigured');
        if (pathname === '/auth/login' && method === 'GET') return await login(request, env);
        if (pathname === '/auth/callback' && method === 'GET') return await callback(request, env, fetcher, github);
        if (pathname === '/api/admin/logout' && method === 'POST') return await logout(request, env, fetcher);
        if (pathname === '/api/admin/site') {
          if (method === 'POST') allowOrigin(request, env.WORKER_ORIGIN);
          const session = await requireSession(request, env);
          if (method === 'GET') return json(await readSite(env, github, session.token));
          if (method === 'POST') {
            const body = await readJson(request, publishLimit);
            return json(await commitSite(env, github, session.token, body), 201);
          }
        }
        throw new HttpError(404, 'notFound');
      }
      if (method === 'GET') {
        if (pathname === '/') return redirect(site.href);
        if (pathname === '/studio') return redirect('/studio/', [], 308);
        if (pathname === '/studio/') return await studioFile(site, 'studio/', fetcher);
        const file = editorAsset(pathname, site.pathname);
        if (file) return await studioFile(site, file, fetcher);
      }
      throw new HttpError(404, 'notFound');
    } catch (error) {
      if (error instanceof HttpError) return json({code: error.code, details: error.details}, error.status, cors);
      console.error('BardiDev Worker request failed:', error);
      return json({code: 'serviceUnavailable'}, 502, cors);
    }
  }};
}

export default createWorker();
