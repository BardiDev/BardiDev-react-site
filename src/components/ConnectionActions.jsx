import { Link } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import ContactLink from './ContactLink.jsx';
import './connection-actions.css';

export function ActionIcon({ kind = 'email' }) {
  return <svg className="action-icon" width="20" height="20" viewBox="0 0 24 24"
    aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round">
    {kind === 'email'
      ? <><rect x="2.5" y="5" width="19" height="14" rx="3" /><path d="m4 7 7.2 5.3a1.4 1.4 0 0 0 1.6 0L20 7" /></>
      : <><path d="M12 18.2s-7-4.2-7-9A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 2.2c0 4.8-7 9-7 9Z" />
        <path d="M4.3 13.1c-1.8 1.5-2.8 3-2.3 3.7 1 1.8 6.8.6 12.3-2.1s9-6.1 7.9-7.6c-.4-.7-1.7-.8-3.4-.5" /></>}
  </svg>;
}

export function ConnectionActions({ showEmail = true, showSupport = true } = {}) {
  const { t } = useLanguage();
  if (!showEmail && !showSupport) return null;
  return <div className="connection-actions">
    {showEmail && <ContactLink className="button button-accent connection-action">
      <ActionIcon /> {t.writeToBardi}
    </ContactLink>}
    {showSupport && <Link to={pageRoutes.support} className="button connection-action connection-support">
      <ActionIcon kind="support" /> {t.supportRock}
    </Link>}
  </div>;
}
