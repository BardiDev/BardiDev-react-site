import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import Monogram from './Monogram.jsx';
import ContactLink from './ContactLink.jsx';
import './header-menus.css';

const navPages = ['home', 'work', 'about', 'journal', 'store'];
const activeClass = ({isActive}) => isActive ? 'active' : '';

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

function LanguageSwitch({ open, toggle, closeDropdown }) {
  const { t, lang, site, setLanguage } = useLanguage();
  const listId = useId();
  const button = useRef(null);
  if (site.languages.length < 2) return null;

  function choose(id) {
    setLanguage(id);
    closeDropdown();
    button.current.focus();
  }

  return <div className="language-disclosure header-disclosure">
    <button ref={button} type="button" className="language-button" aria-label={t.language} title={t.language}
      aria-expanded={open} aria-controls={listId} data-disclosure="language" onClick={toggle}>
      <span className="language-symbol" aria-hidden="true" />
    </button>
    <ul className="header-popover language-popover" id={listId} aria-label={t.language} hidden={!open}>
      {site.languages.map(language => <li key={language.id}>
        <button type="button" lang={language.id} dir={language.dir} aria-pressed={language.id === lang}
          onClick={() => choose(language.id)}>
          <bdi dir="ltr" className="language-code">{language.id.toUpperCase()}</bdi>
          <bdi>{language.label}</bdi>
        </button>
      </li>)}
    </ul>
  </div>;
}

function PortfolioNav({ enhanced, open, toggle, hover, close }) {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const listId = useId();
  const inPortfolio = pathname.startsWith(pageRoutes.work);
  return <div className="header-portfolio-disclosure header-disclosure"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) hover(false); }}
    onPointerEnter={enhanced ? event => {
      if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 851px)').matches) hover(true);
    } : undefined}
    onPointerLeave={enhanced ? event => {
      if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) hover(false);
    } : undefined}>
    <div className="portfolio-nav-line">
      {enhanced ? <button type="button" className={'portfolio-menu-label' + (inPortfolio ? ' active' : '')}
        data-disclosure="portfolio" aria-controls={listId} aria-expanded={open}
        onClick={event => {
          if (event.detail && window.matchMedia('(hover:hover) and (min-width:851px)').matches) hover(true);
          else toggle();
        }}>{t.work}</button> : <NavLink to={pageRoutes.work} end className={activeClass}>{t.work}</NavLink>}
    </div>
    <div id={listId} className={enhanced ? 'header-popover portfolio-popover' : 'portfolio-static'} hidden={enhanced && !open}>
      {enhanced && <NavLink to={pageRoutes.work} end className={activeClass} onClick={close}>{t.work}</NavLink>}
      <NavLink to={pageRoutes.projects} end className={activeClass} onClick={close}>{t.projects}</NavLink>
    </div>
  </div>;
}

export default function Header() {
  const { t, enhanced } = useLanguage();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [dropdown, setDropdown] = useState('');
  const header = useRef(null);
  const menu = useRef(null);
  const close = () => { setOpen(false); setDropdown(''); };
  const toggle = name => setDropdown(current => current === name ? '' : name);
  const hoverPortfolio = visible => setDropdown(current => visible ? 'portfolio' : current === 'portfolio' ? '' : current);

  useEffect(() => {
    function outside(event) {
      if (header.current?.contains(event.target)) return;
      setDropdown('');
      setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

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
        setDropdown('');
      }
      previous = position;
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleEscape(event) {
    if (event.key !== 'Escape') return;
    if (dropdown) {
      event.currentTarget.querySelector('[data-disclosure="' + dropdown + '"]')?.focus();
      setDropdown('');
    } else if (open) {
      menu.current?.focus();
      setOpen(false);
    }
  }

  return <header ref={header} className={'site-header' + (away ? ' is-away' : '')} data-enhanced={enhanced}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setDropdown('');
    }}
    onKeyDown={handleEscape}>
    <a className="skip-link" href="#main-content">{t.skip}</a>
    <div className="header-inner wrap-wide">
      <Link className="brand" to="/" onClick={close} aria-label={'BardiDev · ' + t.home}><Brand /></Link>
      <nav id="main-nav" className={'main-nav' + (open ? ' is-open' : '')}>
        {navPages.map(key => key === 'work'
          ? <PortfolioNav key={key} enhanced={enhanced} open={dropdown === 'portfolio'} hover={hoverPortfolio}
              toggle={() => toggle('portfolio')} close={close} />
          : <NavLink key={key} to={pageRoutes[key]} end={key === 'home'} onClick={close} className={activeClass}>{t[key]}</NavLink>
        )}
      </nav>
      <div className="header-controls">
        <ContactLink className="contact-nav-action" aria-label={t.contact} onClick={close} title={t.getInTouch}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m4 7 8 6 8-6" />
          </svg>
          <span>{t.contact}</span>
        </ContactLink>
        <NavLink to={pageRoutes.support} className={({isActive}) => 'support-orbit' + (isActive ? ' active' : '')}
          aria-label={t.supportRock} title={t.supportRock} onClick={close}>
          <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
            <path className="orbit-back" d="M8.5 18.4c-4.3 3.3-6.2 6.1-5.3 7.6 1.4 2.8 9.4.7 18.1-3.8 8.6-4.6 14.2-10.4 12.4-12.4-1-1.4-4.3-1-8.6.4" />
            <path className="orbit-heart" d="M17.9 26.2C15.5 24.7 8.2 19.8 8.2 14a5.4 5.4 0 0 1 9.7-3.3 5.4 5.4 0 0 1 9.7 3.3c0 5.8-7.3 10.7-9.7 12.2Z" />
            <path className="orbit-front" d="M6.5 26.8c4.3-.1 10.4-2.5 15.2-5.1 3.5-1.9 6.2-3.8 8.7-6.2" />
            <circle className="orbit-satellite" cx="30.6" cy="15.4" r="1.7" />
          </svg>
        </NavLink>
        {enhanced && <><LanguageSwitch open={dropdown === 'language'} toggle={() => { setOpen(false); toggle('language'); }}
          closeDropdown={() => setDropdown('')} />
        <button ref={menu} type="button" className={'menu-toggle' + (open ? ' is-active' : '')}
          onClick={() => { setDropdown(''); setOpen(!open); }}
          aria-expanded={open} aria-controls="main-nav" aria-label={open ? t.menuClose : t.menuOpen}>
          <span></span><span></span>
        </button></>}
      </div>
    </div>
  </header>;
}
