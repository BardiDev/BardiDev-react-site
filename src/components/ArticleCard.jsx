import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { formatDate, localized } from '../utils/content.js';
export default function ArticleCard({ article }) {
  const { lang, t } = useLanguage();
  return <article className="article-card">
    <Link className="article-media" to={`/journal/${article.slug}`}>
      {article.coverImage ? <img src={article.coverImage} alt={localized(article.title,lang)} loading="lazy" /> : <div className="media-placeholder media-journal"><span>FIELD NOTES / {article.category || 'JOURNAL'}</span><b>J / {String(article.slug.length).padStart(2,'0')}</b></div>}
      <span className="media-open">↗</span>
    </Link>
    <div className="article-card-body"><div className="article-meta"><span>{formatDate(article.date,lang)}</span><span>{article.readingTime ? `${article.readingTime} ${t.readingTime}` : article.category}</span></div><h3><Link to={`/journal/${article.slug}`}>{localized(article.title,lang)}</Link></h3><p>{localized(article.excerpt,lang)}</p><Link className="inline-link" to={`/journal/${article.slug}`}>{t.readArticle} ↗</Link></div>
  </article>;
}
