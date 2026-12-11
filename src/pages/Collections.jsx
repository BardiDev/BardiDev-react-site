import { Link, useParams } from 'react-router-dom';
import { isGameEntry } from '../../shared/game-details.js';
import GameDetails from '../components/GameDetails.jsx';
import { entryRoute, pageRoutes } from '../../shared/routes.js';
import { formattingLocale } from '../../shared/localization.js';
import { useLanguage } from '../i18n.jsx';
import { ContentHeader, ContentBlocks } from '../components/ContentLayout.jsx';
import { CardGrid, CategoryGrid, ComingSoon, Notice, renderSection } from '../components/SiteSections.jsx';
import CatalogSearch, { useCatalogSearch } from '../components/CatalogSearch.jsx';
import FeaturedCarousel, { featuredItems } from '../components/FeaturedCarousel.jsx';
import JournalFeed from '../components/JournalFeed.jsx';
import Meta from '../components/Meta.jsx';
import PortfolioDetails from '../components/PortfolioDetails.jsx';
import { StoreCatalog, StoreNav } from '../components/StoreCatalog.jsx';
import StoreLinks from '../components/StoreLinks.jsx';
import { ContactCallout } from '../components/ContactCallout.jsx';

export function Work({ embedded = false }) {
  const Layout = embedded ? 'div' : 'main';
  const { site, t, text } = useLanguage();
  const categories = site.categories.filter(item => item.published);
  const projects = site.projects.filter(item => item.published);
  const search = useCatalogSearch([...projects, ...categories]);
  const selected = categories.find(item => item.slug === search.category)?.slug || '';
  const page = site.pages.projects || site.pages.work;
  const items = projects.filter(item => (!selected || item.category === selected) && search.matches(item));
  const visibleCategories = categories.filter(item => (!selected || item.slug === selected) &&
    (search.matches(item) || items.some(project => project.category === item.slug)));
  return <Layout className="wrap-wide interior-page catalog-page catalog-page--work" id={embedded ? undefined : 'main-content'} tabIndex={embedded ? undefined : -1}>
    <Meta entry={page} />
    <ContentHeader entry={page} />
    <FeaturedCarousel items={featuredItems(projects)} type="projects" title={t.featured} action={t.viewProject} />
    <ContentBlocks blocks={page.blocks} renderSection={renderSection} />
    <section className="catalog-results" id="project-results">
      <div className="catalog-results-heading"><h2>{t.projects}</h2></div>
      <CatalogSearch search={search} title={t.projectSearch} hint={t.searchHint} count={items.length} categoryActive={Boolean(selected)}>
        <div className="filter-bar" role="group" aria-label={t.categories}>
          <button type="button" className={'filter-chip' + (!selected ? ' active' : '')} aria-pressed={!selected}
            onClick={() => search.set('category', '')}>{t.allCategories}</button>
          {categories.map(item => <button type="button" key={item.slug} className={'filter-chip' + (selected === item.slug ? ' active' : '')}
            aria-pressed={selected === item.slug} onClick={() => search.set('category', item.slug)}>{text(item.title)}</button>)}
        </div>
      </CatalogSearch>
      <CardGrid items={items} type="projects" empty={search.active ? t.noSearchResults : text(page.emptyText) || t.emptyWork} />
    </section>
    {visibleCategories.length > 0 && <section className="showcase-section">
      <div className="showcase-heading"><h2>{t.categoryPages}</h2></div>
      <CategoryGrid items={visibleCategories} />
    </section>}
  </Layout>;
}

