import { platformLogos } from '../shared/store-platforms.js';
import { access, copyFile, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer, loadEnv } from 'vite';
import { contentFile, publicRoutes, publishedSiteSchema, uploadedPaths } from '../shared/site-model.js';
import { localText } from '../shared/localization.js';
import { optimizedImageFiles } from '../shared/optimized-images.js';
import { builtInDownloads, builtInImages, builtInToolIcon, httpsUrl } from '../shared/urls.js';

const env = loadEnv('production', process.cwd(), 'VITE_');
const dist = process.env.BARDIDEV_OUT_DIR || 'dist';
const site = publishedSiteSchema.parse(JSON.parse(await readFile(contentFile, 'utf8')));
const homeHtml = await readFile(join(dist, 'index.html'), 'utf8');
const locale = site.languages.find(language => language.id === site.defaultLanguage);
const siteUrl = env.VITE_SITE_URL ? new URL(env.VITE_SITE_URL) : null;
const api = httpsUrl(env.VITE_API_ORIGIN);
const apiSource = api && api.origin === env.VITE_API_ORIGIN ? ' ' + api.origin : '';
const csp = [
  "default-src 'self'", "script-src 'self' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'", "img-src 'self' https: data:",
  "connect-src 'self'" + apiSource,
  'frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com',
  "object-src 'none'", "base-uri 'none'", "form-action 'self'"
].join('; ');
if (siteUrl && (siteUrl.protocol !== 'https:' || siteUrl.username || siteUrl.password ||
    siteUrl.search || siteUrl.hash || !siteUrl.pathname.endsWith('/'))) {
  throw new Error('VITE_SITE_URL must be the HTTPS site URL ending in a slash.');
}
if (!homeHtml.includes('<!--page-meta:start-->') || !homeHtml.includes('<!--page-content-->')) {
  throw new Error('The page metadata or content placeholder is missing.');
}

const escape = value => value.replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]
);
const text = value => localText(value, locale.id);
const canonical = route => siteUrl && new URL(route.replace(/^\//, ''), siteUrl).href;

function htmlFor(entry, route, renderPage) {
  const {pathname, markup} = renderPage(route);
  const title = entry ? text(entry.title) + ' · BardiDev' : '404 · BardiDev';
  const description = entry ? text(entry.description) : '';
  const url = entry && canonical(route);
  const image = url && entry.cover?.src ? canonical(entry.cover.src) : '';
  const meta = [
    '<meta http-equiv="Content-Security-Policy" content="' + escape(csp) + '" />',
    '<title>' + escape(title) + '</title>',
    description && '<meta name="description" content="' + escape(description) + '" />',
    '<meta property="og:title" content="' + escape(title) + '" />',
    description && '<meta property="og:description" content="' + escape(description) + '" />',
    url && '<link rel="canonical" href="' + escape(url) + '" />',
    url && '<meta property="og:url" content="' + escape(url) + '" />',
    image && '<meta property="og:image" content="' + escape(image) + '" />',
    !entry && '<meta name="robots" content="noindex" />'
  ].filter(Boolean).join('\n    ');
  return homeHtml
    .replace('lang="en" dir="ltr"', 'lang="' + locale.id + '" dir="' + locale.dir + '"')
    .replace(/<!--page-meta:start-->[\s\S]*?<!--page-meta:end-->/, () => meta)
    .replace('<div id="root">', () => '<div id="root" data-prerendered-path="' + escape(pathname) + '">')
    .replace('<!--page-content-->', () => markup);
}

const localFiles = new Set([...builtInImages, ...optimizedImageFiles, ...uploadedPaths(site), ...platformLogos]);
for (const tool of site.toolCatalog) {
  if (builtInToolIcon.test(tool.icon)) localFiles.add(tool.icon);
}
for (const resource of site.resources) {
  if (builtInDownloads.includes(resource.download)) localFiles.add(resource.download);
}
for (const file of localFiles) {
  await access(join(dist, file.slice(1)));
}
const pages = publicRoutes(site);
process.env.NODE_ENV ||= 'production';
const renderer = await createServer({
  mode: 'production', configLoader: 'runner', appType: 'custom',
  cacheDir: 'node_modules/.cache/bardidev-ssr-build',
  optimizeDeps: {noDiscovery:true},
  ssr: {resolve: {externalConditions:['node', 'module-sync']}},
  server: {middlewareMode:true, hmr:false, watch:null}
});
try {
  const {renderPage} = await renderer.ssrLoadModule('/src/prerender.jsx');
  for (const [route, entry] of pages) {
    const dir = join(dist, route.slice(1));
    await mkdir(dir, {recursive:true});
    await writeFile(join(dir, 'index.html'), htmlFor(entry, route, renderPage));
  }
  await writeFile(join(dist, '404.html'), htmlFor(null, '/404.html', renderPage));
} finally {
  await renderer.close();
}
await mkdir(join(dist, 'studio'), {recursive: true});
await copyFile(join(dist, 'studio.html'), join(dist, 'studio', 'index.html'));
await unlink(join(dist, 'studio.html'));
await writeFile(join(dist, '.nojekyll'), '');
const sitemap = siteUrl
  ? '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + [...pages.keys()].map(route => '  <url><loc>' + escape(canonical(route)) + '</loc></url>').join('\n') + '\n</urlset>\n'
  : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n';
await writeFile(join(dist, 'sitemap.xml'), sitemap);
await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (siteUrl ? 'Sitemap: ' + canonical('/sitemap.xml') + '\n' : ''));
console.log('Prepared ' + pages.size + ' static routes, the editor and a GitHub Pages 404.');
