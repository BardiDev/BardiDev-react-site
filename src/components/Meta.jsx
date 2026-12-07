import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { siteUrl } from '../runtime.js';

function setTag(selector, tagName, key, name, property, value) {
  let tag = document.head.querySelector(selector);
  if (!value) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement(tagName);
    tag.setAttribute(key, name);
    document.head.append(tag);
  }
  tag.setAttribute(property, value);
}

export default function Meta({ entry, missing = false }) {
  const { text, t, preview } = useLanguage();
  const { pathname } = useLocation();
  const title = (missing ? t.notFoundTitle : text(entry?.title)) + ' · BardiDev';
  const description = missing ? t.notFoundText : text(entry?.description);
  useEffect(() => {
    if (preview) return;
    const canonical = !missing && siteUrl ? new URL(pathname.replace(/^\//, ''), siteUrl).href : '';
    document.title = title;
    setTag('meta[name="description"]', 'meta', 'name', 'description', 'content', description);
    setTag('meta[property="og:title"]', 'meta', 'property', 'og:title', 'content', title);
    setTag('meta[property="og:description"]', 'meta', 'property', 'og:description', 'content', description);
    setTag('meta[property="og:url"]', 'meta', 'property', 'og:url', 'content', canonical);
    setTag('link[rel="canonical"]', 'link', 'rel', 'canonical', 'href', canonical);
    const image = entry?.cover?.src;
    const imageUrl = image && siteUrl ? new URL(image.replace(/^\//, ''), siteUrl).href : '';
    setTag('meta[property="og:image"]', 'meta', 'property', 'og:image', 'content', imageUrl);
    setTag('meta[name="robots"]', 'meta', 'name', 'robots', 'content', missing ? 'noindex' : '');
  }, [title, description, pathname, entry, missing, preview]);
  return null;
}
