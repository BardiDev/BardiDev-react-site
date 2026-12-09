import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n.jsx';
import { Brand } from './Header.jsx';
import { SoftwareMark } from './PortfolioDetails.jsx';

export function ExternalLinks({ links, className }) {
  const { site, text } = useLanguage();
  return <div className={className}>
    {links.map((link, index) => {
      const icon = site.toolCatalog?.find(tool => tool.id === link.iconId && tool.kind === 'social')?.icon;
      return <a className="external-link" key={link.url + index} href={link.url} target="_blank" rel="noopener noreferrer">
        {icon && <SoftwareMark source={icon} />}
        <bdi>{text(link.label)}</bdi><span aria-hidden="true">↗</span>
      </a>;
    })}
  </div>;
}

export default function Footer() {
  const { t, site } = useLanguage();
  return <footer className="site-footer">
    <div className="wrap-wide footer-main">
      <div className="footer-brand-block">
        <Link className="brand" to="/" aria-label={'BardiDev · ' + t.home}><Brand /></Link>
      </div>
      <nav className="footer-column" aria-label={t.explore}>
        <p className="eyebrow">{t.explore}</p>
        <div className="footer-links">
          {['work','journal','store','about','support'].map(key => <Link key={key} to={'/' + key + '/'}>{t[key]}</Link>)}
        </div>
      </nav>
      <div className="footer-column">
        <p className="eyebrow">{t.social}</p>
        <div className="footer-links">
          <Link to="/contact/">{t.contact}</Link>
          <ExternalLinks links={site.profile.links} className="footer-links" />
        </div>
      </div>
    </div>
    <div className="wrap-wide footer-bottom">
      <span>© {t.rights}</span>
    </div>
  </footer>;
}
