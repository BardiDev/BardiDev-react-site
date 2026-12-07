import { Link } from 'react-router-dom';
import { avatarPath } from '../../shared/urls.js';
import { useLanguage } from '../i18n.jsx';
import { ContentTitle, ContentBlocks } from '../components/ContentLayout.jsx';
import { renderSection } from '../components/SiteSections.jsx';
import { Media } from '../components/Media.jsx';
import Meta from '../components/Meta.jsx';

export function HomeHero({ entry }) {
  const { site, text, t } = useLanguage();
  const isPortrait = entry.cover?.src === avatarPath;
  const englishRole = site.profile.role.en;
  const roles = (englishRole || text(site.profile.role)).split('·').map(role => role.trim()).filter(Boolean);
  return <section className={'home-hero' + (entry.cover?.src ? '' : ' no-cover')} data-title-position={entry.titlePosition}>
    <div className="home-hero-copy" data-align={entry.align}>
      <p className="hero-identity"><bdi>{site.profile.name}</bdi></p>
      <ContentTitle entry={entry} />
      {roles.length > 0 && <ul className="hero-roles">
        {roles.map((role, index) => <li key={index}><bdi lang={englishRole ? 'en' : undefined}>{role}</bdi></li>)}
      </ul>}
      <div className="hero-actions">
        <Link className="button button-accent" to="/work/">{t.browseWork}<span aria-hidden="true">↗</span></Link>
        <Link className="button button-secondary" to="/contact/">{t.getInTouch}<span aria-hidden="true">↗</span></Link>
      </div>
    </div>
    <Media image={entry.cover} className={isPortrait ? "home-hero-media hero-portrait" : "home-hero-media"} eager />
  </section>;
}

export default function Home() {
  const { site } = useLanguage();
  const entry = site.pages.home;
  return <main className="wrap-wide home-page" id="main-content" tabIndex={-1}>
    <Meta entry={entry} />
    <HomeHero entry={entry} />
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
  </main>;
}
