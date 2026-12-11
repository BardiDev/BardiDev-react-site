import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { articles } from '../data/articles.js';
import ArticleCard from '../components/ArticleCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Meta from '../components/Meta.jsx';
export default function Journal(){const {t}=useLanguage();const posts=articles.filter(a=>a.published);return <main className="wrap-wide interior-page"><Meta title={t.navJournal} description={t.journalText}/><div className="page-intro"><p className="eyebrow">{t.journalEyebrow}</p><h1>{t.journalTitle}</h1><p>{t.journalText}</p></div>{posts.length?<div className="article-grid article-grid-page">{posts.map(article=><ArticleCard key={article.slug} article={article}/>)}</div>:<EmptyState index="J / 000" title={t.noArticles} description={t.noArticlesText}/>}<div className="page-back"><Link className="inline-link" to="/">← {t.backHome}</Link></div></main>}
