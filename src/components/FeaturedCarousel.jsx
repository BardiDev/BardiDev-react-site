import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { formattingLocale } from '../../shared/localization.js';
import { entryRoute } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { AssetImage, Media } from './Media.jsx';
import './featured-carousel.css';

const labelForSample = {articles:'demoArticle', resources:'demoDownload', projects:'demo'};
const reducedMotion = '(prefers-reduced-motion: reduce)';

export function featuredItems(items) {
  return items.filter(item => item.published && item.featured).slice(0, 4);
}

function FeaturedSlide({ item, type, action, inactive }) {
  const { site, t, text, lang } = useLanguage();
  const category = type === 'projects' && site.categories.find(entry => entry.slug === item.category);
  const topic = text(category?.title) || text(item.topic) || text(item.eyebrow);
  const description = text(item.description);
  return <article className="featured-panel" data-cover={Boolean(item.cover?.src)} aria-hidden={inactive || undefined} inert={inactive ? "" : undefined}>
    {item.cover?.src && <div className="featured-art"><Media image={item.cover} /></div>}
    <div className="featured-copy">
      {(topic || item.sample) && <div className="featured-meta">
        {topic && <p className="eyebrow">{topic}</p>}
        {item.sample && <span className="featured-sample">{t[item.kind === 'game' ? 'demo' : labelForSample[type]]}</span>}
      </div>}
      <h3>{text(item.title)}</h3>
      {description && <p className="featured-description">{description}</p>}
      {type === 'articles' && item.readingTime > 0 && <p className="featured-detail">
        {item.readingTime.toLocaleString(formattingLocale(lang))} {t.minRead}
      </p>}
      <Link className="button button-accent featured-action" to={entryRoute(type, item)} tabIndex={inactive ? -1 : undefined}>
        {action}<span aria-hidden="true">↗</span>
      </Link>
    </div>
  </article>;
}

function scrollToSlide(track, index, behavior) {
  const slide = track.children[index];
  if (!slide) return;
  const offset = slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
  track.scrollTo({left: track.scrollLeft + offset, behavior});
}

