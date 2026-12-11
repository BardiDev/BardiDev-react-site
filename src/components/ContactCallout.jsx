import { useLanguage } from '../i18n.jsx';
import { ConnectionActions } from './ConnectionActions.jsx';
import './communication.css';

export function ContactCallout({ home = false }) {
  const { t } = useLanguage();
  return <section className="collaboration-card">
    <span className="communication-envelope" aria-hidden="true" />
    <div>
      <h2>{home ? t.homeContactPitch : t.contactPitch}</h2>
      <p>{home ? t.homeContactMessage : t.workTogether}</p>
    </div>
    <ConnectionActions />
  </section>;
}
