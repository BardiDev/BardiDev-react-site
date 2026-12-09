import { createContext, useContext, useEffect, useState } from 'react';
import initialSite from '../content/site.json';
import { localText } from '../shared/localization.js';
import { assetUrl } from './runtime.js';
import { browserRegion, regionalProvider } from './region.js';
import { en, fa } from './ui.js';

const LanguageContext = createContext(null);
const storageKey = 'bardidev-language';

export function LanguageProvider({ children, site = initialSite, locale, publicBase, stagedAssets, persist = true }) {
  const [preference, setPreference] = useState(null);
  const [regional, setRegional] = useState(null);
  const [enhanced, setEnhanced] = useState(false);
  useEffect(() => {
    if (!persist) return;
    let active = true;
    try { setPreference(localStorage.getItem(storageKey)); } catch { /* Storage can be unavailable in private browsing. */ }
    setEnhanced(true);
    setRegional(browserRegion());
    regionalProvider().then(provider => { if (active) setRegional(provider); });
    return () => { active = false; };
  }, [persist]);

  function setLanguage(id) {
    setPreference(id);
    if (persist) {
      try { localStorage.setItem(storageKey, id); } catch { /* The choice still applies on this page. */ }
    }
  }

  const language = site.languages.find(item => item.id === (locale || preference || (regional === 'aparat' ? 'fa' : ''))) ||
    site.languages.find(item => item.id === site.defaultLanguage) || site.languages[0];
  const { id: lang, dir } = language;
  useEffect(() => {
    if (!persist) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir, persist]);

  const value = {
    site, lang, dir, regional, setLanguage, enhanced: enhanced || !persist, preview: !persist,
    t: {...en, ...(lang === 'fa' ? fa : {}), ...site.translations[lang]},
    text: value => localText(value, lang, site.defaultLanguage),
    asset: value => stagedAssets?.[value]?.preview || assetUrl(value, publicBase)
  };
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('LanguageProvider is required.');
  return context;
}
