import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { siteConfig } from '../data/siteConfig.js';
export default function Header() {
  const { t, lang, toggleLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const links = [
    ['/work', t.navWork], ['/journal', t.navJournal], ['/store', t.navStore], ['/#about', t.navAbout], ['/contact', t.navContact]
  ];
  return <header className="site-header">
    <div className="header-inner wrap-wide">
      <Link className="brand" to="/" onClick={() => setOpen(false)} aria-label={`${siteConfig.brand} home`}>
        <span className="brand-mark">B<span>D</span></span><span className="brand-copy"><strong>BARDIDEV</strong><small>{lang === 'fa' ? 'پورتفولیو و استودیو شخصی' : 'PORTFOLIO / PERSONAL STUDIO'}</small></span>
      </Link>
      <button className={`menu-toggle ${open ? 'is-active' : ''}`} onClick={() => setOpen(v => !v)} aria-expanded={open} aria-label={open ? t.menuClose : t.menuOpen}><span></span><span></span></button>
      <nav className={`main-nav ${open ? 'is-open' : ''}`}>
        {links.map(([to, label]) => to.startsWith('/#') ? <a key={to} href={to} onClick={() => setOpen(false)}>{label}</a> : <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({isActive}) => isActive ? 'active' : ''}>{label}</NavLink>)}
        <button className="language-toggle" onClick={toggleLanguage} aria-label="Switch language">{t.language}<span>↗</span></button>
      </nav>
    </div>
  </header>;
}
