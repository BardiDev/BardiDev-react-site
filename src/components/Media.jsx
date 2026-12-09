import { avatarPath } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';

export function Media({ image, eager = false, className = '' }) {
  const { asset, text } = useLanguage();
  if (!image?.src) return null;
  const portrait = image.src === avatarPath;
  return <div className={'content-media ' + className}
      data-ratio={image.ratio} data-fit={image.fit} data-focus={image.focus}>
    <img src={asset(image.src)} alt={text(image.alt)}
      srcSet={portrait ? asset('/images/avatar-small.png') + ' 320w, ' + asset(avatarPath) + ' 600w' : undefined}
      sizes={portrait ? '(max-width: 760px) 240px, 355px' : undefined} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" />
  </div>;
}
