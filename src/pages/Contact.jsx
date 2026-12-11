import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { siteConfig } from '../data/siteConfig.js';
import Meta from '../components/Meta.jsx';
export default function Contact() {
  const { t, lang } = useLanguage();
  const [form, setForm] = useState({name:'',email:'',subject:'',message:'',website:''});
  const [status, setStatus] = useState('idle');
  function change(e){setForm(prev=>({...prev,[e.target.name]:e.target.value}));}
  async function submit(e){e.preventDefault();setStatus('sending');try{const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});if(!response.ok)throw new Error('Request failed');setStatus('success');setForm({name:'',email:'',subject:'',message:'',website:''});}catch{setStatus('error');}}
  return <main className="wrap-wide interior-page contact-page"><Meta title={t.navContact} description={t.contactPageText}/><div className="page-intro"><p className="eyebrow">{t.contactPageKicker}</p><h1>{t.contactPageTitle}</h1><p>{t.contactPageText}</p></div><div className="contact-form-layout"><form className="contact-form" onSubmit={submit}>
    <div className="form-row"><label>{t.nameLabel}<input required maxLength="80" autoComplete="name" name="name" value={form.name} onChange={change}/></label><label>{t.emailLabel}<input required type="email" maxLength="180" autoComplete="email" name="email" value={form.email} onChange={change}/></label></div>
    <label>{t.subjectLabel}<input maxLength="120" name="subject" value={form.subject} onChange={change}/></label>
    <label>{t.messageLabel}<textarea required minLength="8" maxLength="5000" rows="7" name="message" value={form.message} onChange={change}/></label>
    <label className="honeypot" aria-hidden="true">Website<input tabIndex="-1" autoComplete="off" name="website" value={form.website} onChange={change}/></label>
    <p className="form-privacy">{t.privacyNotice}</p><button className="button button-accent submit-button" type="submit" disabled={status==='sending'}>{status==='sending'?t.sending:t.sendMessage}<span>↗</span></button>
    {status==='success'&&<p className="form-status success" role="status">{t.messageSent}</p>}{status==='error'&&<p className="form-status error" role="alert">{t.messageError}</p>}
  </form><aside className="contact-aside"><div className="aside-monogram">BD</div><p className="eyebrow">{t.navContact}</p>{siteConfig.email?<a className="email-link" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>:<p className="aside-small">{t.emailNotSet}</p>}<div className="aside-divider"/><p className="eyebrow">BARDI<span className="brand-dev">DEV</span> / 2026</p><p className="aside-small">{lang==='fa'?'پیام‌ها به شکل خصوصی روی سرور ذخیره می‌شوند؛ مسیر عمومی برای مشاهده پیام‌ها وجود ندارد.':'Messages are stored privately on the server; there is no public inbox endpoint.'}</p></aside></div><div className="page-back"><Link className="inline-link" to="/">← {t.backHome}</Link></div></main>;
}
