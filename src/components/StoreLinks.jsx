import { storePlatformLogo } from '../../shared/store-platforms.js';
import { downloadPath, httpsUrl, localDownload } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { SoftwareMark } from './PortfolioDetails.jsx';

export default function StoreLinks({ entry, game = false }) {
  const { asset, site, t, text } = useLanguage();
  const links = (entry.links || []).filter(link => httpsUrl(link.url));
  const download = downloadPath(entry.download) ? entry.download : '';
  if (game && !download && !links.length) {
    return <div className="resource-action"><button type="button" className="button button-secondary" disabled>{t.comingSoon}</button></div>;
  }
  if (!download && !links.length && !entry.version) return <p className="content-notice">{t.comingSoon}</p>;
  return <div className="resource-action">
    {download && <a className="button button-accent" href={asset(download)}
      {...(localDownload(download) ? {download:true} : {target:'_blank',rel:'noopener noreferrer'})}>
      {t.download} <span aria-hidden="true">{localDownload(download) ? '↓' : '↗'}</span>
    </a>}
    {links.map((link,index) => {
      const selectedIcon = site.toolCatalog?.find(tool => tool.id === link.iconId && tool.kind === 'social')?.icon;
      const icon = selectedIcon || storePlatformLogo(link.url);
      const label = text(link.label) || t.externalResource;
      const action = {download:t.download, store:t.openListing, view:t.openListing}[link.action] || t.openListing;
      return <a className={'button store-outbound ' + (download || index ? 'button-secondary' : 'button-accent')}
        key={link.url + index} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={action + ' · ' + label}>
        {icon && <SoftwareMark source={icon} />}
        <span>{label}</span><span aria-hidden="true">↗</span>
      </a>;
    })}
    {entry.version && <p>{t.version} <bdi>{entry.version}</bdi></p>}
  </div>;
}
