import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { projects } from '../data/projects.js';
import { categories } from '../data/categories.js';
import { localized } from '../utils/content.js';
import VideoEmbed from '../components/VideoEmbed.jsx';
import Meta from '../components/Meta.jsx';
import EmptyState from '../components/EmptyState.jsx';
export default function ProjectDetail() {
  const {slug}=useParams(); const {lang,t}=useLanguage();
  const published=projects.filter(p=>p.published);
  const project=published.find(p=>p.slug===slug);
  if(!project) return <main className="wrap-wide not-found"><p className="eyebrow">404 / NOT FOUND</p><h1>{t.notFoundTitle}</h1><p>{t.notFoundText}</p><Link className="button button-accent" to="/work">{t.backToWork} ↗</Link></main>;
  const cat=categories.find(c=>c.id===project.category);
  const next=published[(published.indexOf(project)+1)%published.length];
  const sections=[['projectOverview',project.overview],['contribution',project.contribution],['challenge',project.challenge],['process',project.process],['outcome',project.outcome]].filter(([,value])=>value);
  return <main className="wrap-wide detail-page"><Meta title={localized(project.title,lang)} description={localized(project.excerpt,lang)}/>
    <Link className="back-link" to="/work">← {t.backToWork}</Link>
    <div className="detail-hero">{project.coverImage?<img src={project.coverImage} alt={localized(project.title,lang)}/>:<div className={`media-placeholder media-${project.category}`}><span>BARDI<span className="brand-dev">DEV</span> / CASE STUDY</span><b>{project.year}</b></div>}<div className="detail-hero-overlay"><p className="eyebrow">{localized(cat?.title,lang)} / {project.year}</p><h1>{localized(project.title,lang)}</h1><p>{localized(project.subtitle,lang)}</p></div></div>
    <div className="detail-meta-row"><div><span>{t.projectOverview}</span><strong>{localized(project.role,lang)}</strong></div><div><span>{t.tools}</span><strong>{(project.tools||[]).join(' · ')}</strong></div><div><span>{t.skills}</span><strong>{localized(project.skills,lang) && Array.isArray(project.skills?.[lang]) ? project.skills[lang].join(' · ') : (project.skills||[]).join(' · ')}</strong></div></div>
    <div className="detail-layout"><article className="detail-body">{sections.map(([key,value],i)=><section className="detail-section" key={key}><p className="eyebrow">{String(i+1).padStart(2,'0')} / {t[key]}</p><p>{localized(value,lang)}</p></section>)}
      {project.gallery?.length>0&&<section className="detail-section"><p className="eyebrow">{t.gallery}</p><div className="gallery-grid">{project.gallery.map((item,i)=><figure key={`${item.src}-${i}`}><img src={item.src} alt={localized(item.alt,lang)} loading="lazy"/><figcaption>{localized(item.caption,lang)}</figcaption></figure>)}</div></section>}
      {project.videos?.length>0&&<section className="detail-section"><p className="eyebrow">{t.videos}</p><div className="video-list">{project.videos.map((video,i)=><div className="video-item" key={i}><h3>{localized(video.title,lang)||`Video ${i+1}`}</h3><VideoEmbed video={video}/></div>)}</div></section>}
      {project.links?.length>0&&<section className="detail-section"><p className="eyebrow">MORE / LINKS</p><div className="external-links">{project.links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}</div></section>}
    </article><aside className="detail-sidebar"><div className="sidebar-card"><p className="eyebrow">PROJECT DATA</p><span>{project.year}</span><strong>{localized(cat?.title,lang)}</strong><div className="tag-row">{(project.tools||[]).map(tool=><span key={tool}>{tool}</span>)}</div></div>{next&&next.slug!==project.slug&&<Link className="next-project" to={`/work/${next.slug}`}><span>{t.nextProject}</span><strong>{localized(next.title,lang)}</strong><i>↗</i></Link>}</aside></div>
    <div className="detail-bottom"><Link className="button button-secondary" to="/work">← {t.backToWork}</Link></div>
  </main>;
}
