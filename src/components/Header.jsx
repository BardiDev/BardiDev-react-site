import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import Monogram from './Monogram.jsx';

const navPages = ['home', 'work', 'journal', 'store', 'about', 'contact', 'support'];

export function Brand() {
  const { t } = useLanguage();
  return <>
    <Monogram className="brand-mark" />
    <span className="brand-copy">
      <strong dir="ltr" translate="no">BARDI<span className="brand-dev">DEV</span></strong>
      <small>{t.generalist}</small>
    </span>
  </>;
}

function LanguageSwitch() {
  const { t, lang, site, setLanguage } = useLanguage();
  const languages = site.languages;
  if (languages.length < 2) return null;
  const next = languages[(languages.findIndex(language => language.id === lang) + 1) % languages.length];
  return <button type="button" className="language-button" aria-label={t.changeLanguage.replace('{language}', next.label)}
    onClick={() => setLanguage(next.id)}>
    <span className="language-symbol" aria-hidden="true" />
    <bdi>{next.id.toUpperCase()}</bdi>
  </button>;
}

export default function Header() {
  const { t, enhanced } = useLanguage();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    let previous = Math.max(0, window.scrollY);
    let reversal = previous;
    let direction = 0;
    function onScroll() {
      const position = Math.max(0, window.scrollY);
      const nextDirection = Math.sign(position - previous);
      if (nextDirection && nextDirection !== direction) {
        direction = nextDirection;
        reversal = previous;
      }
      if (position <= 24 || reversal - position >= 10) setAway(false);
      else if (position >= 72 && position - reversal >= 12) {
        setAway(true);
        setOpen(false);
      }
      previous = position;
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return <header className={'site-header' + (away ? ' is-away' : '')} data-enhanced={enhanced}
    onKeyDown={event => { if (event.key === 'Escape') close(); }}>
    <a className="skip-link" href="#main-content">{t.skip}</a>
    <div className="header-inner wrap-wide">
      <Link className="brand" to="/" onClick={close} aria-label={'BardiDev · ' + t.home}><Brand /></Link>
      <nav id="main-nav" className={'main-nav' + (open ? ' is-open' : '')}>
        {navPages.map(key =>
          <NavLink key={key} to={pageRoutes[key]} end={key === 'home'} onClick={close}
            className={({isActive}) => isActive ? 'active' : ''}>{t[key]}</NavLink>
        )}
      </nav>
      {enhanced && <div className="header-controls">
        <LanguageSwitch />
        <button type="button" className={'menu-toggle' + (open ? ' is-active' : '')} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="main-nav" aria-label={open ? t.menuClose : t.menuOpen}>
          <span></span><span></span>
        </button>
      </div>}
    </div>
  </header>;
}
