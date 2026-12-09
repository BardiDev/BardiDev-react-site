import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createWorker } from '../worker/index.js';

const site = JSON.parse(await readFile(new URL('../content/site.json', import.meta.url), 'utf8'));
const jpg = (await readFile(new URL('../public/images/demo/environment.jpg', import.meta.url))).toString('base64');
const avatar = await readFile(new URL('../public/images/avatar.png', import.meta.url));
const favicon = await readFile(new URL('../public/images/favicon.png', import.meta.url));
const revision = 'a'.repeat(40);
const nextRevision = 'b'.repeat(40);
const tree = 'c'.repeat(40);
const workerOrigin = 'https://bardidev.example.workers.dev';
const siteOrigin = 'https://portfolio-owner.github.io';
const profile = {id:314159};
const sessionToken = 'ghu_unit-test-example';
const csrfOrigin = {Origin:workerOrigin};
const jsonHeaders = {'Content-Type':'application/json'};
const baseEnv = {
  SITE_URL: siteOrigin + '/portfolio/',
  WORKER_ORIGIN: workerOrigin,
  GITHUB_BRANCH: 'main', GITHUB_REPOSITORY:'owner/portfolio', GITHUB_REPOSITORY_ID:'123',
  GITHUB_CLIENT_ID:'example-app', GITHUB_CLIENT_SECRET:'example-secret',
  ADMIN_GITHUB_ID:String(profile.id), SESSION_KEY:Buffer.alloc(32, 19).toString('base64'),
  AUTH_LIMIT:{limit:async () => ({success:true})}, CONTACT_LIMIT:{limit:async () => ({success:true})}
};

function sessionFixture() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      return {bind(owner, hash, value, expires) {
        return {
          async run() {
            assert.match(sql, /^INSERT INTO admin_sessions/);
            rows.set(owner, {hash, ciphertext:value, expires});
          },
          async first() {
            const row = rows.get(owner);
            if (!row || row.hash !== hash) return null;
            if (sql.startsWith('DELETE FROM')) rows.delete(owner);
            else if (row.expires <= value) return null;
            return {ciphertext:row.ciphertext};
          }
        };
      }};
    }
  };
}

function setup(options = {}) {
  const calls = [];
  const database = sessionFixture();
  const env = {...baseEnv, SESSION_DB:database, ...options.env};
  const pages = new URL(env.SITE_URL);
  const worker = createWorker(async (url, init) => {
    const parsed = new URL(url);
    calls.push({url:parsed, init});
    if (parsed.host === 'github.com' && parsed.pathname === '/login/oauth/access_token') {
      assert.equal(init.body.get('repository_id'), env.GITHUB_REPOSITORY_ID);
      assert.ok(init.body.get('code_verifier').length >= 43);
      return Response.json({access_token: sessionToken, expires_in: 28800});
    }
    if (parsed.host === 'api.github.com') {
      if (init.method === 'DELETE') return new Response(null, {status:204});
      assert.equal(init.headers.Authorization, 'Bearer ' + sessionToken);
      if (parsed.pathname === '/user') return Response.json(options.actor || profile);
      if (parsed.pathname === '/repos/owner/portfolio') return Response.json(options.repo || {id:123, permissions:{push:true}});
      if (parsed.pathname === '/repos/owner/portfolio/branches/main') {
        return Response.json({commit:{sha:revision,commit:{tree:{sha:tree}}}});
      }
      if (parsed.pathname.endsWith('/contents/content/site.json')) return Response.json(site);
      if (parsed.pathname.endsWith('/git/trees/' + tree)) return Response.json({tree:[]});
      if (parsed.pathname === '/graphql') return Response.json({data:{createCommitOnBranch:{commit:{oid:nextRevision}}}});
    }
    if (parsed.host === 'challenges.cloudflare.com') {
      return Response.json({success:true,action:'contact',hostname:options.verifiedHost || new URL(siteOrigin).hostname});
    }
    if (parsed.origin === pages.origin && parsed.pathname === pages.pathname + 'studio/') {
      return new Response('<title>Studio</title>', {headers:{'Content-Type':'text/html; charset=utf-8'}});
    }
    if (parsed.origin === pages.origin && parsed.pathname === pages.pathname + 'assets/Vazirmatn-test.woff2') {
      return new Response('fixture font', {headers:{'Content-Type':'application/octet-stream'}});
    }
    if (parsed.origin === pages.origin && parsed.pathname === pages.pathname + 'images/avatar.png') {
      return new Response(avatar, {headers:{'Content-Type':'image/png'}});
    }
    if (parsed.origin === pages.origin && parsed.pathname === pages.pathname + 'images/favicon.png') {
      return new Response(favicon, {headers:{'Content-Type':'image/png'}});
    }
    throw new Error('Unexpected fixture request: ' + url);
  });
  const send = (path, init, country) => {
    const request = new Request(env.WORKER_ORIGIN + path, init);
    if (country) Object.defineProperty(request, 'cf', {value:{country}});
    return worker.fetch(request,env);
  };
  return {send,calls,database};
}

