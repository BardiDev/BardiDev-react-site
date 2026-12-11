import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('contact bookmark and public links still work before JavaScript loads', async () => {
  const renderer = await createServer({
    mode: 'production', configLoader: 'runner', appType: 'custom',
    cacheDir: 'node_modules/.cache/bardidev-ssr-test',
    server: {middlewareMode: true, hmr: false, watch: null},
    optimizeDeps: {noDiscovery: true},
    ssr: {resolve: {externalConditions: ['node', 'module-sync']}}
  });
  try {
    const { renderPage } = await renderer.ssrLoadModule('/src/prerender.jsx');
    const { markup, pathname } = renderPage('/contact/');
    assert.equal((markup.match(/class="contact-dialog-sheet"/g) || []).length, 1);
    assert.doesNotMatch(markup, /<dialog\b|class="contact-page-hero"|class="home-hero/);
    const { contact } = JSON.parse(await readFile(new URL('../content/site.json', import.meta.url), 'utf8'));
    if (contact.publicEmail) assert.ok(markup.includes('href="mailto:' + contact.publicEmail.replaceAll('&', '&amp;') + '"'));
    const overview = renderPage('/work/').markup;
    assert.ok(overview.match(/<a\b[^>]*class="contact-nav-action"[^>]*>/)?.[0].includes('href="' + pathname + '"'));
  } finally {
    await renderer.close();
  }
});
