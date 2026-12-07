import { uploadedPaths } from '../../shared/site-model.js';

let database;
function openDatabase() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('bardidev-studio', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { database = null; reject(request.error); };
  });
  return database;
}

export async function loadDraft(key) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction('drafts').objectStore('drafts').get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const previousDraftKey = key => key + '#previous';

function compactDraft(value) {
  const used = uploadedPaths(value.site);
  const assets = Object.fromEntries(Object.entries(value.assets).filter(([path]) => used.has(path)));
  return {...value, assets};
}

export async function saveDraft(key, value, previous) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('drafts', 'readwrite');
    const drafts = transaction.objectStore('drafts');
    if (previous) drafts.put(compactDraft(previous), previousDraftKey(key));
    drafts.put(compactDraft(value), key);
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error);
  });
}
