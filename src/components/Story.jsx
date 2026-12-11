import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../i18n.jsx';
import { ExternalLinks } from './Footer.jsx';
import { ActionIcon, ConnectionActions } from './ConnectionActions.jsx';
import { ContentHeader } from './ContentLayout.jsx';
import { Media } from './Media.jsx';
import './story.css';

import StoryGames from './StoryGames.jsx';
const latinDigits = value => value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15));
const chapterAnchor = id => 'story-chapter-' + id;

function StoryChapter({ chapter, period, title, description, index, chapterLabel }) {
  const quiet = Boolean(period) && period === title && !description;
  return <li id={chapterAnchor(chapter.id)} className="story-chapter" data-quiet={quiet || undefined}>
    {period && <div className="story-period-backdrop" data-long={Array.from(period).length > 6 || undefined}
      aria-hidden="true"><bdi dir={/^\d/.test(period) ? "ltr" : "auto"}>{period}</bdi></div>}
    <div className="story-chapter-content">
      <div className="story-chapter-copy">
        {!quiet && <div className="story-folio" aria-hidden="true">{chapterLabel} <bdi>{index}</bdi></div>}
        <h3 className={quiet ? 'visually-hidden' : undefined}>
          {period && period !== title && <span className="visually-hidden">{period} · </span>}{title || period}
        </h3>
        {description && <p className="story-chapter-description">{description}</p>}
      </div>
      {chapter.image?.src && <Media image={chapter.image} className="story-chapter-image" />}
    </div>
  </li>;
}

function useChapterEntrance(listRef, chapterIds, preview) {
  useEffect(() => {
    const list = listRef.current;
    if (preview || !list || !window.IntersectionObserver) return;

    const parts = [...list.querySelectorAll('.story-chapter-copy, .story-chapter-image')]
      .filter(part => !(part.classList.contains('story-chapter-copy') && part.closest('[data-quiet]')));
    const observer = new IntersectionObserver(entries => {
      for (const {isIntersecting, target} of entries) {
        if (!isIntersecting) continue;
        target.dataset.chapterEntrance = 'arrived';
        observer.unobserve(target);
      }
    }, {rootMargin:'0px 0px -9% 0px'});

    function showLinkedChapter() {
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.classList.contains('story-chapter') || !list.contains(target)) return;
      for (const part of parts) {
        if (!target.contains(part)) continue;
        delete part.dataset.chapterEntrance;
        observer.unobserve(part);
      }
    }

    // Leave already visible chapters in place during hydration and history restoration.
    for (const part of parts) {
      if (part.getBoundingClientRect().top < window.innerHeight) continue;
      part.dataset.chapterEntrance = 'pending';
      observer.observe(part);
    }
    showLinkedChapter();
    window.addEventListener('hashchange', showLinkedChapter);
    window.addEventListener('pageshow', showLinkedChapter);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', showLinkedChapter);
      window.removeEventListener('pageshow', showLinkedChapter);
      parts.forEach(part => delete part.dataset.chapterEntrance);
    };
  }, [listRef, chapterIds, preview]);
}

