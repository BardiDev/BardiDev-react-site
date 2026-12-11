import { avatarPath } from '../../shared/urls.js';
import { webpVariant } from '../../shared/optimized-images.js';
import { useLanguage } from '../i18n.jsx';
import './media.css';

const smallPortrait = '/images/avatar-small.png';
const portraitSizes = '(max-width: 760px) 240px, 355px';

export function AssetImage({ source, alt, eager = false, ...props }) {
  const { asset } = useLanguage();
  const portrait = source === avatarPath;
  const sizes = portrait ? portraitSizes : undefined;
  const srcSet = portrait ? asset(smallPortrait) + ' 320w, ' + asset(avatarPath) + ' 600w' : undefined;
  const variant = webpVariant(source);
  const image = <img {...props} src={asset(source)} srcSet={srcSet} sizes={sizes} alt={alt}
    loading={eager ? 'eager' : 'lazy'} fetchpriority={eager ? 'high' : 'low'}
    decoding="async" referrerPolicy="no-referrer" />;
  if (!variant) return image;
  const optimizedSources = portrait
    ? asset(webpVariant(smallPortrait)) + ' 320w, ' + asset(variant) + ' 600w'
    : asset(variant);
  return <picture className="asset-picture">
    <source type="image/webp" srcSet={optimizedSources} sizes={sizes} />
    {image}
  </picture>;
}

export function Media({ image, eager = false, className = '', interactive = false }) {
  const { text } = useLanguage();
  if (!image?.src) return null;
  function tilt(event) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const el = event.currentTarget, rect = el.getBoundingClientRect();
    el.style.setProperty('--portrait-x', (8 * ((event.clientX - rect.left) / rect.width - .5)).toFixed(1) + 'px');
    el.style.setProperty('--portrait-y', (8 * ((event.clientY - rect.top) / rect.height - .5)).toFixed(1) + 'px');
  }
  return <div onPointerMove={interactive ? tilt : undefined}
      onPointerLeave={interactive ? event => { event.currentTarget.style.removeProperty('--portrait-x'); event.currentTarget.style.removeProperty('--portrait-y'); } : undefined}
      className={'content-media ' + className}
      data-tilt={interactive || undefined} data-ratio={image.ratio} data-fit={image.fit} data-focus={image.focus}>
    <AssetImage source={image.src} alt={text(image.alt)} eager={eager} />
  </div>;
}
