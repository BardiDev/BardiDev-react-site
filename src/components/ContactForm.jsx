import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n.jsx';
import { apiOrigin, turnstileSiteKey } from '../runtime.js';
import { withTimeout } from '../with-timeout.js';
import './communication.css';

let turnstileReady;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  turnstileReady ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    function failed() {
      clearTimeout(timer);
      script.remove();
      reject(new Error('Verification could not load.'));
    }
    const timer = setTimeout(failed, 8000);
    script.onload = () => {
      clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else failed();
    };
    script.onerror = failed;
    document.head.append(script);
  }).catch(error => {
    turnstileReady = undefined;
    throw error;
  });
  return turnstileReady;
}

function PrivateContact() {
  const { t, lang } = useLanguage();
  const node = useRef(null);
  const challenge = useRef(null);
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('');
  const [widgetError, setWidgetError] = useState(false);
  useEffect(() => {
    let alive = true;
    let widget;
    setToken('');
    setWidgetError(false);
    loadTurnstile().then(api => {
      if (!alive) return;
      widget = api.render(node.current, {
        sitekey: turnstileSiteKey,
        action: 'contact',
        language: ['fa', 'en'].includes(lang) ? lang : 'auto',
        theme: 'dark',
        size: 'flexible',
        callback: value => { if (alive) setToken(value); },
        'expired-callback': () => { if (alive) setToken(''); },
        'error-callback': () => { if (alive) { setToken(''); setWidgetError(true); } }
      });
      challenge.current = {api, widget};
    }).catch(() => { if (alive) setWidgetError(true); });
    return () => {
      alive = false;
      if (widget != null) window.turnstile?.remove(widget);
      challenge.current = null;
    };
  }, [lang]);

  async function submit(event) {
    event.preventDefault();
    if (!token || status === 'sending') return;
    const form = event.currentTarget;
    setStatus('sending');
    try {
      const response = await withTimeout(20000, signal => fetch(apiOrigin + '/api/contact', {
        method: 'POST',
        credentials: 'omit',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...Object.fromEntries(new FormData(form)), token}),
        signal
      }));
      if (response.ok) { form.reset(); setStatus('sent'); }
      else setStatus(response.status === 429 ? 'contactLimited' : 'contactError');
    } catch {
      setStatus('contactError');
    } finally {
      challenge.current?.api.reset(challenge.current.widget);
      setToken('');
    }
  }

  return <form onSubmit={submit} className="contact-form">
    <div className="form-row">
      <label>{t.nameLabel}<input name="name" maxLength={80} autoComplete="name" required /></label>
      <label>{t.emailLabel}<input name="email" type="email" maxLength={180} autoComplete="email" required /></label>
    </div>
    <label>{t.subjectLabel}<input name="subject" maxLength={120} /></label>
    <label>{t.messageLabel}<textarea name="message" required minLength={8} maxLength={5000} rows={7} /></label>
    <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <div className="contact-verification" ref={node} />
    {widgetError && <p className="form-status error" role="alert">{t.verificationError}</p>}
    <p className="form-privacy">{!token && !widgetError ? t.challenge + ' ' : ''}{t.formPrivacy}</p>
    <button type="submit" className="button button-accent submit-button" disabled={!token || status === 'sending'}>
      {t[status === 'sending' ? 'sending' : 'send']} <span aria-hidden="true">↗</span>
    </button>
    {status && status !== 'sending' && <p className={'form-status ' + (status === 'sent' ? 'success' : 'error')} role="status">{t[status]}</p>}
  </form>;
}

export const hasPrivateContact = Boolean(apiOrigin && turnstileSiteKey);

function EmailContact() {
  const { site, t } = useLanguage();
  const email = site.contact.publicEmail;
  if (!email) return null;
  return <section className="contact-channel-card contact-mail-card">
    <div>
      <h2>{t.contactEmailTitle}</h2>
      <p>{t.contactEmailHint}</p>
      <bdi dir="ltr">{email}</bdi>
    </div>
    <span className="communication-envelope" aria-hidden="true" />
    <a className="button button-accent" href={'mailto:' + email}>
      {t.emailFallback} <span aria-hidden="true">↗</span>
    </a>
  </section>;
}

export default function ContactForm() {
  const { site, t, preview, enhanced } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const privateContact = enhanced && hasPrivateContact && !preview;
  if (!privateContact && !site.contact.publicEmail) return null;
  return <div className="contact-actions">
    <EmailContact />
    {privateContact && <div className="contact-channel-card contact-private">
      <button type="button" className="button button-secondary" aria-expanded={showForm}
        onClick={() => setShowForm(value => !value)}>{t.contactFormToggle}</button>
      {showForm && <PrivateContact />}
    </div>}
  </div>;
}
