import { httpsUrl, localResumeDocument, resumeDocumentPath } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';

function Experience({ item }) {
  const { t, text } = useLanguage();
  const details = [text(item.organization), text(item.location)].filter(Boolean);
  const period = text(item.period);
  const description = text(item.description);
  return <li className="resume-experience">
    <div className="resume-experience-heading">
      <div>
        <h4>{text(item.role)}</h4>
        {details.length > 0 && <p className="resume-organization">{details.join(' · ')}</p>}
      </div>
      {period && <p className="resume-period"><bdi>{period}</bdi></p>}
    </div>
    {description && <p className="readable-text">{description}</p>}
    {httpsUrl(item.url) && <a className="inline-link" href={item.url} target="_blank" rel="noopener noreferrer">
      {t.workplaceWebsite}<span aria-hidden="true">↗</span>
    </a>}
  </li>;
}

export default function Resume() {
  const { site, text, t, asset, preview } = useLanguage();
  const resume = site.profile.resume;
  if (!resume || (!resume.published && !preview)) return null;

  const summary = text(resume.summary);
  const documentUrl = resumeDocumentPath(resume.document) ? resume.document : '';
  const experiences = resume.experience.filter(item => text(item.role));
  if (!summary && !documentUrl && !experiences.length) return null;
  const localDocument = localResumeDocument(documentUrl);

  return <section className="resume-section" id="resume" aria-labelledby="resume-heading">
    <div className="resume-heading">
      <div>
        <h2 id="resume-heading">{t.resume}</h2>
        {summary && <p className="readable-text">{summary}</p>}
      </div>
      {documentUrl && <a className="button button-secondary" href={asset(documentUrl)}
        {...(localDocument ? {download:'BardiDev-CV.pdf'} : {target:'_blank', rel:'noopener noreferrer'})}>
        {localDocument ? t.downloadResume : t.viewResume}<span aria-hidden="true">{localDocument ? '↓' : '↗'}</span>
      </a>}
    </div>
    {experiences.length > 0 && <div className="resume-history">
      <h3>{t.workExperience}</h3>
      <ol className="resume-timeline">
        {experiences.map(item => <Experience key={item.id} item={item} />)}
      </ol>
    </div>}
  </section>;
}
