export const basePath = import.meta.env.BASE_URL;
export const apiOrigin = import.meta.env.VITE_API_ORIGIN || '';
export const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
export const siteUrl = import.meta.env.VITE_SITE_URL || '';
export const studioUrl = apiOrigin ? apiOrigin + '/studio/' : basePath + 'studio/';

export function assetUrl(source, publicBase = basePath) {
  return source?.startsWith('/') ? publicBase + source.slice(1) : source || '';
}
