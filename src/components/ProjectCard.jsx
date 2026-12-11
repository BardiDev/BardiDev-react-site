import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { localized } from '../utils/content.js';
export default function ProjectCard({ project, index = 0 }) {
  const { lang, t } = useLanguage();
  const title = localized(project.title, lang);
  return <article className="project-card" style={{'--card-index': index}}>
    <Link to={`/work/${project.slug}`} className="project-card-media" aria-label={`${title} — ${t.viewProject}`}>
      {project.coverImage ? <img src={project.coverImage} alt={title} loading="lazy" /> : <div className={`media-placeholder media-${project.category}`}><span>BARDI<span className="brand-dev">DEV</span> / {project.category?.toUpperCase()}</span><b>{project.year || 'STUDY'}</b></div>}
      <span className="media-index">{String(index + 1).padStart(2,'0')}</span><span className="media-open">↗</span>
    </Link>
    <div className="project-card-info"><div><p className="card-kicker">{localized(project.subtitle, lang) || project.category}</p><h3><Link to={`/work/${project.slug}`}>{title}</Link></h3><p className="card-excerpt">{localized(project.excerpt, lang)}</p><div className="tag-row">{(project.tools || []).slice(0,3).map(item => <span key={item}>{item}</span>)}</div></div><Link className="round-arrow" to={`/work/${project.slug}`} aria-label={t.viewProject}>↗</Link></div>
  </article>;
}
