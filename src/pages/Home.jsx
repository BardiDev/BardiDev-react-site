import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { categories } from '../data/categories.js';
import { projects } from '../data/projects.js';
import { articles } from '../data/articles.js';
import { products } from '../data/products.js';
import { siteConfig } from '../data/siteConfig.js';
import { localized } from '../utils/content.js';
import ProjectCard from '../components/ProjectCard.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import ProductCard from '../components/ProductCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Meta from '../components/Meta.jsx';

export default function Home() {
  const { lang, t } = useLanguage();
  const featured = projects.filter(item => item.published && item.featured).slice(0, 3);
  const latestArticles = articles.filter(item => item.published).slice(0, 2);
  const latestProducts = products.filter(item => item.published).slice(0, 2);
  return <main>
    <Meta title={siteConfig.name} description={localized(siteConfig.role,lang) + ' — portfolio, journal and digital resources.'} />
    <section className="hero wrap-wide" id="top">
      <div className="hero-copy">
        <p className="eyebrow hero-kicker"><span className="status-dot"></span>{t.heroEyebrow}</p>
        <p className="hero-name">{siteConfig.name}</p>
        <h1>{t.heroTitleA}<br/><em>{t.heroTitleB}</em></h1>
        <p className="hero-description">{t.heroText}</p>
        <div className="hero-actions"><Link className="button button-accent" to="/work">{t.exploreWork}<span>↗</span></Link><Link className="button button-secondary" to="/contact">{t.contactMe}<span>↗</span></Link></div>
        <div className="hero-footnote"><span>01 — 07</span><span>{localized(siteConfig.role,lang)}</span><span>BARDIDEV.IR</span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-visual-grid"></div><div className="hero-visual-glow"></div>
        <div className="hero-visual-label label-top"><span>KB / 001</span><span>GENERALIST ARTIST</span></div>
        <div className="hero-avatar-wrap"><img src="/images/avatar.png" alt="BardiDev avatar"/><span className="orbit orbit-a"></span><span className="orbit orbit-b"></span></div>
        <div className="hero-visual-caption"><span>CREATING WORLDS</span><strong>ART <i>×</i> SYSTEMS</strong></div>
        <span className="hero-visual-index">B</span>
      </div>
      <a className="scroll-cue" href="#disciplines"><span></span>{t.scroll}</a>
    </section>

    <section className="section-block disciplines-section" id="disciplines"><div className="wrap-wide">
      <SectionHeading eyebrow={t.disciplines} title={t.disciplinesTitle} description={t.disciplineText} />
      <div className="discipline-grid">{categories.map(cat => <Link className="discipline-item" key={cat.id} to={`/work?category=${cat.id}`}><span className="discipline-number">{cat.number}</span><div><h3>{localized(cat.title,lang)}</h3><p>{localized(cat.description,lang)}</p></div><span className="discipline-arrow">↗</span></Link>)}</div>
    </div></section>

    <section className="section-block work-section" id="work"><div className="wrap-wide">
      <SectionHeading eyebrow={t.selectedWork} title={t.portfolioTitle} description={t.portfolioDescription} action={<Link className="inline-link" to="/work">{t.exploreAll} ↗</Link>} />
      {featured.length ? <div className="project-grid">{featured.map((project,i) => <ProjectCard project={project} index={i} key={project.slug}/>)}</div> : <EmptyState index="P / 001" title={t.noProjects} description={t.noProjectsText}/>}
    </div></section>

    <section className="section-block about-section" id="about"><div className="wrap-wide about-layout">
      <div className="about-marker"><span>KB</span><p>BARDIDEV<br/>PORTFOLIO</p><i>2026</i></div>
      <div className="about-copy"><p className="eyebrow">{t.aboutEyebrow}</p><h2>{t.aboutTitle}<br/><em>{t.aboutTitleAccent}</em></h2><p>{t.aboutText}</p><div className="about-links"><Link className="inline-link" to="/contact">{t.contactMe} ↗</Link>{siteConfig.linkedin && <a className="inline-link" href={siteConfig.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}</div></div>
    </div></section>

    <section className="section-block journal-section"><div className="wrap-wide">
      <SectionHeading eyebrow={t.journalEyebrow} title={t.journalTitle} description={t.journalText} action={<Link className="inline-link" to="/journal">{t.viewJournal} ↗</Link>} />
      {latestArticles.length ? <div className="article-grid">{latestArticles.map(article => <ArticleCard key={article.slug} article={article}/>)}</div> : <EmptyState index="J / 001" title={t.noArticles} description={t.noArticlesText}/>}
    </div></section>

    <section className="section-block store-section"><div className="wrap-wide">
      <SectionHeading eyebrow={t.storeEyebrow} title={t.storeTitle} description={t.storeText} action={<Link className="inline-link" to="/store">{t.viewStore} ↗</Link>} />
      {latestProducts.length ? <div className="product-grid">{latestProducts.map(product => <ProductCard key={product.slug} product={product}/>)}</div> : <EmptyState index="S / 001" title={t.noProducts} description={t.noProductsText}/>}
    </div></section>

    <section className="contact-strip"><div className="wrap-wide contact-strip-inner"><div><p className="eyebrow">BARDIDEV / CONTACT</p><h2>{t.contactTitle}</h2><p>{t.contactText}</p></div><Link className="button button-accent" to="/contact">{t.contactMe}<span>↗</span></Link></div></section>
  </main>;
}
