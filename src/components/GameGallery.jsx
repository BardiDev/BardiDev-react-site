import { useId, useState } from 'react';
import { imagePath, videoPage } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';
import VideoEmbed from './VideoEmbed.jsx';

export function availableGameMedia(cover, items = []) {
  const valid = items.filter(item => item.type === 'image' ? imagePath(item.image?.src) : videoPage(item.youtube));
  if (!cover?.src || !imagePath(cover.src)) return valid;
  return [{id:'__cover', type:'image', image:cover}, ...valid];
}

export function gameMediaName(item, index, t, text) {
  if (item.id === '__cover') return t.gameCover;
  if (item.type === 'video') return text(item.title) || t.gameTrailer + ' ' + (index + 1);
  return text(item.caption) || text(item.image.alt) || t.gameScreenshot + ' ' + (index + 1);
}

function SlideThumb({ item }) {
  const { asset } = useLanguage();
  const picture = item.type === 'image' ? item.image : item.poster;
  // A trailer without a local poster has its own icon and loads no third-party art.
  const source = picture?.src?.startsWith('/') && asset(picture.src);
  return <>
    {source && <img src={source} alt="" loading="lazy" decoding="async" />}
    {item.type === 'video' || !source
      ? <span className="game-gallery-thumb-icon" aria-hidden="true">{item.type === 'video' ? '▶' : '▧'}</span>
      : null}
  </>;
}

export default function GameGallery({ media, label, selectedMedia }) {
  const { t, text, asset, dir, enhanced } = useLanguage();
  const stageId = useId();
  const [selected, setSelected] = useState('');
  const current = Math.max(0, media.findIndex(item => item.id === (selectedMedia ?? selected)));
  const active = media[current];
  if (!active) return null;

  function select(index) {
    setSelected(media[(index + media.length) % media.length].id);
  }

  return <section className="game-gallery" aria-label={t.gameMedia + ' · ' + label}>
    <div className="game-gallery-stage" id={stageId}>
      {active.type === 'image' ? <Media image={active.image} className="game-cover" eager />
        : <VideoEmbed key={active.id} block={active} poster={active.poster} />}
      {enhanced && media.length > 1 && <div className="game-gallery-arrows">
        <button type="button" onClick={() => select(current - 1)} aria-label={t.gameMediaPrevious} aria-controls={stageId}>
          <span aria-hidden="true">{dir === 'rtl' ? '›' : '‹'}</span>
        </button>
        <button type="button" onClick={() => select(current + 1)} aria-label={t.gameMediaNext} aria-controls={stageId}>
          <span aria-hidden="true">{dir === 'rtl' ? '‹' : '›'}</span>
        </button>
      </div>}
    </div>
    {active.type === 'image' && text(active.caption) && <p className="game-gallery-caption">{text(active.caption)}</p>}
    {media.length > 1 && <ol className="game-gallery-strip">
      {media.map((item, index) => {
        const label = gameMediaName(item, index, t, text);
        const common = {className:'game-gallery-thumb', title:label, 'aria-label':label};
        return <li key={item.id}>
          {enhanced ? <button {...common} type="button" aria-pressed={index === current} aria-controls={stageId} onClick={() => select(index)}>
            <SlideThumb item={item} />
          </button> : <a {...common} href={item.type === 'image' ? asset(item.image.src) : videoPage(item.youtube)}>
            <SlideThumb item={item} />
          </a>}
        </li>;
      })}
    </ol>}
    {enhanced && media.length > 1 && <p className="visually-hidden" role="status">{gameMediaName(active, current, t, text)} · {current + 1} / {media.length}</p>}
  </section>;
}
