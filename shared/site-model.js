import { z } from 'zod';
import { entryRoute, pageRoutes, storeKinds } from './routes.js';
import { downloadPath, httpsUrl, imagePath, projectRatios, resumeDocumentPath, toolIconPath, uploadPathPattern, videoId } from './urls.js';

export const contentFile = 'content/site.json';
export const mediaLimit = 2 * 1024 * 1024;
export const publishLimit = 6 * 1024 * 1024;
export const pageKeys = Object.keys(pageRoutes);
export const collectionKeys = ['categories', 'projects', 'articles', 'resources'];
export const sectionKeys = ['featured', 'categories', 'journal', 'store', 'about', 'contact'];

const bounded = max => z.string().trim().max(max);
const localeId = z.string().regex(/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,2}$/);
const slug = z.string().max(75).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const localized = max => z.record(localeId, bounded(max));
const translatedTitle = localized(180).refine(value => Object.values(value).some(Boolean), 'At least one title is required.');
const url = bounded(1200).refine(value => Boolean(httpsUrl(value)), 'Enter an HTTPS URL.');
const publicEmail = z.union([z.literal(''), z.email().max(180)]);
const position = z.enum(['start', 'center', 'end']);
const link = z.strictObject({label: translatedTitle, url, iconId: z.union([z.literal(''), slug]).default('')});
const image = z.strictObject({
  src: bounded(1200).refine(imagePath, 'Choose an image or an HTTPS image URL.'),
  alt: localized(240),
  ratio: z.enum(projectRatios),
  fit: z.enum(['cover', 'contain']),
  focus: z.enum(['top', 'center', 'bottom'])
});
const blockBase = {
  id: z.string().regex(/^[a-zA-Z0-9-]{1,45}$/),
  width: z.enum(['full', 'half', 'narrow']),
  align: position
};
const videoLink = provider => bounded(800).refine(value => !value || Boolean(videoId(value, provider)), 'Enter a supported video URL.');
const block = z.discriminatedUnion('type', [
  z.strictObject({...blockBase, type: z.literal('heading'), text: translatedTitle}),
  z.strictObject({...blockBase, type: z.literal('text'), text: localized(8000)}),
  z.strictObject({...blockBase, type: z.literal('image'), image, caption: localized(300)}),
  z.strictObject({...blockBase, type: z.literal('video'), title: localized(180), youtube: videoLink('youtube'), aparat: videoLink('aparat')})
    .refine(value => Boolean(value.youtube || value.aparat), 'Add at least one video URL.'),
  z.strictObject({...blockBase, type: z.literal('link'), link}),
  z.strictObject({...blockBase, type: z.literal('section'), section: z.enum(sectionKeys)})
]);
const layout = {
  eyebrow: localized(90),
  title: translatedTitle,
  accent: localized(180),
  description: localized(2000),
  cover: image.nullable(),
  align: position,
  titlePosition: z.enum(['above', 'below', 'overlay']),
  blocks: z.array(block).max(50).refine(values => new Set(values.map(value => value.id)).size === values.length, 'Block IDs must be unique.')
};
const entry = {...layout, slug, published: z.boolean()};
const classification = {
  tools: z.array(bounded(75)).max(18).default([]),
  tags: z.record(localeId, z.array(bounded(60).min(1)).max(20)).default({})
};
const project = z.strictObject({
  ...entry, ...classification,
  category: slug, featured: z.boolean(), sample: z.boolean(), year: bounded(25)
});
const category = z.strictObject({...entry, ...classification});
export const toolKinds = ['software', 'skill', 'language', 'social'];
const software = z.strictObject({
  id: slug,
  kind: z.enum(toolKinds).default('software'),
  name: translatedTitle,
  icon: bounded(1200).refine(value => !value || toolIconPath(value), 'Choose a logo image or an HTTPS image URL.')
});
const libraryEntry = {...entry, ...classification, topic: localized(85).default({}), featured: z.boolean().default(false)};
const article = z.strictObject({
  ...libraryEntry, sample: z.boolean().default(false), date: z.string().date(), readingTime: z.number().int().min(0).max(240)
});
export const storeActions = ['view', 'download', 'store'];
const storeLink = link.extend({action: z.enum(storeActions).default('view')});
const resource = z.strictObject({
  ...libraryEntry,
  kind: z.enum(storeKinds).default('tool'),
  sample: z.boolean().default(false),
  links: z.array(storeLink).max(8).default([]),
  download: bounded(1200).refine(value => !value || downloadPath(value), 'Use HTTPS or upload a ZIP file.'),
  version: bounded(40)
});
const page = z.strictObject({...layout, emptyText: localized(300)});
const gamesPage = page.default(() => ({
  title:{en:'Games', fa:'بازی‌ها'},
  description:{en:'Find my games and their platform pages here.', fa:'بازی‌ها و لینک صفحهٔ آن‌ها در پلتفرم‌های مختلف اینجا قرار می‌گیرند.'},
  emptyText:{en:'Coming soon', fa:'به‌زودی'}, eyebrow:{}, accent:{}, align:'start', titlePosition:'above', cover:null, blocks:[]
}));
const locale = z.strictObject({id: localeId, label: bounded(50).min(1), dir: z.enum(['ltr', 'rtl'])});
const wallet = z.strictObject({
  label: translatedTitle,
  network: bounded(65).min(1),
  address: z.string().trim().regex(/^[A-Za-z0-9:_-]{16,160}$/, 'Enter a public wallet address.')
});

