import { useEffect, useRef } from 'react';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';

export default function StoryGames({ games, headingId }) {
  const { t, preview } = useLanguage();
  const marquee = useRef(null);
  useEffect(() => {
    const shelf = marquee.current;
    if (!shelf || preview || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      shelf.dataset.visible = String(entry.isIntersecting);
    });
    observer.observe(shelf);
    return () => {
      observer.disconnect();
      delete shelf.dataset.visible;
    };
  }, [preview]);
  // Matching runs and a trailing gap make the loop seamless at every width.
  return <section className="story-games" id="story-games" aria-labelledby={headingId}>
    <div className="story-games-heading"><h2 id={headingId}>{t.storyGames}</h2></div>
    <div ref={marquee} className="story-marquee" dir="ltr" tabIndex={0} role="region" aria-labelledby={headingId}>
      <div className="story-game-track" style={{'--rail-duration': Math.max(28, games.length * 5) + 's'}}>
        {[false, true].map(duplicate => <ul key={String(duplicate)} className="story-game-rail" role="list" aria-hidden={duplicate || undefined}>
          {games.map(({game, title}) => <li key={game.id} className="story-game-poster">
            {game.image?.src ? <Media image={{...game.image, alt:{...game.title,...game.image.alt}}} className="story-game-art" />
              : <span className="story-game-empty"><bdi>{title}</bdi></span>}
          </li>)}
        </ul>)}
      </div>
    </div>
  </section>;
}
