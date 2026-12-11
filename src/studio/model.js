import { siteAppearance } from '../../shared/appearance.js';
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

function mergeLocalItems(baseline, edited, current, identifier, mergeEdited) {
  const previous = new Map(baseline.map(item => [item[identifier], item]));
  const latest = new Map(current.map(item => [item[identifier], item]));
  const editedIds = new Set(edited.map(item => item[identifier]));
  return [
    ...edited.map(item => {
      const id = item[identifier];
      if (same(item, previous.get(id))) return latest.get(id) || item;
      return mergeEdited && previous.has(id) && latest.has(id) ? mergeEdited(previous.get(id), item, latest.get(id)) : item;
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
  if (edited.appearance) {
    const baseline = siteAppearance(previous.appearance);
    const draftAppearance = siteAppearance(edited.appearance);
    const currentAppearance = siteAppearance(next.appearance);
    const localChanges = Object.fromEntries(Object.entries(draftAppearance).filter(([field, value]) => value !== baseline[field]));
    if (Object.keys(localChanges).length) site.appearance = {...currentAppearance, ...localChanges};
    else if (next.appearance) site.appearance = next.appearance;
    else delete site.appearance;
  }
  if (next.story && previous.story && edited.story) {
    // A changed chapter or title must not mask newly supplied game media.
    const mergeFields = (old, local, incoming) => ({...incoming, ...Object.fromEntries(
      Object.entries(local).filter(([field, value]) => !same(value, old[field]))
    )});
    site.story = mergeFields(previous.story, edited.story, next.story);
    for (const group of ['games', 'chapters']) {
      site.story[group] = mergeLocalItems(previous.story[group] || [], edited.story[group] || [], next.story[group] || [], 'id', mergeFields);
    }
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
    appearance:draft.site.appearance ?? snapshot.site.appearance,
    story:draft.site.story ?? snapshot.site.story,
    portfolio:draft.site.portfolio ?? snapshot.site.portfolio,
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
