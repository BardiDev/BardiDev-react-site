import { Link } from 'react-router-dom';
import { gameStatusKeys, gameTargetEntry } from '../../shared/game-details.js';
import { entryRoute, pageRoutes } from '../../shared/routes.js';
import { avatarPath, httpsUrl } from '../../shared/urls.js';
import { ContentBlocks, ContentTitle } from '../components/ContentLayout.jsx';
import { ContactCallout } from '../components/ContactCallout.jsx';
import DisciplineReader from '../components/DisciplineReader.jsx';
import { ExternalLinks } from '../components/Footer.jsx';
import { SoftwareMark } from '../components/PortfolioDetails.jsx';
import { Media } from '../components/Media.jsx';
import VideoEmbed from '../components/VideoEmbed.jsx';
import Meta from '../components/Meta.jsx';
import { renderSection } from '../components/SiteSections.jsx';
import { useLanguage } from '../i18n.jsx';
import './portfolio.css';

function CurrentGame({ game }) {
  const { site, t, text } = useLanguage();
  const entry = gameTargetEntry(site, game?.target);
  const external = !entry && httpsUrl(game?.url);
  const to = entry ? entryRoute(game.target.group, entry) : pageRoutes.games;
  const title = text(game?.title) || text(entry?.title) || t.portfolioGameFallback;
  const description = text(game?.description) || text(entry?.description) || t.portfolioGameDescription;
  const cover = game?.cover?.src ? game.cover : entry?.cover;
  const details = entry?.gameDetails;
  const status = t[gameStatusKeys[details?.status]] || t.portfolioInDevelopment;
  const engine = site.toolCatalog?.find(tool => tool.kind === 'software' && tool.id === details?.engine);
  const genres = [...new Set(text(details?.genres).split('·').map(genre => genre.trim()).filter(Boolean))];
  const linkProps = {
    className:'button button-secondary game-teaser-link',
    'aria-label':t.portfolioGameLink + ' · ' + title
  };
  const action = <>{t.portfolioGameLink} <span aria-hidden="true">↗</span></>;
  return <section className="portfolio-game" data-cover={Boolean(cover?.src)}>
    {cover?.src && <div className="portfolio-game-visual"><Media image={cover} /></div>}
    <div className="portfolio-game-copy">
      <p className="eyebrow portfolio-game-label"><span className="portfolio-signal" aria-hidden="true" />{status}</p>
      <h2>{title}</h2>
      <p>{description}</p>
      {(engine || genres.length > 0) && <ul className="game-teaser-tags" aria-label={t.gameDetails}>
        {engine && <li className="game-teaser-engine"><SoftwareMark source={engine.icon} /><bdi>{text(engine.name)}</bdi></li>}
        {genres.map(genre => <li key={genre}><bdi>{genre}</bdi></li>)}
      </ul>}
      {external ? <a {...linkProps} href={external.href} target="_blank" rel="noopener noreferrer">{action}</a>
        : <Link {...linkProps} to={to}>{action}</Link>}
    </div>
  </section>;
}

function PortfolioHero({ entry, project, hasCategories, hero }) {
  const { t, text } = useLanguage();
  const selected = !entry.cover?.src && project;
  const image = entry.cover?.src ? entry.cover : selected?.cover;
  const video = hero?.type === 'video' && hero.youtube;
  const titlePosition = video && entry.titlePosition === 'overlay' ? 'above' : entry.titlePosition;
  return <section className="portfolio-hero" data-layout={hero?.layout || 'split'} data-video={Boolean(video)} data-title-position={titlePosition} data-cover={Boolean(video || image?.src)}>
    {(video || image?.src) && <div className="portfolio-hero-visual">
      {video ? <VideoEmbed block={{...hero, title:entry.title}} poster={image} /> : <Media image={image} eager />}
      {!video && selected && <Link className="portfolio-hero-credit" to={entryRoute('projects', selected)}>
        <span className="portfolio-credit-dot" aria-hidden="true" /><span>{text(selected.title)}</span>
        {selected.sample && <small>{t.demo}</small>}<span aria-hidden="true">↗</span>
      </Link>}
    </div>}
    <div className="portfolio-hero-copy" data-align={entry.align}>
      <ContentTitle entry={entry} />
      <div className="portfolio-hero-actions">
        {hasCategories && <a className="button button-accent" href="#portfolio-disciplines">
          {t.portfolioBrowse} <span aria-hidden="true">↓</span>
        </a>}
        <Link className="inline-link" to={pageRoutes.projects}>{t.portfolioAllProjects} <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  </section>;
}

export default function Portfolio({ embedded = false }) {
  const { site, t, text } = useLanguage();
  const entry = site.pages.work;
  const categories = site.categories.filter(category => category.published);
  const featured = site.projects.filter(project => project.published && (project.portfolioFeatured ?? project.featured));
  const portrait = site.pages.about.cover || site.pages.home.cover;
  const Layout = embedded ? 'div' : 'main';
  return <Layout className="wrap-wide interior-page portfolio-overview" id={embedded ? undefined : 'main-content'} tabIndex={embedded ? undefined : -1}>
    <Meta entry={entry} />
    <PortfolioHero hero={site.portfolio?.hero} entry={entry} project={featured.find(project => project.cover?.src)} hasCategories={Boolean(categories.length)} />
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    {categories.length > 0 && <DisciplineReader categories={categories} featured={featured} />}
    <CurrentGame game={site.portfolio?.game} />
    <section className="portfolio-about" id="portfolio-about" data-portrait={Boolean(portrait?.src)}>
      <div>
        <h2>{text(site.portfolio?.about?.title) || t.portfolioAbout}</h2>
        <p>{text(site.portfolio?.about?.description) || text(site.pages.about.description)}</p>
        <Link className="button button-accent portfolio-story-link" to={pageRoutes.about}>{t.readMyStory} <span aria-hidden="true">↗</span></Link>
        {site.profile.links.length > 0 && <ExternalLinks links={site.profile.links} className="portfolio-profile-links" />}
      </div>
      {portrait?.src && <Media image={portrait} className={'portfolio-about-portrait' + (portrait.src === avatarPath ? ' hero-portrait' : '')} />}
    </section>
    <ContactCallout />
  </Layout>;
}
