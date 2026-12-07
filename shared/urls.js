export const avatarPath = '/images/avatar.png';
export const builtInToolIcon = /^\/images\/tools\/[a-z0-9-]+\.png$/;
export const builtInDownloads = [
  '/downloads/level-design-brief.zip',
  '/downloads/trim-sheet-planner.zip',
  '/downloads/game-asset-handoff.zip'
];
export const projectRatios = ['16:9', '1:1'];
export const uploadPathPattern = /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|zip|pdf)$/;
export const builtInImages = [
  avatarPath,
  '/images/demo/environment.jpg',
  '/images/demo/lighting.jpg',
  '/images/demo/props.jpg',
  '/images/demo/character.jpg'
];

export function httpsUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://') || /[\s\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function imagePath(value) {
  return builtInImages.includes(value) ||
    (uploadPathPattern.test(value) && /\.(?:jpg|png|webp)$/.test(value)) ||
    Boolean(httpsUrl(value));
}

export function toolIconPath(value) {
  return builtInToolIcon.test(value) || imagePath(value);
}

export function localDownload(value) {
  return builtInDownloads.includes(value) || (uploadPathPattern.test(value) && value.endsWith('.zip'));
}

export function downloadPath(value) {
  return localDownload(value) || Boolean(httpsUrl(value));
}

export function localResumeDocument(value) {
  return uploadPathPattern.test(value) && value.endsWith('.pdf');
}

export function resumeDocumentPath(value) {
  return localResumeDocument(value) || Boolean(httpsUrl(value));
}

export function videoId(value, provider) {
  const url = httpsUrl(value);
  if (!url || url.port) return '';
  const segments = url.pathname.split('/').filter(Boolean);
  let candidate;
  if (provider === 'youtube') {
    if (url.hostname === 'youtu.be') candidate = segments[0];
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      candidate = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(segments[0]) && segments[1]);
    } else if (['www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(url.hostname) && segments[0] === 'embed') {
      candidate = segments[1];
    }
    return /^[\w-]{11}$/.test(candidate || '') ? candidate : '';
  }
  if (!['aparat.com', 'www.aparat.com', 'player.aparat.com'].includes(url.hostname)) return '';
  candidate = segments[0] === 'v' ? segments[1] : segments.join('/').startsWith('video/video/embed/videohash/') ? segments[4] : '';
  return /^[a-zA-Z0-9]{3,24}$/.test(candidate || '') ? candidate : '';
}

export function videoPage(value, provider) {
  const id = videoId(value, provider);
  if (!id) return '';
  return provider === 'aparat' ? 'https://www.aparat.com/v/' + id : 'https://www.youtube.com/watch?v=' + id;
}

export function videoEmbed(value, provider) {
  const id = videoId(value, provider);
  if (!id) return '';
  return provider === 'aparat'
    ? 'https://www.aparat.com/video/video/embed/videohash/' + id + '/vt/frame'
    : 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0';
}
