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

function MessageForm({ privateContact, email, visible = true }) {
  const { t, lang } = useLanguage();
  const node = useRef(null);
  const challenge = useRef(null);
  const [verifying, setVerifying] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('');
  const [widgetError, setWidgetError] = useState(false);
  useEffect(() => {
    if (!privateContact || !verifying || !visible) return;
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
        size: node.current.clientWidth >= 300 ? 'flexible' : 'compact',
        'response-field': false,
        callback: value => {
          if (!alive) return;
          setToken(value);
          setWidgetError(false);
        },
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
  }, [lang, privateContact, verifying, attempt, visible]);

  async function submit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (!privateContact || event.nativeEvent.submitter?.value === 'email') {
      if (!email) return;
      const reply = fields.email ? t.emailLabel + ': ' + fields.email : '';
      const body = [fields.message, fields.name, reply].filter(Boolean).join('\r\n\r\n');
      const subject = encodeURIComponent(fields.subject || '');
      window.location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + encodeURIComponent(body);
      return;
    }
    if (!token) return;
    const { name, email: replyEmail, subject, message, website } = fields;
    setStatus('sending');
    try {
      const response = await withTimeout(20000, signal => fetch(apiOrigin + '/api/contact', {
        method: 'POST',
        credentials: 'omit',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email:replyEmail, subject, message, website, token}),
        signal
      }));
      if (response.ok) { form.reset(); setStatus('sent'); }
      else setStatus(response.status === 429 ? 'contactLimited' : 'contactError');
    } catch {
      setStatus('contactError');
    } finally {
      setToken('');
      challenge.current?.api.reset(challenge.current.widget);
    }
  }

  return <form onSubmit={submit} className="contact-form" onInput={() => { if (status === 'sent') setStatus(''); }}
    onFocus={privateContact ? () => setVerifying(true) : undefined}>
    <div className="form-row">
      <label>{t.nameLabel}<input name="name" maxLength={80} autoComplete="name" required={privateContact} /></label>
      <label>{t.emailLabel}<input name="email" type="email" maxLength={180} autoComplete="email" required={privateContact} /></label>
    </div>
    <label>{t.subjectLabel}<input name="subject" maxLength={120} /></label>
    <label>{t.messageLabel}<textarea name="message" required minLength={privateContact ? 8 : undefined} maxLength={5000} rows={7} /></label>
    {privateContact ? <>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {verifying && <div className="contact-verification" ref={node} />}
      {widgetError && <div className="contact-verification-error">
        <p className="form-status error" role="alert">{t.verificationError}</p>
        <button className="inline-link" type="button" onClick={() => setAttempt(count => count + 1)}>{t.contactRetry}</button>
      </div>}
      <p className="form-privacy">{verifying && !token && !widgetError ? t.challenge + ' ' : ''}{t.formPrivacy}</p>
    </> : <p className="form-privacy">{t.contactEmailHint}</p>}
    <div className="contact-submit-row">
      <button type="submit" className="button button-accent" disabled={privateContact && (!token || status === 'sending')}>
        {privateContact ? t[status === 'sending' ? 'sending' : 'send'] : t.emailFallback} <span aria-hidden="true">↗</span>
      </button>
      {privateContact && email && <button type="submit" value="email" className="button button-secondary"
        disabled={status === 'sending'} title={t.contactEmailHint}>{t.emailFallback} <span aria-hidden="true">↗</span></button>}
    </div>
    {status && status !== 'sending' && <p className={'form-status ' + (status === 'sent' ? 'success' : 'error')} role="status">{t[status]}</p>}
  </form>;
}

export const hasPrivateContact = Boolean(apiOrigin && turnstileSiteKey);

export default function ContactForm({ visible = true }) {
  const { site, t, preview, enhanced } = useLanguage();
  const privateContact = enhanced && hasPrivateContact && !preview;
  const email = site.contact.publicEmail;
  if (!privateContact && !email) return null;
  if (enhanced) return <MessageForm email={email} privateContact={privateContact} visible={visible} />;
  return <div className="contact-static-email">
    <p>{t.contactEmailHint}</p>
    <a className="button button-accent" href={'mailto:' + email}>{t.emailFallback} <span aria-hidden="true">↗</span></a>
  </div>;
}
