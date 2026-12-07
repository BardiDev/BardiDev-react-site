import { allowOrigin, fetchOptions, HttpError, limitRequest, redirect } from './http.js';
import { digestToken, randomToken, seal, unseal } from './crypto.js';
import { clearSession, cookie, cookieValue, endSession, sessionDb, startSession } from './session.js';

const STATE = '__Host-bardi-oauth';
const STATE_SECONDS = 10 * 60;
const clearState = () => cookie(STATE, '', 0, 'Lax');
const callbackUrl = env => env.WORKER_ORIGIN + '/auth/callback';

function checkAuthConfig(env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !/^\d+$/.test(env.ADMIN_GITHUB_ID || '') ||
      !/^\d+$/.test(env.GITHUB_REPOSITORY_ID || '')) throw new HttpError(503, 'notConfigured');
  sessionDb(env);
}

export async function login(request, env) {
  checkAuthConfig(env);
  await limitRequest(request, env.AUTH_LIMIT, 'login');
  const verifier = randomToken();
  const state = randomToken();
  const target = new URL('https://github.com/login/oauth/authorize');
  target.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: callbackUrl(env),
    code_challenge: await digestToken(verifier),
    code_challenge_method: 'S256',
    state
  }).toString();
  const encrypted = await seal(env, STATE, {state, verifier, exp: Math.floor(Date.now() / 1000) + STATE_SECONDS});
  return redirect(target.href, [cookie(STATE, encrypted, STATE_SECONDS, 'Lax')]);
}

export async function callback(request, env, fetcher, github) {
  const denied = () => redirect('/studio/?login=denied', [clearState()]);
  let issuedToken;
  try {
    checkAuthConfig(env);
    await limitRequest(request, env.AUTH_LIMIT, 'callback');
    const params = new URL(request.url).searchParams;
    const state = await unseal(env, STATE, cookieValue(request, STATE));
    const code = params.get('code');
    if (!state || !Number.isSafeInteger(state.exp) || state.exp <= Date.now() / 1000 ||
        params.get('state') !== state.state || !code || code.length > 180) {
      return denied();
    }
    const response = await fetcher('https://github.com/login/oauth/access_token', fetchOptions({
      method: 'POST',
      headers: {'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code,
        redirect_uri: callbackUrl(env), code_verifier: state.verifier, repository_id: env.GITHUB_REPOSITORY_ID
      })
    }));
    if (!response.ok) return denied();
    const authorization = await response.json();
    if (typeof authorization.access_token !== 'string' || !authorization.access_token.startsWith('ghu_')) return denied();
    issuedToken = authorization.access_token;
    const actor = await github('user', issuedToken);
    if (String(actor.id) !== env.ADMIN_GITHUB_ID) throw new HttpError(403, 'signInRequired');
    const repo = await github('repos/' + env.GITHUB_REPOSITORY, issuedToken);
    if (String(repo.id) !== env.GITHUB_REPOSITORY_ID || repo.permissions?.push !== true) {
      throw new HttpError(403, 'repositoryDenied');
    }
    const session = await startSession(env, issuedToken, authorization.expires_in);
    return redirect('/studio/', [clearState(), session]);
  } catch {
    if (issuedToken) await revoke(env, fetcher, issuedToken);
    return denied();
  }
}

async function revoke(env, fetcher, token) {
  const credential = btoa(env.GITHUB_CLIENT_ID + ':' + env.GITHUB_CLIENT_SECRET);
  try {
    await fetcher('https://api.github.com/applications/' + encodeURIComponent(env.GITHUB_CLIENT_ID) + '/token', fetchOptions({
      method: 'DELETE', headers: {'Authorization':'Basic ' + credential, 'Content-Type':'application/json',
        'Accept':'application/vnd.github+json', 'X-GitHub-Api-Version':'2026-03-10', 'User-Agent':'BardiDev-Studio'},
      body: JSON.stringify({access_token: token})
    }));
  } catch { /* Ending the server-side session still succeeds if GitHub is unreachable. */ }
}

export async function logout(request, env, fetcher) {
  allowOrigin(request, env.WORKER_ORIGIN);
  const token = await endSession(request, env);
  if (token) await revoke(env, fetcher, token);
  return new Response(null, {status: 204, headers: {
    'Set-Cookie': clearSession(), 'Cache-Control': 'no-store', 'Strict-Transport-Security': 'max-age=31536000'
  }});
}
