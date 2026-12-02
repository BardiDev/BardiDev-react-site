import { useEffect } from 'react';
import { siteConfig } from '../data/siteConfig.js';
export default function Meta({ title, description }) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${siteConfig.brand}` : `${siteConfig.name} — ${siteConfig.brand}`;
    document.title = fullTitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description || 'Portfolio, journal and digital resources by Kaveh Bardi.';
    let og = document.querySelector('meta[property="og:title"]');
    if (!og) { og = document.createElement('meta'); og.setAttribute('property', 'og:title'); document.head.appendChild(og); }
    og.content = fullTitle;
  }, [title, description]);
  return null;
}
