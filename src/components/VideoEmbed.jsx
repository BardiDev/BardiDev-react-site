import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n.jsx';
import { isSafeAparatEmbed, youtubeId } from '../utils/content.js';

export default function VideoEmbed({ video }) {
  const { lang, t } = useLanguage();
  const [source, setSource] = useState('pending');
  useEffect(() => {
    let alive = true;
    fetch('/api/video-source', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error('region unavailable'); return response.json(); })
      .then(data => { if (alive) setSource(data.source === 'aparat' ? 'aparat' : 'youtube'); })
      .catch(() => { if (alive) setSource('youtube'); });
    return () => { alive = false; };
  }, []);
  if (source === 'pending') return <div className="video-loading">{t.videoLoading}</div>;
  const id = video.youtubeId || youtubeId(video.youtubeUrl || '');
  const embed = source === 'aparat' && isSafeAparatEmbed(video.aparatEmbedUrl || '')
    ? video.aparatEmbedUrl
    : source === 'youtube' && id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`
    : '';
  if (!embed) return <div className="video-loading">{t.videoUnavailable}</div>;
  return <div className="video-frame"><iframe src={embed} title={typeof video.title === 'string' ? video.title : (video.title?.[lang] || 'BardiDev video')} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>;
}
