import { Link } from 'react-router-dom';
import { entryRoute, pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { ContentTitle } from './ContentLayout.jsx';
import { Media } from './Media.jsx';
import HomeDisciplineGrid from './HomeDisciplineGrid.jsx';
import Monogram from './Monogram.jsx';
import PortfolioDetails from './PortfolioDetails.jsx';
import FeaturedCarousel, { featuredItems } from './FeaturedCarousel.jsx';
import { ContactCallout } from './ContactCallout.jsx';
import { ExternalLinks } from './Footer.jsx';

export function Notice({ children }) {
  return <div className="content-notice">{children}</div>;
}

export function ComingSoon({ children }) {
  return <section className="coming-soon">
    <h2>{children}</h2>
  </section>;
}

export function CardGrid({ items, type, empty }) {
  return items.length
    ? <div className="showcase-grid">{items.map(item => <ContentCard key={item.slug} item={item} type={type} />)}</div>
    : <Notice>{empty}</Notice>;
}

function ContentCard({ item, type }) {
  const { site, text, t } = useLanguage();
  const category = site.categories.find(entry => entry.slug === item.category);
  const topic = text(item.topic);
  const eyebrow = type === 'projects' ? text(category?.title) : topic || text(item.eyebrow);
  const collection = type === 'articles' ? 'journal' : type === 'resources' ? (item.kind === 'game' ? 'games' : 'store') : 'projects';
  const title = text(item.title);
  return <article className="showcase-card">
    <Link to={entryRoute(type, item)} className="showcase-card-link">
      <div className="showcase-card-media">
        {item.cover?.src ? <Media image={item.cover} /> : <div className="cover-placeholder" />}
        {item.sample && <span className="showcase-tag">{t[type === 'resources' ? 'demoDownload' : type === 'articles' ? 'demoArticle' : 'demo']}</span>}
      </div>
      <div className="showcase-card-copy">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h3>{title}</h3>
        <p>{text(item.description)}</p>
        <span className="showcase-arrow" aria-hidden="true">↗</span>
      </div>
    </Link>
    <PortfolioDetails entry={item} compact collection={collection} />
  </article>;
}

export function CategoryGrid({ items, featured = false }) {
  const { site, text } = useLanguage();
  const categories = items || site.categories.filter(category => category.published);
  if (featured) return <HomeDisciplineGrid categories={categories} />;
  return <div className="discipline-grid">
    {categories.map(category => <article className="discipline-card" key={category.slug}>
      <Link className="discipline-item" to={entryRoute('categories', category)}>
        {category.cover?.src && <Media image={category.cover} className="discipline-preview" />}
        <div><h3>{text(category.title)}</h3><p>{text(category.description)}</p></div>
        <span className="discipline-arrow" aria-hidden="true">↗</span>
      </Link>
      <PortfolioDetails entry={category} compact />
    </article>)}
  </div>;
}

function SectionHeading({ title, url, action }) {
  return <div className="showcase-heading"><h2>{title}</h2>
    {url && <Link className="inline-link" to={url}>{action} <span aria-hidden="true">↗</span></Link>}
  </div>;
}

export function SiteSection({ name, home = false }) {
  const { site, text, t } = useLanguage();
  if (name === 'about') {
    const entry = site.pages.about;
    const photo = site.story?.chapters?.find(chapter => chapter.image?.src)?.image;
    return <section className="showcase-section home-story-feature" id="about">
      {photo ? <Media image={photo} className="home-story-photo" /> : <Monogram className="about-brand" />}
      <div className="home-story-copy"><ContentTitle entry={entry} level="h2" />
        <div className="home-story-links">
          <Link className="inline-link" to={pageRoutes.about}>{t.readMyStory} <span aria-hidden="true">↗</span></Link>
          {site.profile.links.length > 0 && <ExternalLinks links={site.profile.links} className="home-social-links" />}
        </div>
      </div>
    </section>;
  }
  if (name === 'contact') return <ContactCallout home={home} />;
  if (name === 'categories') {
    return <section className="showcase-section" id="disciplines">
      <SectionHeading title={t.categories} url="/work/" action={t.viewAll} />
      <p className="discipline-intro">{t.disciplineIntro}</p>
      <CategoryGrid featured />
    </section>;
  }
  if (name === 'featured') {
    const items = featuredItems(site.projects);
    return items.length > 0
      ? <div className="showcase-section">
        <FeaturedCarousel id="featured" items={items} type="projects" title={t.featured} action={t.viewProject}
          moreTo={pageRoutes.projects} navigation="steps" autoRotate />
      </div>
      : <section className="showcase-section" id="featured">
        <SectionHeading title={t.featured} url={pageRoutes.projects} action={t.viewAll} />
        <Notice>{t.emptyWork}</Notice>
      </section>;
  }
  const section = {
    journal: {title: t.journal, group: 'articles', url: '/journal/', empty: text(site.pages.journal.emptyText)},
    store: {title: t.store, group: 'resources', url: '/store/', empty: text(site.pages.store.emptyText)}
  }[name];
  if (!section) return null;
  const items = site[section.group].filter(item => item.published &&
    (name !== 'store' || item.kind !== 'game'));
  return <section className="showcase-section" id={name}>
    <SectionHeading title={section.title} url={section.url} action={t.viewAll} />
    <CardGrid items={items.slice(0, 3)} type={section.group} empty={section.empty || t.comingSoon} />
  </section>;
}

export function renderSection(name) {
  return <SiteSection name={name} />;
}

export function renderHomeSection(name) {
  return <SiteSection name={name} home />;
}
