import { useState } from 'react';
import { videoEmbed, videoPage } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';

const providerTitle = {youtube:'YouTube', aparat:'Aparat'};

export default function VideoEmbed({ block }) {
  const { t, text, preview, regional } = useLanguage();
  const [playing, setPlaying] = useState('');
  const title = text(block.title);
  const embeds = {youtube:videoEmbed(block.youtube, 'youtube'), aparat:videoEmbed(block.aparat, 'aparat')};
  const providers = (regional === 'aparat' ? ['aparat','youtube'] : ['youtube','aparat'])
    .filter(provider => embeds[provider]);
  if (!providers.length) return <div className="video-loading">{t.noVideo}</div>;
  const selected = providers.includes(playing) ? playing : providers[0];
  const other = providers.find(provider => provider !== selected);
  const playLabel = provider => t[provider === 'aparat' ? 'playAparat' : 'playYouTube'];
  const frame = embeds[selected] + (selected === 'youtube' ? '&autoplay=1' : '?autoplay=true');

  return <figure className="content-video">
    {playing && !preview ? <div className="video-frame">
      <iframe key={selected} src={frame} title={title || providerTitle[selected]} loading="lazy"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </div> : <div className="video-loading video-poster">
      {title && <strong>{title}</strong>}
      <button className="button button-accent" type="button" onClick={() => setPlaying(selected)} disabled={preview}>
        <span className="video-play-symbol" aria-hidden="true" />{playLabel(selected)}
      </button>
    </div>}
    <figcaption>
      {playing && title && <span>{title}</span>}
      {!preview && <>
        {other && <button type="button" className="video-switch" onClick={() => setPlaying(other)}>{playLabel(other)}</button>}
        <a className="video-switch" href={videoPage(block[selected], selected)} target="_blank" rel="noopener noreferrer">
          {t.openVideoSource.replace('{provider}', providerTitle[selected])} <span aria-hidden="true">↗</span>
        </a>
      </>}
    </figcaption>
  </figure>;
}
