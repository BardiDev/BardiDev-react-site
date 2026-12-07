import { localText } from './localization.js';

export function searchKey(text) {
  return String(text || '').normalize('NFKC').toLowerCase()
    .replace(/[يى]/gu, 'ی').replace(/ك/gu, 'ک')
    .replace(/[\p{M}\u200c\u200d]/gu, '')
    .replace(/(^|[^\p{L}\p{N}])c(\+\+|#)(?![\p{L}\p{N}])/gu,
      (_, prefix, symbol) => prefix + (symbol === '#' ? 'csharp' : 'cplusplus'))
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function portfolioTools(entry, catalog = []) {
  const tools = new Map();
  for (const reference of entry.tools || []) {
    const key = searchKey(reference);
    if (!key) continue;
    const tool = catalog.find(item => item.id === reference || searchKey(item.id) === key) ||
      catalog.find(item => Object.values(item.name).some(name => searchKey(name) === key)) ||
      {id: reference, kind:'software', name:{en:reference}, icon:''};
    if (!tools.has(tool.id)) tools.set(tool.id, {...tool, reference});
  }
  return [...tools.values()];
}

export function portfolioTags(entry, language, fallback) {
  const tags = entry.tags || {};
  const list = tags[language] || tags[fallback] || tags.en || Object.values(tags)[0] || [];
  return list.filter((tag, index) => list.findIndex(item => searchKey(item) === searchKey(tag)) === index);
}

export function portfolioMatches(entry, catalog, {query = '', tool = '', tag = '', topic = ''} = {}) {
  const tools = portfolioTools(entry, catalog);
  const tags = Object.values(entry.tags || {}).flat();
  if (tool && !tools.some(item => item.id === tool)) return false;
  if (tag && !tags.some(item => searchKey(item) === searchKey(tag))) return false;
  const topics = Object.values(entry.topic || {});
  if (topic && !topics.some(item => searchKey(item) === searchKey(topic))) return false;
  const words = searchKey(query).split(' ').filter(Boolean);
  if (!words.length) return true;
  const searchable = searchKey([
    entry.slug,
    ...Object.values(entry.title),
    ...Object.values(entry.description),
    ...Object.values(entry.eyebrow),
    ...Object.values(entry.accent),
    ...tools.flatMap(item => [item.id, ...Object.values(item.name)]),
    ...topics,
    ...tags
  ].join(' '));
  return words.every(word => searchable.includes(word));
}

export function portfolioKeywords(entry, catalog, language, fallback) {
  const phrases = [
    ...portfolioTools(entry, catalog).map(tool => localText(tool.name, language, fallback)),
    ...portfolioTags(entry, language, fallback),
    localText(entry.topic, language, fallback)
  ];
  return [...new Set(phrases.filter(Boolean))];
}
