import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { entryRoute } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { Media } from './Media.jsx';

/** Native details lets the image credit work with touch, keyboard and without JavaScript. */
export default function ProjectPlate({ image, project, caption }) {
  const { t, text } = useLanguage();
  const info = useRef(null);
  const title = text(project?.title);
  const action = project ? entryRoute('projects', project) : null;
  const label = [t.projects, title].join(' · ');
  function hover(event, active) {
    if (!info.current || event.pointerType !== 'mouse') return;
    if (active || !info.current.contains(document.activeElement)) info.current.open = active;
  }
  return <figure className="discipline-plate">
    <div className="discipline-image" data-ratio={image.ratio}
      onPointerEnter={event => hover(event, true)} onPointerLeave={event => hover(event, false)}>
      <Media image={image} />
      {project && <details ref={info} className="discipline-credit"
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
        onKeyDown={event => {
          if (event.key === 'Escape' && info.current?.open) {
            event.stopPropagation();
            info.current.querySelector('summary').focus();
            info.current.open = false;
          }
        }}>
        <summary aria-label={label} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) info.current.open = true; }}>
          <span className="plate-info-icon" aria-hidden="true">i</span>
        </summary>
        <div className="plate-overlay">
          <div className="plate-copy">
            {project.sample && <span className="plate-kicker">{t.demo}</span>}
            <strong>{title}</strong>
            {text(project.description) && <p>{text(project.description)}</p>}
            <Link to={action}>{t.viewProject} <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </details>}
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
