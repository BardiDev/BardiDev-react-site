import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { formattingLocale } from '../../shared/localization.js';
import { entryRoute } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';
import './featured-carousel.css';

const sampleLabel = { articles: 'demoArticle', resources: 'demoDownload', projects: 'demo' };

const rotationDelay = 6500;
const reduceMotionQuery = '(prefers-reduced-motion: reduce)';

export function featuredItems(items) {
  return items.filter(item => item.published && item.featured).slice(0, 4);
}

export default function FeaturedCarousel({ items, type, title, action, id, moreTo, autoRotate = false, thumbnails = true }) {
  const { site, lang, t, text, preview } = useLanguage();
  const headingId = useId();
  const [selected, setSelected] = useState(null);
  const touch = useRef(null);
  const carousel = useRef(null);
  const rotateButton = useRef(null);
  const [playing, setPlaying] = useState(() => autoRotate && !preview && !window.matchMedia(reduceMotionQuery).matches);
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const currentIndex = Math.max(0, items.findIndex(item => item.slug === selected));
  const multiple = items.length > 1;
  const canRotate = autoRotate && multiple && !preview;
  const running = canRotate && playing && !hovering && inView && tabVisible;
  const nextSlug = multiple ? items[(currentIndex + 1) % items.length].slug : undefined;

  useEffect(() => {
    if (!canRotate) return;
    const reducedMotion = window.matchMedia(reduceMotionQuery);
    const onReducedMotion = event => { if (event.matches) setPlaying(false); };
    const onVisibilityChange = () => setTabVisible(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= .3),
      { threshold: .3 });
    observer.observe(carousel.current);
    reducedMotion.addEventListener('change', onReducedMotion);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener('change', onReducedMotion);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [canRotate]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setSelected(nextSlug), rotationDelay);
    return () => window.clearTimeout(timer);
  }, [running, nextSlug]);

  if (!items.length) return null;
  const current = items[currentIndex];
  const category = type === 'projects' && site.categories.find(item => item.slug === current.category);
  const topic = text(category?.title) || text(current.topic) || text(current.eyebrow);
  const description = text(current.description);

  function step(distance) {
    setPlaying(false);
    const next = (currentIndex + distance + items.length) % items.length;
    setSelected(items[next].slug);
  }

  function startSwipe(event) {
    touch.current = event.touches.length === 1 ? event.touches[0] : null;
  }

  function finishSwipe(event) {
    if (!touch.current) return;
    const { clientX, clientY } = event.changedTouches[0];
    const x = clientX - touch.current.clientX;
    const y = clientY - touch.current.clientY;
    touch.current = null;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) {
      step(Math.sign(x) * (getComputedStyle(event.currentTarget).direction === 'rtl' ? 1 : -1));
    }
  }

  return <section id={id} ref={carousel} className="featured-carousel" aria-labelledby={headingId} data-showcase={type}
    data-auto={autoRotate || undefined}
    onPointerEnter={canRotate ? event => { if (event.pointerType === 'mouse') setHovering(true); } : undefined}
    onPointerLeave={canRotate ? () => setHovering(false) : undefined}
    onFocusCapture={canRotate ? event => { if (event.target !== rotateButton.current) setPlaying(false); } : undefined}>
    <div className="featured-heading">
      <h2 id={headingId}>{title}</h2>
      <div className="featured-heading-actions">
        {moreTo && <Link className="inline-link" to={moreTo}>{t.viewAll} <span aria-hidden="true">↗</span></Link>}
        {multiple && <div className="featured-controls">
          {canRotate && <button ref={rotateButton} className="featured-playback" type="button"
            aria-label={playing ? t.pauseSlides : t.playSlides} onClick={() => setPlaying(value => !value)}>
            <span data-playing={playing} aria-hidden="true" />
          </button>}
          <button type="button" aria-label={t.previousSlide} onClick={() => step(-1)}><span aria-hidden="true">←</span></button>
          <button type="button" aria-label={t.nextSlide} onClick={() => step(1)}><span aria-hidden="true">→</span></button>
        </div>}
      </div>
    </div>
    <div className="featured-panel" key={current.slug} data-cover={Boolean(current.cover?.src)}>
      {current.cover?.src && <div className="featured-art"
        onTouchStart={multiple ? startSwipe : undefined} onTouchEnd={multiple ? finishSwipe : undefined}
        onTouchCancel={() => { touch.current = null; }}>
        <Media image={current.cover} eager={!canRotate || inView} />
      </div>}
      <div className="featured-copy">
        {(topic || current.sample) && <div className="featured-meta">
          {topic && <p className="eyebrow">{topic}</p>}
          {current.sample && <span className="featured-sample">{t[current.kind === 'game' ? 'demo' : sampleLabel[type]]}</span>}
        </div>}
        <h3>{text(current.title)}</h3>
        {description && <p className="featured-description">{description}</p>}
        {type === 'articles' && current.readingTime > 0 && <p className="featured-detail">
          {current.readingTime.toLocaleString(formattingLocale(lang))} {t.minRead}
        </p>}
        <Link className="button button-accent featured-action" to={entryRoute(type, current)}>
          {action}<span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
    {multiple && thumbnails &&
      <ul className="featured-picker">
        {items.map(item => <li key={item.slug}>
          <button type="button" className="featured-choice" aria-pressed={item.slug === current.slug}
            onClick={() => setSelected(item.slug)}>
            <span className="featured-thumb" aria-hidden="true"><Media image={item.cover} /></span>
            <span className="featured-choice-title">{text(item.title)}</span>
          </button>
        </li>)}
      </ul>}
    {multiple && <p className="visually-hidden" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">{text(current.title)}</p>}
  </section>;
}
