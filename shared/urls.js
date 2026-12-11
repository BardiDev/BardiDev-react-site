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
  '/images/demo/basalt-pass.svg',
  '/images/demo/character.jpg',
  '/images/story/pebble.jpg',
  '/images/story/cairn.jpg',
  '/images/story/basalt.jpg',
  '/images/story/mountain.jpg',
  '/images/story/little-space-rock.jpg',
  '/images/story/damavand-dawn.jpg',
  '/images/story/fukang.jpg',
  '/images/story/devils-tower.jpg'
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

export function videoId(value) {
  const url = httpsUrl(value);
  if (!url || url.port) return '';
  const [section, segment] = url.pathname.split('/').filter(Boolean);
  let candidate;
  if (url.hostname === 'youtu.be') candidate = section;
  else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
    candidate = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(section) && segment);
  } else if (['www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(url.hostname) && section === 'embed') {
    candidate = segment;
  }
  return /^[\w-]{11}$/.test(candidate || '') ? candidate : '';
}

export function videoPage(value) {
  const id = videoId(value);
  return id ? 'https://www.youtube.com/watch?v=' + id : '';
}

export function videoEmbed(value) {
  const id = videoId(value);
  return id ? 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0' : '';
}
