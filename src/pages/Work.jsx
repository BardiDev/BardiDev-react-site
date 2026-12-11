import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { categories } from '../data/categories.js';
import { projects } from '../data/projects.js';
import { localized } from '../utils/content.js';
import ProjectCard from '../components/ProjectCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Meta from '../components/Meta.jsx';
export default function Work() {
  const {lang,t}=useLanguage();
  const [params,setParams]=useSearchParams();
  const [filter,setFilter]=useState(params.get('category') || 'all');
  const published=projects.filter(p=>p.published);
  const filtered=useMemo(()=>published.filter(p=>filter==='all'||p.category===filter),[published,filter]);
  function choose(id){setFilter(id);setParams(id==='all'?{}:{category:id});}
  return <main className="interior-page wrap-wide"><Meta title={t.navWork} description={t.portfolioDescription}/>
    <div className="page-intro"><p className="eyebrow">BARDI<span className="brand-dev">DEV</span> / PORTFOLIO INDEX</p><h1>{t.portfolioTitle}</h1><p>{t.portfolioDescription}</p></div>
    <SectionHeading eyebrow={t.disciplines} title={t.disciplinesTitle} description={t.disciplineText}/>
    <div className="filter-bar" role="group" aria-label="Project category filter"><button className={filter==='all'?'filter-chip active':'filter-chip'} onClick={()=>choose('all')}>{t.all}</button>{categories.map(cat=><button key={cat.id} className={filter===cat.id?'filter-chip active':'filter-chip'} onClick={()=>choose(cat.id)}>{localized(cat.title,lang)}</button>)}</div>
    {filtered.length?<div className="project-grid">{filtered.map((project,i)=><ProjectCard key={project.slug} project={project} index={i}/>)}</div>:<EmptyState index="P / 000" title={filter==='all'?t.noProjects:localized(categories.find(c=>c.id===filter)?.title,lang)} description={t.noProjectsText}/>}
    <p className="editor-note">{t.draftHint}</p><div className="page-back"><Link className="inline-link" to="/">← {t.backHome}</Link></div>
  </main>;
}