export default function FeaturedCarousel({ items, type, title, action, id, moreTo, autoRotate = false, navigation = 'thumbnails' }) {
  const { lang, dir, t, text, enhanced, preview } = useLanguage();
  const headingId = useId();
  const track = useRef(null);
  const playButton = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const multiple = items.length > 1;
  const controls = enhanced && multiple && !preview;
  const rotation = controls && autoRotate;
  const current = Math.min(index, items.length - 1);
  const canPlay = rotation && playing && visible && foreground && !hover;

  useEffect(() => {
    if (!rotation) return;
    const query = window.matchMedia(reducedMotion);
    setPlaying(!query.matches);
    const visibility = () => setForeground(!document.hidden);
    const motion = event => { if (event.matches) setPlaying(false); };
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .45), {threshold:.45})
      : null;
    visibility();
    observer?.observe(track.current);
    if (query.addEventListener) query.addEventListener('change', motion);
    else query.addListener(motion);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer?.disconnect();
      if (query.removeEventListener) query.removeEventListener('change', motion);
      else query.removeListener(motion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [rotation]);

  useEffect(() => {
    if (!canPlay) return;
    const timer = setTimeout(() => {
      const next = (current + 1) % items.length;
      scrollToSlide(track.current, next, next === 0 || window.matchMedia(reducedMotion).matches ? 'auto' : 'smooth');
    }, 6500);
    return () => clearTimeout(timer);
  }, [canPlay, current, items.length]);

  if (!items.length) return null;
  const number = value => value.toLocaleString(formattingLocale(lang));
  const compact = navigation === 'steps';
  const Thumbnail = controls ? 'button' : 'div';
  const slideLabel = (item, position) =>
    t.goToSlide.replace('{number}', number(position + 1)) + ' · ' + text(item.title);
  const playback = rotation && <button ref={playButton} className="featured-playback" type="button"
    aria-label={playing ? t.pauseSlides : t.playSlides} onClick={() => setPlaying(value => !value)}>
    <span data-playing={playing} aria-hidden="true" />
  </button>;

  function select(next) {
    setPlaying(false);
    scrollToSlide(track.current, (next + items.length) % items.length,
      window.matchMedia(reducedMotion).matches ? 'auto' : 'smooth');
  }

  function onScroll(event) {
    const element = event.currentTarget;
    const left = element.getBoundingClientRect().left;
    let matched = 0;
    let distance = Infinity;
    for (const [position, slide] of Array.from(element.children).entries()) {
      const candidate = Math.abs(slide.getBoundingClientRect().left - left);
      if (candidate < distance) { distance = candidate; matched = position; }
    }
    // Keep focus on the carousel if its focused link just scrolled out of view.
    const focused = document.activeElement;
    if (controls && focused !== element && element.contains(focused) && !element.children[matched].contains(focused)) {
      element.focus({preventScroll: true});
    }
    setIndex(matched);
  }

  function keys(event) {
    if (event.target !== track.current) return;
    const step = dir === 'rtl' ? -1 : 1;
    const next = {ArrowLeft:current - step, ArrowRight:current + step, Home:0, End:items.length - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  }

  return <section id={id} className="featured-carousel" data-showcase={type} aria-labelledby={headingId}
    onFocusCapture={rotation ? event => { if (event.target !== playButton.current) setPlaying(false); } : undefined}
    onPointerEnter={rotation ? event => { if (event.pointerType === 'mouse') setHover(true); } : undefined}
    onPointerLeave={rotation ? () => setHover(false) : undefined}>
    <div className="featured-heading">
      <h2 id={headingId}>{title}</h2>
      {moreTo && <Link className="inline-link" to={moreTo}>{t.viewAll} <span aria-hidden="true">↗</span></Link>}
      {!compact && playback}
    </div>
    <div className="featured-stage" data-stack={Math.min(3, items.length)}>
      <div ref={track} className="featured-track" tabIndex={multiple ? 0 : undefined}
        role={multiple ? 'group' : undefined} aria-label={multiple ? title : undefined}
        onScroll={multiple ? onScroll : undefined} onKeyDown={controls ? keys : undefined}
        onTouchStart={rotation ? () => setPlaying(false) : undefined}>
        {items.map((item, position) => <FeaturedSlide key={item.slug} item={item} type={type} action={action}
          inactive={controls && position !== current} />)}
      </div>
      {controls && <>
        <button className="featured-arrow featured-prev" type="button" aria-label={t.previousSlide}
          onClick={() => select(current - 1)}><span aria-hidden="true" /></button>
        <button className="featured-arrow featured-next" type="button" aria-label={t.nextSlide}
          onClick={() => select(current + 1)}><span aria-hidden="true" /></button>
      </>}
    </div>
    {multiple && (compact ? <div className="featured-controls">
      {playback}
      <div className="featured-steps" dir={dir}>
        {items.map((item, position) => controls
          ? <button key={item.slug} type="button" aria-label={slideLabel(item, position)}
              aria-current={current === position ? 'true' : undefined} onClick={() => select(position)}><span /></button>
          : <span key={item.slug} className="featured-static-step" data-first={position === 0} aria-hidden="true" />)}
      </div>
    </div> : <ul className="featured-picker">
      {items.map((item, position) => <li key={item.slug}>
        <Thumbnail className="featured-thumbnail" type={controls ? 'button' : undefined}
          aria-current={current === position ? 'true' : undefined}
          aria-label={controls ? slideLabel(item, position) : undefined}
          onClick={controls ? () => select(position) : undefined}>
          <span className="featured-thumbnail-art" aria-hidden="true">
            {item.cover?.src && <AssetImage source={item.cover.src} alt="" width="56" height="36" />}
          </span>
          <bdi>{text(item.title)}</bdi>
        </Thumbnail>
      </li>)}
    </ul>)}
    {controls && <span className="visually-hidden" aria-live={playing ? 'off' : 'polite'}>
      {t.slidePosition.replace('{number}', number(current + 1)).replace('{total}', number(items.length))}
    </span>}
  </section>;
}
