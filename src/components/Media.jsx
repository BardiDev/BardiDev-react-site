import { useLanguage } from '../i18n.jsx';

export function Media({ image, eager = false, className = '' }) {
  const { asset, text } = useLanguage();
  if (!image?.src) return null;
  return <div className={'content-media ' + className}
      data-ratio={image.ratio} data-fit={image.fit} data-focus={image.focus}>
    <img src={asset(image.src)} alt={text(image.alt)} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" />
  </div>;
}
