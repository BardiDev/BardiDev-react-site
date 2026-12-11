// Bundled WebP copies keep the original paths available to the editor and older browsers.
export const optimizedImageFiles = [
  '/images/avatar-small.webp',
  '/images/avatar.webp',
  '/images/demo/character.webp',
  '/images/demo/environment.webp',
  '/images/demo/lighting.webp',
  '/images/demo/props.webp',
  '/images/story/basalt.webp',
  '/images/story/cairn.webp',
  '/images/story/damavand-dawn.webp',
  '/images/story/devils-tower.webp',
  '/images/story/fukang.webp',
  '/images/story/little-space-rock.webp',
  '/images/story/pebble.webp'
];
const variants = new Set(optimizedImageFiles);

export function webpVariant(path) {
  if (!path || !/\.(?:jpg|png)$/.test(path)) return '';
  const optimized = path.replace(/\.(?:jpg|png)$/, '.webp');
  return variants.has(optimized) ? optimized : '';
}
