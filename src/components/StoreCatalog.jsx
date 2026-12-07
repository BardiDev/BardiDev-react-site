import { Link, NavLink } from 'react-router-dom';
import { entryRoute, pageRoutes } from '../../shared/routes.js';
import { downloadPath, httpsUrl } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';
import PortfolioDetails from './PortfolioDetails.jsx';
import { Notice } from './SiteSections.jsx';
import './store-catalog.css';

export function StoreNav() {
  const { t } = useLanguage();
  return <nav className="marketplace-nav" aria-label={t.storeSections}>
    <NavLink to={pageRoutes.store} end>
      <span className="marketplace-icon" data-kind="tool" aria-hidden="true" />
      <span className="marketplace-nav-copy"><strong>{t.tools}</strong><small>{t.storeToolsHint}</small></span>
      <span className="marketplace-nav-arrow" aria-hidden="true">↗</span>
    </NavLink>
    <NavLink to={pageRoutes.games}>
      <span className="marketplace-icon" data-kind="game" aria-hidden="true" />
      <span className="marketplace-nav-copy"><strong>{t.games}</strong><small>{t.storeGamesHint}</small></span>
      <span className="marketplace-nav-arrow" aria-hidden="true">↗</span>
    </NavLink>
  </nav>;
}

function ProductCard({ item }) {
  const { t, text } = useLanguage();
  const isGame = item.kind === 'game';
  const primaryLink = item.links?.find(link => httpsUrl(link.url));
  const availability = downloadPath(item.download) || primaryLink?.action === 'download'
    ? t.download : primaryLink && (text(primaryLink.label) || t.externalResource);
  const description = text(item.description);
  return <article className="marketplace-card">
    <Link to={entryRoute('resources', item)} className="marketplace-card-link">
      <div className="marketplace-cover">
        {item.cover?.src
          ? <Media image={item.cover} />
          : <span className="marketplace-icon" data-kind={item.kind} aria-hidden="true" />}
        {item.sample && <span className="marketplace-sample">{isGame ? t.demo : t.demoDownload}</span>}
      </div>
      <div className="marketplace-body">
        <p className="eyebrow">{text(item.topic) || (isGame ? t.games : t.tools)}</p>
        <h3>{text(item.title)}</h3>
        {description && <p className="marketplace-summary">{description}</p>}
        {(availability || item.version) && <div className="marketplace-metadata">
          {availability && <span>{availability}</span>}
          {item.version && <span>{t.version} <bdi>{item.version}</bdi></span>}
        </div>}
        <span className="marketplace-action">{isGame ? t.viewGame : t.viewResource}<span aria-hidden="true">↗</span></span>
      </div>
    </Link>
    <PortfolioDetails entry={item} compact collection={isGame ? 'games' : 'store'} />
  </article>;
}

export function StoreCatalog({ items, empty }) {
  return items.length
    ? <div className="marketplace-grid">{items.map(item => <ProductCard key={item.slug} item={item} />)}</div>
    : <Notice>{empty}</Notice>;
}
