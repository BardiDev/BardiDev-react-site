import { Link } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { portfolioTags, portfolioTools } from '../../shared/portfolio.js';
import { useLanguage } from '../i18n.jsx';

export function SoftwareMark({ source }) {
  const { asset } = useLanguage();
  return <span className="software-mark" aria-hidden="true">
    {source
      ? <img src={asset(source)} alt="" width="28" height="28" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      : <span className="software-mark-empty" />}
  </span>;
}

function filterUrl(collection, filter, value) {
  return pageRoutes[collection] + '?' + new URLSearchParams({[filter]: value}).toString();
}

export function ToolRow({ items, label, collection, heading = true }) {
  const { text } = useLanguage();
  if (!items.length) return null;
  return <section className="portfolio-group" aria-label={label}>
    {heading && <h2>{label}</h2>}
    <ul className="software-list">
      {items.map(tool => {
        const english = tool.icon && tool.name.en;
        const name = english || text(tool.name);
        return <li key={tool.id}>
          <Link className={'software-chip' + (tool.icon ? ' icon-chip' : '')} to={filterUrl(collection, 'tool', tool.id)}
            lang={english ? 'en' : undefined} aria-label={name}>
            <SoftwareMark source={tool.icon} />
            <bdi className={tool.icon ? 'tool-tooltip' : undefined} aria-hidden={tool.icon ? 'true' : undefined}>{name}</bdi>
          </Link>
        </li>;
      })}
    </ul>
  </section>;
}

export default function PortfolioDetails({ entry, compact = false, collection = 'projects' }) {
  const { site, lang, t, text } = useLanguage();
  const tools = portfolioTools(entry, site.toolCatalog).filter(tool => tool.kind !== 'social');
  const tags = compact ? [] : portfolioTags(entry, lang, site.defaultLanguage);
  const topic = compact ? '' : text(entry.topic);
  if (!tools.length && !tags.length && !topic) return null;
  if (compact) return <div className="portfolio-details portfolio-details-compact">
    <ToolRow items={tools.slice(0, 3)} label={t.toolsAndSkills} collection={collection} heading={false} />
  </div>;
  return <div className="portfolio-details">
    <ToolRow items={tools.filter(item => item.kind === 'software')} label={t.software} collection={collection} />
    <ToolRow items={tools.filter(item => item.kind === 'skill')} label={t.skills} collection={collection} />
    <ToolRow items={tools.filter(item => item.kind === 'language')} label={t.codingLanguages} collection={collection} />
    {topic && <section className="portfolio-group" aria-label={t.topic}>
      <h2>{t.topic}</h2>
      <ul className="portfolio-tags"><li><Link to={filterUrl(collection, 'topic', topic)}><bdi>{topic}</bdi></Link></li></ul>
    </section>}
    {tags.length > 0 && <section className="portfolio-group" aria-label={t.tags}>
      <h2>{t.tags}</h2>
      <ul className="portfolio-tags">{tags.map(tag => <li key={tag}>
        <Link to={filterUrl(collection, 'tag', tag)}><span aria-hidden="true">#</span><bdi>{tag}</bdi></Link>
      </li>)}</ul>
    </section>}
  </div>;
}
