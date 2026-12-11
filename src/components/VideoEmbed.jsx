import { useState } from 'react';
import { videoEmbed, videoPage } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { AssetImage } from './Media.jsx';

export default function VideoEmbed({ block, poster }) {
  const { t, text, preview, enhanced } = useLanguage();
  const [playing, setPlaying] = useState('');
  const title = text(block.title);
  const embed = videoEmbed(block.youtube);
  const source = videoPage(block.youtube);
  if (!embed) return preview ? <div className="video-loading">{t.noVideo}</div> : null;
  const active = !preview && playing === embed;

  function play(event) {
    if (!enhanced || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setPlaying(embed);
  }

  return <figure className="content-video">
    {active ? <div className="video-frame">
      <iframe src={embed + '&autoplay=1'} title={title || 'YouTube'}
        allow="autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </div> : <div className="video-loading video-poster">
      {poster?.src && <AssetImage className="video-poster-art" source={poster.src} alt="" eager />}
      {title && <strong>{title}</strong>}
      {preview ? <button className="button button-accent" disabled>{t.playYouTube}</button>
        : <a className="button button-accent" href={source} target="_blank" rel="noopener noreferrer" onClick={play}>
            <span className="video-play-symbol" aria-hidden="true" />{t.playYouTube}
          </a>}
    </div>}
    {!preview && <figcaption>
      {active && title && <span>{title}</span>}
      <a className="video-switch" href={source} target="_blank" rel="noopener noreferrer">
        {t.openVideoSource.replace('{provider}', 'YouTube')} <span aria-hidden="true">↗</span>
      </a>
    </figcaption>}
  </figure>;
}
