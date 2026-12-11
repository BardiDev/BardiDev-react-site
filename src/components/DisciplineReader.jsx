import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { disciplineMedia, readingIndex } from '../../shared/discipline.js';
import { portfolioTools } from '../../shared/portfolio.js';
import { entryRoute, pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import ProjectPlate from './ProjectPlate.jsx';
import { ToolRow } from './PortfolioDetails.jsx';
import VideoEmbed from './VideoEmbed.jsx';

function DisciplineGallery({ media, expanded, layout = 'slides' }) {
  const { enhanced, t, text, lang } = useLanguage();
  const [selected, setSelected] = useState(0);
  const current = Math.min(selected, media.length - 1);
  const fraction = number => new Intl.NumberFormat(lang).format(number);
  if (!media.length) return null;
  return <div className="discipline-gallery" data-enhanced={enhanced} data-layout={layout}>
    {media.map(({key, block, project}, index) => <div key={key} className="discipline-frame" data-width={block.width || 'half'} hidden={layout === 'slides' && enhanced && index !== current}>
      {block.type === 'video'
        ? <><VideoEmbed key={expanded && (layout === 'grid' || index === current) ? 'active' : 'idle'} block={block} />
            {project && <Link className="inline-link" to={entryRoute('projects', project)}>{text(project.title)} ↗</Link>}</>
        : <ProjectPlate image={block.image} project={project} caption={text(block.caption)} />}
    </div>)}
    {layout === 'slides' && enhanced && media.length > 1 && <div className="discipline-gallery-nav">
      <button type="button" aria-label={t.previousSlide} onClick={() => setSelected((current + media.length - 1) % media.length)}>
        <span aria-hidden="true">‹</span>
      </button>
      <span aria-live="polite">{fraction(current + 1)} / {fraction(media.length)}</span>
      <button type="button" aria-label={t.nextSlide} onClick={() => setSelected((current + 1) % media.length)}>
        <span aria-hidden="true">›</span>
      </button>
    </div>}
  </div>;
}

export function Discipline({ category, projects, number, expanded, onSelect }) {
  const { site, t, text } = useLanguage();
  const href = pageRoutes.projects + '?' + new URLSearchParams({category:category.slug});
  const practice = text(category.practice);
  const tools = portfolioTools(category, site.toolCatalog).filter(tool => tool.kind === 'software' || tool.kind === 'language');
  const media = disciplineMedia(category, projects);
  const unpictured = projects.filter(project => !media.some(frame => frame.project === project));
  return <details className="portfolio-discipline" name="portfolio-disciplines" id={'discipline-' + category.slug}
    data-slug={category.slug} open={expanded}>
    <summary onClick={event => { event.preventDefault(); onSelect(category.slug, event.currentTarget); }}>
      <span className="discipline-number" aria-hidden="true">{number}</span>
      <span className="portfolio-discipline-heading">
        <strong>{text(category.title)}</strong>
        {text(category.description) && <span>{text(category.description)}</span>}
      </span>
      <span className="portfolio-disclosure" aria-hidden="true" />
    </summary>
    <div className="portfolio-discipline-content" data-media={media.length > 0}>
      <DisciplineGallery media={media} expanded={expanded} layout={category.galleryLayout} />
      <div className="discipline-notes">
        {practice && <div><p className="eyebrow">{t.portfolioPractice}</p><p className="discipline-practice">{practice}</p></div>}
        {tools.length > 0 && <div><p className="eyebrow">{t.tools}</p>
          <ToolRow items={tools} label={t.tools} collection="projects" heading={false} /></div>}
        {unpictured.length > 0 && <div className="discipline-projects"><p className="eyebrow">{t.featured}</p>
          {unpictured.map(project => <Link key={project.slug} to={entryRoute('projects', project)}>{text(project.title)} <span aria-hidden="true">↗</span></Link>)}
        </div>}
        <div className="portfolio-discipline-links">
          <Link className="inline-link" to={href}>{t.portfolioCategoryProjects} <span aria-hidden="true">↗</span></Link>
          <Link className="inline-link" to={entryRoute('categories', category)}>{t.portfolioCategoryDetails} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </div>
  </details>;
}

export default function DisciplineReader({ categories, featured }) {
  const { t, lang, preview, enhanced } = useLanguage();
  const { hash } = useLocation();
  const list = useRef(null);
  const [expanded, setExpanded] = useState(categories[0]?.slug || '');
  const [follow, setFollow] = useState(true);
  const manual = useRef(null);
  const lastChoice = useRef('');
  const previousY = useRef(0);
  const format = new Intl.NumberFormat(lang, {minimumIntegerDigits:2});

  // Reveal the rule and typography as each heading enters the viewport. This uses
  // IntersectionObserver so Safari and Chromium share the same choreography.
  useEffect(() => {
    if (!enhanced || preview || !list.current || !window.IntersectionObserver) return;
    const headings = [...list.current.querySelectorAll(':scope > details > summary')];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.dataset.arrived = 'true';
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -3% 0px'});
    headings.forEach(heading => observer.observe(heading));
    return () => observer.disconnect();
  }, [categories.length, enhanced, preview]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function preference() { setFollow(!media.matches); }
    preference();
    if (media.addEventListener) {
      media.addEventListener('change', preference);
      return () => media.removeEventListener('change', preference);
    }
    media.addListener(preference);
    return () => media.removeListener(preference);
  }, []);

  useEffect(() => {
    const row = hash && Array.from(list.current?.children || []).find(item => item.id === hash.slice(1));
    if (!row || preview) return;
    setExpanded(row.dataset.slug);
    lastChoice.current = row.dataset.slug;
    manual.current = row.dataset.slug;
    const frame = requestAnimationFrame(() => {
      row.scrollIntoView({block:'start', behavior:'auto'});
      previousY.current = window.scrollY;
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, preview]);

  function changeAt(summary, next) {
    // Collapsing an earlier row removes its height. Keep the reader's chosen heading
    // at the same screen position instead of jumping over the next piece of work.
    const top = summary.getBoundingClientRect().top;
    flushSync(() => setExpanded(next));
    const shift = summary.getBoundingClientRect().top - top;
    if (Math.abs(shift) > 1) window.scrollBy(0, shift);
    previousY.current = window.scrollY;
  }

  useEffect(() => {
    if (!follow || !enhanced || preview || !list.current) return;
    let frame = 0;
    const rows = Array.from(list.current.children);
    const headers = rows.map(row => row.querySelector('summary'));
    previousY.current = window.scrollY;
    function read() {
      frame = 0;
      const delta = window.scrollY - previousY.current;
      if (Math.abs(delta) < 2) return;
      previousY.current = window.scrollY;
      const line = Math.max(100, Math.round(window.innerHeight * .44));
      const index = readingIndex(headers.map(header => header.getBoundingClientRect().top), list.current.getBoundingClientRect().bottom, line);
      if (index < 0) { lastChoice.current = ''; manual.current = null; return; }
      const row = rows[index];
      const slug = row.dataset.slug;
      if (slug === lastChoice.current) return;
      const lock = rows.findIndex(item => item.dataset.slug === manual.current);
      if (lock >= 0 && (delta > 0 ? index <= lock : index >= lock)) return;
      // A focused link, player, or control should never disappear under the keyboard.
      const focused = document.activeElement;
      if (focused?.closest('.portfolio-discipline[open] .portfolio-discipline-content') &&
          (focused.matches(':focus-visible') || focused.tagName === 'IFRAME')) return;
      manual.current = null;
      lastChoice.current = slug;
      if (!row.open) changeAt(headers[index], slug);
    }
    function scroll() { if (!frame) frame = requestAnimationFrame(read); }
    window.addEventListener('scroll', scroll, {passive:true});
    return () => { window.removeEventListener('scroll', scroll); cancelAnimationFrame(frame); };
  }, [enhanced, follow, preview, categories.length]);

  function select(slug, summary) {
    manual.current = slug;
    lastChoice.current = slug;
    changeAt(summary, summary.parentElement.open ? '' : slug);
  }

  return <section className="portfolio-disciplines" id="portfolio-disciplines">
    <div className="discipline-index-heading">
      <div><p className="eyebrow">{format.format(categories.length)} / {t.portfolioDiscipline}</p><h2>{t.portfolioDisciplines}</h2></div>
      {enhanced && !preview && <button type="button" className="discipline-follow" aria-pressed={follow} onClick={() => {
        manual.current = null; lastChoice.current = ''; setFollow(value => !value);
      }}><span aria-hidden="true" />{t.portfolioFollow}</button>}
    </div>
    <div className="portfolio-discipline-list" ref={list}>
      {categories.map((category, index) => <Discipline key={category.slug} category={category}
        projects={featured.filter(project => project.category === category.slug)} number={format.format(index + 1)}
        expanded={expanded === category.slug} onSelect={select} />)}
    </div>
  </section>;
}
