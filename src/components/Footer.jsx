import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { siteConfig } from '../data/siteConfig.js';
export default function Footer() {
  const { t, lang } = useLanguage();
  const socials = [['YouTube', siteConfig.youtube], ['LinkedIn', siteConfig.linkedin], ['ArtStation', siteConfig.artstation], ['GitHub', siteConfig.github]].filter(([,url]) => url);
  return <footer className="site-footer">
    <div className="wrap-wide footer-main">
      <div className="footer-brand-block"><Link className="brand" to="/"><span className="brand-mark">B<span>D</span></span><span className="brand-copy"><strong>BARDIDEV</strong><small>{siteConfig.name}</small></span></Link><p>{t.footerTag}</p></div>
      <div className="footer-column"><p className="eyebrow">{t.footerExplore}</p><Link to="/work">{t.navWork}</Link><Link to="/journal">{t.navJournal}</Link><Link to="/store">{t.navStore}</Link><Link to="/support">{t.navSupport}</Link></div>
      <div className="footer-column"><p className="eyebrow">{t.footerConnect}</p><Link to="/contact">{t.navContact}</Link>{socials.map(([name,url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</div>
    </div>
    <div className="wrap-wide footer-bottom"><span>{t.footerRights}</span><span>BARDIDEV.IR <i>·</i> {lang === 'fa' ? 'ساخته‌شده با دقت' : 'MADE WITH INTENTION'}</span></div>
  </footer>;
}
