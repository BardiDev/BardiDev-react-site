import { collectionKeys, publishLimit, toPublishedSite, uploadedPaths } from '../../shared/site-model.js';

export const createKeys = {categories:'addCategory', projects:'addProject', articles:'addArticle', resources:'addResource'};
const singular = {categories:'category', projects:'project', articles:'article', resources:'resource'};

export function makeEntry(site, group) {
  const all = site[group];
  let number = all.length + 1;
  while (all.some(item => item.slug === singular[group] + '-' + number)) number++;
  const entry = {
    tools: [], tags: {},
    slug: singular[group] + '-' + number, published: false,
    eyebrow: {}, title: {}, accent: {}, description: {}, cover: null, align: 'start', titlePosition: 'above', blocks: []
  };
  switch (group) {
    case 'projects':
      return {...entry, category: site.categories.find(item => item.published)?.slug || '', featured:false, sample:false, year:''};
    case 'articles':
      return {...entry, topic:{}, featured:false, sample:false, date: new Date().toISOString().slice(0,10), readingTime:0};
    case 'resources':
      return {...entry, topic:{}, kind:'tool', featured:false, sample:false, links:[], download:'', version:''};
    default:
      return entry;
  }
}

export function currentModel(snapshot) {
  return {
    site: snapshot.site,
    revision: snapshot.revision,
    baseline: snapshot.site,
    assets: {}
  };
}

const same = (first, second) => JSON.stringify(first) === JSON.stringify(second);

function mergeLocalItems(baseline, edited, current, identifier) {
  const previous = new Map(baseline.map(item => [item[identifier], item]));
  const latest = new Map(current.map(item => [item[identifier], item]));
  const editedIds = new Set(edited.map(item => item[identifier]));
  return [
    ...edited.map(item => {
      const id = item[identifier];
      return same(item, previous.get(id)) ? latest.get(id) || item : item;
    }),
    ...current.filter(item => !previous.has(item[identifier]) && !editedIds.has(item[identifier]))
  ];
}

function refreshLocalDraft(snapshot, draft) {
  const next = snapshot.site;
  const previous = draft.baseline;
  const edited = draft.site;
  const site = Object.fromEntries(Object.entries(next).map(([key, value]) =>
    [key, same(edited[key], previous[key]) ? value : edited[key] ?? value]));
  site.pages = Object.fromEntries(Object.entries(next.pages).map(([key, page]) =>
    [key, same(edited.pages?.[key], previous.pages?.[key]) ? page : edited.pages?.[key] ?? page]));
  for (const key of [...collectionKeys, 'toolCatalog']) {
    const identifier = key === 'toolCatalog' ? 'id' : 'slug';
    site[key] = mergeLocalItems(previous[key] || [], edited[key] || [], next[key] || [], identifier);
  }
  return {...draft, site, baseline:next, revision:snapshot.revision};
}

export function restoreModel(snapshot, draft) {
  if (!draft?.site || draft.site.schemaVersion !== snapshot.site.schemaVersion ||
      !collectionKeys.every(key => Array.isArray(draft.site[key]))) return currentModel(snapshot);
  if (snapshot.revision === 'local' && draft.revision === 'local') {
    if (same(draft.site, draft.baseline)) return currentModel(snapshot);
    if (draft.baseline && !same(draft.baseline, snapshot.site)) return refreshLocalDraft(snapshot, draft);
  }
  const revision = same(draft.baseline, snapshot.site) ? snapshot.revision : draft.revision;
  const site = {...draft.site, pages:{...snapshot.site.pages, ...draft.site.pages},
    toolCatalog:draft.site.toolCatalog ?? snapshot.site.toolCatalog ?? []};
  return {...draft, site, revision};
}

export function publishPayload(model) {
  const site = toPublishedSite(model.site);
  const files = uploadedPaths(site);
  const assets = Object.values(model.assets)
    .filter(asset => files.has(asset.path))
    .map(({path, data}) => ({path, data}));
  const payload = JSON.stringify({site, assets, revision: model.revision});
  if (new TextEncoder().encode(payload).byteLength > publishLimit) throw new Error('tooLarge');
  return {site, assets, payload};
}

export function commitAcknowledged(model, publication, revision) {
  const committed = new Set(publication.assets.map(asset => asset.path));
  const remaining = Object.fromEntries(Object.entries(model.assets).filter(([path]) => !committed.has(path)));
  return {...model, revision, baseline:publication.site, assets:remaining};
}