export function emptyResume() {
  return {published:false, summary:{}, document:'', experience:[]};
}

const workExperience = z.strictObject({
  id: slug,
  role: translatedTitle,
  organization: localized(150),
  location: localized(130),
  period: localized(100),
  description: localized(2500),
  url: bounded(1200).refine(value => !value || Boolean(httpsUrl(value)), 'Enter an HTTPS URL.')
});
const resume = z.strictObject({
  published: z.boolean(),
  summary: localized(3000),
  document: bounded(1200).refine(value => !value || resumeDocumentPath(value), 'Use HTTPS or upload a PDF.'),
  experience: z.array(workExperience).max(24)
    .refine(items => new Set(items.map(item => item.id)).size === items.length, 'Experience IDs must be unique.')
}).default(emptyResume);

const rawSiteSchema = z.strictObject({
  schemaVersion: z.literal(1),
  languages: z.array(locale).min(1).max(12),
  defaultLanguage: localeId,
  translations: z.record(localeId, z.record(z.string().regex(/^[a-z][a-zA-Z0-9]{1,50}$/), bounded(600))),
  profile: z.strictObject({
    name: bounded(80).min(1), role: translatedTitle, links: z.array(link).max(16), resume
  }),
  pages: z.strictObject(Object.fromEntries(pageKeys.map(key => [key, key === 'games' ? gamesPage : page]))),
  toolCatalog: z.array(software).max(120)
    .refine(items => new Set(items.map(item => item.id)).size === items.length, 'Software IDs must be unique.').default([]),
  categories: z.array(category).max(80),
  projects: z.array(project).max(300),
  articles: z.array(article).max(300),
  resources: z.array(resource).max(200),
  contact: z.strictObject({publicEmail, links: z.array(link).max(16)}),
  support: z.strictObject({wallets: z.array(wallet).max(12), links: z.array(link).max(16)})
});

function issue(ctx, path, message) {
  ctx.addIssue({code: 'custom', path, message});
}

export const siteSchema = rawSiteSchema.superRefine((site, ctx) => {
  const languageIds = new Set(site.languages.map(item => item.id));
  if (languageIds.size !== site.languages.length || !languageIds.has(site.defaultLanguage)) {
    issue(ctx, ['languages'], 'Language codes must be unique and include the default language.');
  }
  for (const key of collectionKeys) {
    const entries = site[key];
    if (new Set(entries.map(item => item.slug)).size !== entries.length) {
      issue(ctx, [key], 'Page addresses must be unique.');
    }
  }
  for (const [index, item] of site.resources.entries()) {
    if (item.kind === 'tool' && item.slug === 'games') issue(ctx, ['resources', index, 'slug'], 'This address is reserved.');
  }
  const categories = new Map(site.categories.map(item => [item.slug, item]));
  for (const [index, item] of site.projects.entries()) {
    const parent = categories.get(item.category);
    if (!parent || (item.published && !parent.published)) {
      issue(ctx, ['projects', index, 'category'], 'A published project needs a published category.');
    }
    if (item.slug === 'category') issue(ctx, ['projects', index, 'slug'], 'This address is reserved.');
  }
});

export const publishedSiteSchema = siteSchema.refine(
  site => collectionKeys.every(key => site[key].every(item => item.published)),
  'Published content cannot include drafts.'
).refine(({profile: {resume}}) => resume.published ||
  !(resume.document || resume.experience.length || Object.values(resume.summary).some(Boolean)), {
  path: ['profile', 'resume'], message: 'Published content cannot include a private resume.'
});

export function toPublishedSite(draft) {
  const site = {...draft};
  for (const key of collectionKeys) site[key] = draft[key].filter(item => item.published);
  if (!draft.profile.resume?.published) site.profile = {...draft.profile, resume:emptyResume()};
  return publishedSiteSchema.parse(site);
}

export function uploadedPaths(site) {
  const files = new Set();
  const add = value => {
    if (typeof value === 'string' && uploadPathPattern.test(value)) files.add(value);
  };
  for (const tool of site.toolCatalog || []) add(tool.icon);
  add(site.profile.resume?.document);
  const entries = [...Object.values(site.pages), ...collectionKeys.flatMap(key => site[key])];
  for (const entry of entries) {
    add(entry.cover?.src);
    add(entry.download);
    for (const block of entry.blocks) {
      if (block.type === 'image') add(block.image.src);
    }
  }
  return files;
}

export function publicRoutes(site) {
  const pages = new Map(pageKeys.map(id => [pageRoutes[id], site.pages[id]]));
  for (const key of collectionKeys) {
    for (const item of site[key]) {
      if (item.published) pages.set(entryRoute(key, item), item);
    }
  }
  return pages;
}
