import { Link } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import './communication.css';

export function ContactCallout() {
  const { t } = useLanguage();
  return <section className="collaboration-card">
    <span className="communication-envelope" aria-hidden="true" />
    <div><h2>{t.contactPitch}</h2><p>{t.workTogether}</p></div>
    <Link className="button button-accent" to={pageRoutes.contact}>
      {t.getInTouch} <span aria-hidden="true">↗</span>
    </Link>
  </section>;
}
