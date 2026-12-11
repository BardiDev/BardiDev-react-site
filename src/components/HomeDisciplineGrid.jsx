import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';

const focusLine = .66;

function categoryProjects(slug) {
  return pageRoutes.projects + '?' + new URLSearchParams({category: slug}) + '#project-results';
}

export default function HomeDisciplineGrid({ categories }) {
  const { text, preview } = useLanguage();
  const grid = useRef(null);
  const [pointerSlug, setPointerSlug] = useState('');
  const [keyboardSlug, setKeyboardSlug] = useState('');
  const [readingSlug, setReadingSlug] = useState('');
  const first = categories[0];
  const featured = categories.find(category => category.slug === (keyboardSlug || pointerSlug)) || first;
  const reading = categories.find(category => category.slug === readingSlug) || first;

  useEffect(() => {
    if (preview || !grid.current) return;
    const element = grid.current;
    const mobileMotion = window.matchMedia('(max-width: 700px) and (prefers-reduced-motion: no-preference)');
    const rows = [...element.querySelectorAll('[data-discipline]')];
    let frame = 0;
    let previousY = window.scrollY;
    let active = 0;
    let nextChange = 0;
    let settle = 0;

    function update(now) {
      frame = 0;
      if (!mobileMotion.matches || !rows.length) return;
      if (now < nextChange) {
        if (!settle) settle = window.setTimeout(() => { settle = 0; scroll(); }, nextChange - now);
        return;
      }
      const top = window.scrollY;
      const direction = Math.sign(top - previousY);
      previousY = top;
      if (!direction) return;
      const line = window.innerHeight * focusLine;
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom < line) return;
      let target = active;
      if (bounds.top > line) {
        if (direction > 0) return;
        target = 0;
      } else if (direction > 0) {
        while (target + 1 < rows.length && rows[target + 1].getBoundingClientRect().top <= line) target++;
      } else {
        const returnLine = line + 40;
        while (target > 0 && rows[target].getBoundingClientRect().top > returnLine) target--;
      }
      if (target === active) return;
      active = target;
      // Ignore scroll events caused by the cards changing height while the transition settles.
      nextChange = now + 420;
      setReadingSlug(rows[target].dataset.discipline);
    }

    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function updatePreference() {
      active = 0;
      setReadingSlug('');
      previousY = window.scrollY;
    }

    window.addEventListener('scroll', scroll, {passive: true});
    if (mobileMotion.addEventListener) mobileMotion.addEventListener('change', updatePreference);
    else mobileMotion.addListener(updatePreference);
    return () => {
      window.removeEventListener('scroll', scroll);
      if (mobileMotion.removeEventListener) mobileMotion.removeEventListener('change', updatePreference);
      else mobileMotion.removeListener(updatePreference);
      window.clearTimeout(settle);
      cancelAnimationFrame(frame);
    };
  }, [categories, preview]);

  if (!featured) return null;
  return <div ref={grid} className="discipline-grid home-discipline-grid"
    onPointerLeave={() => setPointerSlug('')}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardSlug('');
    }}>
    <article className="discipline-card home-discipline-feature">
      <Link to={categoryProjects(featured.slug)} className="discipline-item">
        <div className="home-feature-surface" key={featured.slug}>
          {featured.cover?.src && <Media image={featured.cover} className="home-discipline-cover" />}
        </div>
        <div className="home-feature-caption">
          <h3>{text(featured.title)}</h3>
          <p>{text(featured.description)}</p>
        </div>
        <span className="discipline-arrow" aria-hidden="true">↗</span>
      </Link>
    </article>
    <div className="home-discipline-list">
      {categories.map(category => <article className="discipline-card home-discipline-row" key={category.slug}
        data-discipline={category.slug}
        data-previewed={category === featured || undefined} data-reading={category === reading || undefined}
        onPointerEnter={event => {
          if (event.pointerType === 'mouse') {
            setKeyboardSlug('');
            setPointerSlug(category.slug);
          }
        }}>
        <Link className="discipline-item" to={categoryProjects(category.slug)}
          onFocus={event => {
            if (event.currentTarget.matches(':focus-visible')) setKeyboardSlug(category.slug);
          }}>
          {category.cover?.src && <Media image={category.cover} className="home-discipline-cover home-discipline-mobile-cover" />}
          <div className="home-discipline-grow" aria-hidden="true"><div /></div>
          <div className="home-discipline-label">
            {category.cover?.src && <Media image={category.cover} className="discipline-preview" />}
            <div><h3>{text(category.title)}</h3><p>{text(category.description)}</p></div>
            <span className="discipline-arrow" aria-hidden="true">↗</span>
          </div>
        </Link>
      </article>)}
    </div>
  </div>;
}
