import { Link } from 'react-router-dom';
import { formattingLocale } from '../../shared/localization.js';
import { entryRoute } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';
import PortfolioDetails from './PortfolioDetails.jsx';
import { Notice } from './SiteSections.jsx';
import './journal-feed.css';

function JournalRow({ item, formatDate }) {
  const { lang, t, text } = useLanguage();
  const topic = text(item.topic) || text(item.eyebrow);
  const description = text(item.description);

  return <article className="journal-row" data-cover={Boolean(item.cover?.src)}>
    {item.cover?.src && <div className="journal-row-visual"><Media image={item.cover} /></div>}
    <div className="journal-row-copy">
      {(topic || item.sample) && <div className="journal-row-labels">
        {topic && <span className="eyebrow">{topic}</span>}
        {item.sample && <span className="journal-row-sample">{t.demoArticle}</span>}
      </div>}
      <h3><Link className="journal-row-link" to={entryRoute('articles', item)}>{text(item.title)}</Link></h3>
      {description && <p className="journal-row-description">{description}</p>}
      <div className="journal-row-meta">
        <time dateTime={item.date}>{formatDate(item.date, lang)}</time>
        {item.readingTime > 0 && <span>{item.readingTime.toLocaleString(formattingLocale(lang))} {t.minRead}</span>}
      </div>
      <PortfolioDetails entry={item} compact collection="journal" />
    </div>
    <span className="journal-row-arrow" aria-hidden="true">↗</span>
  </article>;
}

export default function JournalFeed({ items, empty, formatDate }) {
  if (!items.length) return <Notice>{empty}</Notice>;
  return <div className="journal-feed">
    {items.map(item => <JournalRow key={item.slug} item={item} formatDate={formatDate} />)}
  </div>;
}