async function signIn(send) {
  const start = await send('/auth/login');
  assert.equal(start.status,303);
  const target = new URL(start.headers.get('location'));
  const state = target.searchParams.get('state');
  assert.equal(target.searchParams.get('code_challenge_method'),'S256');
  const oauth = start.headers.getSetCookie()[0].split(';')[0];
  return send('/auth/callback?code=example-code&state=' + state, {headers:{Cookie:oauth}});
}

test('the editor serves with a restrictive policy and editing requires an authenticated session', async () => {
  const {send,calls} = setup();
  const studio = await send('/studio/');
  assert.equal(studio.status, 200);
  const csp = studio.headers.get('Content-Security-Policy');
  const nonce = csp.match(/script-src 'self' 'nonce-([^']+)'/)?.[1];
  assert.ok(nonce);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-(?:inline|eval)/);
  const nextStudio = await send('/studio/');
  const nextNonce = nextStudio.headers.get('Content-Security-Policy').match(/'nonce-([^']+)'/)?.[1];
  assert.notEqual(nonce, nextNonce);
  const protectedSite = await send('/api/admin/site');
  assert.equal(protectedSite.status,401);
  assert.equal((await protectedSite.json()).code,'signInRequired');
  assert.equal(calls.length,2);
  for (const [path, image] of [['avatar.png', avatar], ['favicon.png', favicon]]) {
    const response = await send('/portfolio/images/' + path);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'image/png');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), image);
  }
});

test('the custom studio domain proxies the apex Pages site and sends its own callback URL', async () => {
  const origin = 'https://studio.bardidev.ir';
  const publicSite = 'https://bardidev.ir/';
  const {send} = setup({env:{SITE_URL:publicSite, WORKER_ORIGIN:origin}});
  const landing = await send('/');
  assert.equal(landing.headers.get('location'), publicSite);
  const editor = await send('/studio/');
  assert.equal(editor.status, 200);
  assert.equal(editor.headers.get('Strict-Transport-Security'), 'max-age=31536000');
  const font = await send('/assets/Vazirmatn-test.woff2');
  assert.equal(font.status, 200);
  assert.equal(font.headers.get('Content-Type'), 'font/woff2');
  const start = await send('/auth/login');
  assert.equal(new URL(start.headers.get('location')).searchParams.get('redirect_uri'), origin + '/auth/callback');
});

test('GitHub sign-in binds a secure session to the authorized user and repository', async () => {
  const {send, database} = setup();
  const signed = await signIn(send);
  assert.equal(signed.headers.get('location'),'/studio/');
  const cookie = signed.headers.getSetCookie().find(item => item.startsWith('__Host-bardi-session='));
  assert.match(cookie,/HttpOnly; Secure; SameSite=Strict/);
  assert.ok(!cookie.includes(sessionToken));
  assert.ok(!JSON.stringify([...database.rows.values()]).includes(sessionToken));
  const row = database.rows.get(baseEnv.ADMIN_GITHUB_ID);
  assert.equal(row.hash.length, 43);
  assert.notEqual(row.hash, cookie.split(';')[0].split('=')[1]);
  const answer = await send('/api/admin/site',{headers:{Cookie:cookie.split(';')[0]}});
  assert.equal(answer.status,200);
  assert.equal((await answer.json()).revision,revision);
  const denied = await signIn(setup({actor:{id:271828}}).send);
  assert.equal(denied.headers.get('location'),'/studio/?login=denied');
  assert.equal(denied.headers.getSetCookie().some(item => item.startsWith('__Host-bardi-session=')),false);
  const wrongRepo = await signIn(setup({repo:{id:456, permissions:{push:true}}}).send);
  assert.equal(wrongRepo.headers.get('location'),'/studio/?login=denied');
});

test('a new sign-in replaces the browser session and logout invalidates it on the server', async () => {
  const {send, calls, database} = setup();
  const getCookie = response => response.headers.getSetCookie().find(item => item.startsWith('__Host-bardi-session=')).split(';')[0];
  const first = getCookie(await signIn(send));
  const next = getCookie(await signIn(send));
  assert.notEqual(first, next);
  assert.equal((await send('/api/admin/site', {headers:{Cookie:first}})).status, 401);
  assert.equal((await send('/api/admin/site', {headers:{Cookie:next}})).status, 200);
  const wrongOrigin = await send('/api/admin/logout', {method:'POST',headers:{Cookie:next,Origin:'https://example.invalid'}});
  assert.equal(wrongOrigin.status, 403);
  assert.equal(database.rows.size, 1);
  assert.equal((await send('/api/admin/logout', {method:'POST',headers:{Cookie:next,...csrfOrigin}})).status, 204);
  assert.equal((await send('/api/admin/site', {headers:{Cookie:next}})).status, 401);
  assert.equal(database.rows.size, 0);
  assert.ok(calls.some(call => call.init.method === 'DELETE' && call.url.pathname === '/applications/example-app/token'));
});

