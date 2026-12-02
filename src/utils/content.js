export function localized(value, lang = 'en') {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[lang] ?? value.en ?? value.fa ?? '';
}

export function formatDate(date, lang = 'en') {
  if (!date) return '';
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(parsed);
}

export function youtubeId(value = '') {
  try {
    const url = new URL(value);
    if (url.hostname.includes('youtu.be')) return url.pathname.split('/').filter(Boolean)[0] || '';
    if (url.hostname.includes('youtube.com')) return url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).at(-1) || '';
  } catch { return ''; }
  return '';
}

export function isSafeAparatEmbed(value = '') {
  try {
    const url = new URL(value);
    return ['aparat.com', 'www.aparat.com', 'player.aparat.com'].includes(url.hostname) && url.protocol === 'https:';
  } catch { return false; }
}