function Timeline({ chapters, headingId, gamesAfter, shelf }) {
  const { t, asset, lang, preview } = useLanguage();
  const listRef = useRef(null);
  const [current, setCurrent] = useState(null);
  const chapterIds = chapters.map(({chapter}) => chapter.id + ':' + (chapter.image?.src || '')).join('|');
  useChapterEntrance(listRef, chapterIds, preview);
  useEffect(() => {
    if (preview || !listRef.current || !window.IntersectionObserver) return;
    let observer;
    function observe() {
      observer?.disconnect();
      // Observe a single reading line so scrolling in either direction picks the same chapter.
      const height = document.documentElement.clientHeight;
      const top = Math.floor(height * .42);
      observer = new IntersectionObserver(entries => {
        const chapter = entries.find(entry => entry.isIntersecting);
        if (chapter) setCurrent(chapter.target.id);
      }, { rootMargin: '-' + top + 'px 0px -' + Math.max(0, height - top - 1) + 'px 0px' });
      Array.from(listRef.current.querySelectorAll('.story-chapter')).forEach(element => observer.observe(element));
    }
    observe();
    window.addEventListener('resize', observe);
    return () => { observer?.disconnect(); window.removeEventListener('resize', observe); };
  }, [chapterIds, gamesAfter, preview]);

  const numbers = new Intl.NumberFormat(lang, {minimumIntegerDigits:2, useGrouping:false});
  return <section id="story-timeline" className="story-timeline" aria-labelledby={headingId}>
    <div className="story-timeline-header">
      <h2 id={headingId}>{t.storyTimeline}</h2>
      <nav aria-labelledby={headingId}><ul className="story-chapter-links" role="list">
        {chapters.map(({ chapter, period, title }) => (period || title) &&
          <li key={chapter.id}><a href={'#' + chapterAnchor(chapter.id)}
            aria-current={(current || chapterAnchor(chapters[0].chapter.id)) === chapterAnchor(chapter.id) ? 'location' : undefined}>
            <bdi dir={/^\d/.test(period) ? "ltr" : "auto"}>{period || title}</bdi>
          </a></li>)}
      </ul></nav>
    </div>
    <ol className="story-chapters" role="list" ref={listRef}>
      {chapters.map((data, index) => <Fragment key={data.chapter.id}>
        <StoryChapter {...data} index={numbers.format(index + 1)} chapterLabel={t.storyChapter} />
        {gamesAfter === data.chapter.id && <li className="story-interlude">{shelf}</li>}
      </Fragment>)}
    </ol>
    {chapters.some(({chapter}) => chapter.image?.src.startsWith('/images/story/')) &&
      <a className="inline-link" href={asset('/images/story/CREDITS.txt')}>{t.storyImageCredit} <span aria-hidden="true">↗</span></a>}
  </section>;
}

export function StoryEndActions() {
  const { site, t, text } = useLanguage();
  const titleId = useId();
  const settings = site.story?.contact;
  if (settings?.visible === false) return null;

  const title = text(settings?.title) || t.storyContactTitle;
  const message = text(settings?.description) || t.storyContactDescription;
  const showSocial = settings?.showSocial === true && site.profile.links.length > 0;
  return <section className="story-end-actions" id="story-contact" aria-labelledby={titleId}
    data-layout={settings?.layout || 'split'} data-social={showSocial}>
    <div className="story-contact-main">
      <div className="story-contact-heading">
        <span className="story-contact-mark" aria-hidden="true"><ActionIcon /></span>
        <div>
          <h2 id={titleId}>{title}</h2>
          {settings?.showDescription !== false && message && <p>{message}</p>}
        </div>
      </div>
      <ConnectionActions showEmail={settings?.showEmail} showSupport={settings?.showSupport} />
    </div>
    {showSocial && <div className="story-contact-social">
      <p>{t.storyContactSocial}</p>
      <ExternalLinks links={site.profile.links} className="story-social-links" />
    </div>}
  </section>;
}

export default function Story({ entry }) {
  const { site, text, t } = useLanguage();
  const timelineHeadingId = useId();
  const gamesHeadingId = useId();
  const chapters = (site.story?.chapters ?? []).map(chapter => ({
    chapter, period: latinDigits(text(chapter.period)), title: text(chapter.title), description: text(chapter.text)
  })).filter(({ chapter, period, title, description }) => period || title || description || chapter.image?.src);
  const games = (site.story?.games ?? []).map(game => ({game, title: text(game.title)})).filter(game => game.title);

  const placement = site.story?.gamesPlacement || 'end';
  const after = chapters.find(({chapter}) => placement === 'after:' + chapter.id)?.chapter.id;
  const shelf = games.length > 0 && <StoryGames games={games} headingId={gamesHeadingId} />;
  return <div className="story">
    <div className="story-hero">
      <ContentHeader entry={entry || site.pages.about} profile />
      {(chapters.length > 0 || games.length > 0) && <nav className="story-jump" aria-label={t.about}>
        {chapters.length > 0 && <a className="inline-link" href="#story-timeline">
          {t.storyTimeline}<span aria-hidden="true">↓</span>
        </a>}
        {games.length > 0 && <a className="inline-link" href="#story-games">
          {t.storyGames}<span aria-hidden="true">↓</span>
        </a>}
      </nav>}
    </div>
    {placement === 'start' && shelf}
    {chapters.length > 0 && <Timeline chapters={chapters} gamesAfter={shelf && after} shelf={shelf} headingId={timelineHeadingId} />}
    {placement !== 'start' && !after && shelf}
  </div>;
}
