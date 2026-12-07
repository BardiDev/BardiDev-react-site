export function formattingLocale(language) {
  try {
    return Intl.getCanonicalLocales(language)[0] || 'en';
  } catch {
    return 'en';
  }
}

export function localText(value, language, fallback = 'en') {
  return value?.[language] || value?.[fallback] || value?.en || Object.values(value || {}).find(Boolean) || '';
}