export function CollectionPage({ name, embedded = false }) {
  const Layout = embedded ? 'div' : 'main';
  const { site, t, text } = useLanguage();
  const journal = name === 'journal';
  const games = name === 'games';
  const type = journal ? 'articles' : 'resources';
  const page = site.pages[name];
  const published = site[type].filter(item => item.published && (journal || games === (item.kind === 'game')));
  if (journal) published.sort((a, b) => b.date.localeCompare(a.date));
  const search = useCatalogSearch(published);
  const items = published.filter(search.matches);
  const searchTitle = journal ? t.journalSearch : games ? t.gameSearch : t.storeSearch;
  const featureTitle = journal ? t.featuredArticles : games ? t.featuredGames : t.featuredTools;
  const featureAction = journal ? t.readArticle : games ? t.viewGame : t.viewResource;
  const listingsTitle = journal ? t.latestArticles : games ? t.allGames : t.allTools;
  return <Layout className={'wrap-wide interior-page catalog-page catalog-page--' + name} id={embedded ? undefined : 'main-content'} tabIndex={embedded ? undefined : -1}>
    <Meta entry={page} />
    <ContentHeader entry={page} />
    {!journal && <StoreNav />}
    <FeaturedCarousel key={name} items={featuredItems(published)} type={type} title={featureTitle} action={featureAction} autoRotate />
    <ContentBlocks blocks={page.blocks} renderSection={renderSection} />
    {published.length > 0
      ? <section className="catalog-results">
        <div className="catalog-results-heading"><h2>{listingsTitle}</h2></div>
        <CatalogSearch key={name} search={search} title={searchTitle} hint={t.librarySearchHint} count={items.length} library />
        {journal ? <JournalFeed items={items} empty={t.noSearchResults} formatDate={formatDate} />
          : <StoreCatalog items={items} empty={t.noSearchResults} />}
      </section>
      : <ComingSoon>{text(page.emptyText) || t.comingSoon}</ComingSoon>}
  </Layout>;
}

function formatDate(date, language) {
  return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : formattingLocale(language), {
    dateStyle: 'medium', timeZone: 'UTC'
  }).format(new Date(date + 'T12:00:00Z'));
}

const parentPages = {categories: 'projects', projects: 'projects', articles: 'journal', resources: 'store'};

function EntryMeta({ entry, type }) {
  const { lang, t } = useLanguage();
  if (type === 'projects' && entry.year) return <div className="entry-meta"><bdi>{entry.year}</bdi></div>;
  if (type === 'articles') {
    return <div className="entry-meta"><time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
      {entry.readingTime > 0 && <span>{entry.readingTime.toLocaleString(formattingLocale(lang))} {t.minRead}</span>}
    </div>;
  }
  if (type === 'resources') return <StoreLinks entry={entry} />;
  return null;
}

export function EntryPage({ type, kind }) {
  const { slug } = useParams();
  const { site, t } = useLanguage();
  const entry = site[type].find(item => item.published && item.slug === slug &&
    (!kind || (item.kind || 'tool') === kind));
  if (!entry) return <NotFound />;
  const parent = kind === 'game' ? 'games' : parentPages[type];
  const category = type === 'projects' && site.categories.find(item => item.slug === entry.category);
  const contactCallout = type === 'projects' && !entry.blocks.some(block => block.type === 'section' && block.section === 'contact');
  const link = category ? entryRoute('categories', category) : pageRoutes[parent];
  if (isGameEntry(entry, type)) return <main className="wrap-wide interior-page entry-page game-entry-page" id="main-content" tabIndex={-1}>
    <Meta entry={entry} />
    <GameDetails entry={entry} group={type} back={{href:link, label:t[parent]}} />
    {contactCallout && <ContactCallout />}
  </main>;

  const categoryItems = type === 'categories' ? site.projects.filter(item => item.published && item.category === entry.slug) : [];
  return <main className="wrap-wide interior-page entry-page" id="main-content" tabIndex={-1}>
    <Meta entry={entry} />
    <Link className="back-link" to={link}>{t.back} · {t[parent]}</Link>
    {entry.sample && <Notice>{t[type === 'resources' ? 'demoDownloadNotice' : type === 'articles' ? 'demoArticleNotice' : 'demoNotice']}</Notice>}
    <ContentHeader entry={entry} />
    <EntryMeta type={type} entry={entry} />
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    <PortfolioDetails entry={entry} collection={parent} />
    {type === 'resources' && <div className="detail-bottom"><Link to={pageRoutes[parent]} className="inline-link">
      {kind === 'game' ? t.browseGames : t.browseDownloads}
    </Link></div>}
    {type === 'categories' && <section className="showcase-section">
      <div className="showcase-heading"><h2>{t.projects}</h2></div>
      <CardGrid items={categoryItems} type="projects" empty={t.emptyWork} />
    </section>}
    {contactCallout && <ContactCallout />}
  </main>;
}

export function NotFound() {
  const { t } = useLanguage();
  return <main className="wrap-wide not-found" id="main-content" tabIndex={-1}>
    <Meta missing />
    <p className="eyebrow">404</p>
    <h1>{t.notFoundTitle}</h1><p>{t.notFoundText}</p>
    <Link className="button button-accent" to="/">{t.home}</Link>
  </main>;
}
