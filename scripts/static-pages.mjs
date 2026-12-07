import { access, copyFile, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import { contentFile, publicRoutes, publishedSiteSchema, uploadedPaths } from '../shared/site-model.js';
import { localText } from '../shared/localization.js';
import { portfolioKeywords } from '../shared/portfolio.js';
import { builtInDownloads, builtInToolIcon, httpsUrl } from '../shared/urls.js';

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
  'frame-src https://www.youtube-nocookie.com https://www.aparat.com https://player.aparat.com https://challenges.cloudflare.com',
  "object-src 'none'", "base-uri 'none'", "form-action 'self'"
].join('; ');
if (siteUrl && (siteUrl.protocol !== 'https:' || siteUrl.username || siteUrl.password ||
    siteUrl.search || siteUrl.hash || !siteUrl.pathname.endsWith('/'))) {
  throw new Error('VITE_SITE_URL must be the HTTPS site URL ending in a slash.');
}
if (!homeHtml.includes('<!--page-meta:start-->') || !homeHtml.includes('<!--page-summary-->')) {
  throw new Error('The page metadata or summary placeholder is missing.');
}

const escape = value => value.replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]
);
const text = value => localText(value, locale.id);
const canonical = route => siteUrl && new URL(route.replace(/^\//, ''), siteUrl).href;
const base = env.VITE_BASE_PATH?.replace(/^\/+|\/+$/g, '');
const workHref = (base ? '/' + base : '') + '/work/';

function pageSummary(entry, route) {
  const fa = locale.id === 'fa';
  const workLabel = escape(fa ? 'مشاهدهٔ پورتفولیو' : 'Explore the portfolio');
  const start = '<main id="main-content" class="wrap-wide interior-page static-summary">';
  const workLink = '<a class="inline-link" href="' + escape(workHref) + '">' + workLabel + '</a>';
  if (!entry) {
    return start + '<header class="content-title page-intro"><h1>' +
      (fa ? 'این صفحه روی نقشه نیست.' : 'This page is off the map.') + '</h1></header>' + workLink + '</main>';
  }
  const title = escape(text(entry.title));
  const accent = text(entry.accent);
  const description = escape(text(entry.description));
  const role = route === '/' ? '<p class="eyebrow">' + escape(text(site.profile.role)) + '</p>' : '';
  const phrases = portfolioKeywords(entry, site.toolCatalog, locale.id, site.defaultLanguage);
  const keywords = phrases.length ? '<section class="portfolio-details portfolio-group"><h2>' +
    (fa ? 'نرم‌افزارها، مهارت‌ها و برچسب‌ها' : 'Software, skills and tags') +
    '</h2><ul class="portfolio-tags">' + phrases.map(phrase => '<li><span>' + escape(phrase) + '</span></li>').join('') + '</ul></section>' : '';
  return start + '<header class="content-title page-intro">' + role + '<h1>' + title +
    (accent ? '<br><em>' + escape(accent) + '</em>' : '') +
    '</h1>' + (description ? '<p class="page-description">' + description + '</p>' : '') +
    '</header>' + keywords + workLink + '</main>';
}

function htmlFor(entry, route) {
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
    .replace('<!--page-summary-->', () => pageSummary(entry, route));
}

const localFiles = new Set(uploadedPaths(site));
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
for (const [route, entry] of pages) {
  const dir = join(dist, route.slice(1));
  await mkdir(dir, {recursive: true});
  await writeFile(join(dir, 'index.html'), htmlFor(entry, route));
}
await writeFile(join(dist, '404.html'), htmlFor(null, '/404.html'));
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
