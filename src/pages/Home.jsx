import { useRef } from 'react';
import { useSectionEntrance } from '../components/useSectionEntrance.js';
import { Link } from 'react-router-dom';
import { avatarPath } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { ContentTitle, ContentBlocks } from '../components/ContentLayout.jsx';
import { renderHomeSection } from '../components/SiteSections.jsx';
import { Media } from '../components/Media.jsx';
import { ConnectionActions } from '../components/ConnectionActions.jsx';
import Meta from '../components/Meta.jsx';
import './home-layout.css';

export function HomeHero({ entry }) {
  const { site, text, t } = useLanguage();
  const isPortrait = entry.cover?.src === avatarPath;
  const englishRole = site.profile.role.en;
  const roles = (englishRole || text(site.profile.role)).split('·').map(role => role.trim()).filter(Boolean);
  return <section className={'home-hero home-introduction' + (entry.cover?.src ? '' : ' no-cover')} data-title-position={entry.titlePosition}>
    <div className="home-hero-copy" data-align={entry.align}>
      <p className="hero-identity"><bdi>{site.profile.name}</bdi></p>
      <ContentTitle entry={entry} />
      {roles.length > 0 && <ul className="hero-roles">
        {roles.map((role, index) => <li key={index}><bdi lang={englishRole ? 'en' : undefined}>{role}</bdi></li>)}
      </ul>}
      <div className="hero-actions home-primary-actions">
        <ConnectionActions />
        <Link className="home-portfolio-link inline-link" to="/work/">{t.browseWork}<span aria-hidden="true">↗</span></Link>
      </div>
    </div>
    <Media image={entry.cover} className={isPortrait ? "home-hero-media hero-portrait" : "home-hero-media"} interactive={isPortrait} eager />
  </section>;
}

export default function Home({ metaEntry }) {
  const { site } = useLanguage();
  const entry = site.pages.home;
  const main = useRef(null);
  useSectionEntrance(main, '.content-blocks > div', entry.blocks);
  return <main ref={main} className="wrap-wide home-page" id="main-content" tabIndex={-1}>
    <Meta entry={metaEntry || entry} />
    <HomeHero entry={entry} />
    <ContentBlocks blocks={entry.blocks} renderSection={renderHomeSection} />
  </main>;
}
