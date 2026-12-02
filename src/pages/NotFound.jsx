import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
export default function NotFound(){const {t}=useLanguage();return <main className="wrap-wide not-found"><p className="eyebrow">404 / NOT FOUND</p><h1>{t.notFoundTitle}</h1><p>{t.notFoundText}</p><Link className="button button-accent" to="/">{t.backHome} ↗</Link></main>}