test('the Worker refuses expired sessions and a missing database never enables sign-in', async () => {
  const {send, database} = setup();
  const signed = await signIn(send);
  const Cookie = signed.headers.getSetCookie().find(item => item.startsWith('__Host-bardi-session=')).split(';')[0];
  database.rows.get(baseEnv.ADMIN_GITHUB_ID).expires = 0;
  assert.equal((await send('/api/admin/site',{headers:{Cookie}})).status, 401);
  assert.equal((await setup({env:{SESSION_DB:undefined}}).send('/auth/login')).status, 503);
});

test('publishing validates and commits portfolio images, catalog logos and the resume PDF together', async () => {
  const {send,calls} = setup();
  const signed = await signIn(send);
  const Cookie = signed.headers.getSetCookie().find(item => item.startsWith('__Host-bardi-session=')).split(';')[0];
  const next = structuredClone(site);
  const path = '/uploads/018d1234-1234-4123-8123-123456789abc.jpg';
  const resumePath = '/uploads/018d1234-1234-4123-8123-123456789abc.pdf';
  const logoPath = '/uploads/018d1234-1234-4123-8123-123456789abc.png';
  const pdf = Buffer.from('%PDF-1.7\n% Test file header\n').toString('base64');
  const logo = favicon.toString('base64');
  next.projects[0].cover.src = path;
  next.profile.resume = {published:true, summary:{}, document:resumePath, experience:[]};
  next.toolCatalog[0].icon = logoPath;
  const data = {site:next,assets:[{path,data:jpg},{path:resumePath,data:pdf},{path:logoPath,data:logo}],revision};
  const post = (body, origin) => send('/api/admin/site',{
    method:'POST', headers:{Cookie,...jsonHeaders,Origin:origin},body:JSON.stringify(body)
  });
  assert.equal((await post(data, 'https://example.invalid')).status,403);
  assert.equal((await post({...data,revision:nextRevision},workerOrigin)).status,409);
  const wrongFile = await post({...data,assets:[data.assets[0],{path:resumePath,data:jpg}]},workerOrigin);
  assert.equal(wrongFile.status,400);
  assert.equal((await wrongFile.json()).code,'invalidMedia');
  const ok = await post(data,workerOrigin);
  assert.equal(ok.status,201);
  assert.deepEqual(await ok.json(),{revision:nextRevision});
  const commits = calls.filter(call => call.url.pathname === '/graphql');
  assert.equal(commits.length,1);
  const payload = JSON.parse(commits[0].init.body).variables.input;
  assert.equal(payload.expectedHeadOid,revision);
  assert.deepEqual(payload.fileChanges.additions.map(file => file.path),['content/site.json','public'+path,'public'+resumePath,'public'+logoPath]);
  const committedSite = JSON.parse(Buffer.from(payload.fileChanges.additions[0].contents,'base64'));
  assert.equal(committedSite.projects[0].cover.src,path);
  assert.equal(committedSite.toolCatalog[0].icon,logoPath);
  const signOut = await send('/api/admin/logout',{method:'POST',headers:{Cookie,...csrfOrigin}});
  assert.ok(signOut.headers.get('Set-Cookie').includes('Max-Age=0'));
});

test('regional video selection and messages use the public site origin, with email delivered to the private recipient', async () => {
  const mail = [];
  const env = {
    CONTACT_FROM:'contact@sender.example', CONTACT_TO:'private@example.invalid', TURNSTILE_SECRET:'fixture',
    EMAIL:{send:async message => { mail.push(message); }}
  };
  const {send} = setup({env});
  for (const [country, provider] of [['IR','aparat'],['US','youtube'],[null,'youtube']]) {
    const response = await send('/api/video-source',{headers:{Origin:siteOrigin}},country);
    assert.equal((await response.json()).source,provider);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'),siteOrigin);
    assert.equal(response.headers.get('Cache-Control'),'no-store');
  }
  const preflight = await send('/api/contact',{method:'OPTIONS',headers:{Origin:siteOrigin}});
  assert.equal(preflight.status,204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),siteOrigin);
  const message = {name:'Preview', email:'visitor@example.invalid', message:'آ'.repeat(5000), token:'verification-fixture'};
  const post = (origin, sender = send) => sender('/api/contact',{
    method:'POST',headers:{...jsonHeaders,Origin:origin},body:JSON.stringify(message)
  });
  assert.equal((await post('https://example.invalid')).status,403);
  assert.equal((await post(siteOrigin,setup({env,verifiedHost:'example.invalid'}).send)).status,400);
  const accepted = await post(siteOrigin);
  assert.equal(accepted.status,201);
  assert.deepEqual(await accepted.json(),{ok:true});
  assert.equal(mail.length,1);
  assert.equal(mail[0].to,env.CONTACT_TO);
  assert.equal(mail[0].replyTo,message.email);
});
