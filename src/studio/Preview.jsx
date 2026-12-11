import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { siteAppearance } from '../../shared/appearance.js';
import { isGameEntry } from '../../shared/game-details.js';
import GameDetails from '../components/GameDetails.jsx';
import { availableGameMedia, gameMediaName } from '../components/GameGallery.jsx';
import { pageRoutes } from '../../shared/routes.js';
import { LanguageProvider, useLanguage } from '../i18n.jsx';
import SpaceObjects from '../components/SpaceObjects.jsx';
import { ContentBlocks, ContentHeader } from '../components/ContentLayout.jsx';
import { renderHomeSection, renderSection } from '../components/SiteSections.jsx';
import PortfolioDetails from '../components/PortfolioDetails.jsx';
import StoreLinks from '../components/StoreLinks.jsx';
import { CollectionPage, Work } from '../pages/Collections.jsx';
import { HomeHero } from '../pages/Home.jsx';
import { Discipline } from '../components/DisciplineReader.jsx';
import Portfolio from '../pages/Portfolio.jsx';
import SitePage from '../pages/SitePage.jsx';
import { useEditor } from './fields.jsx';

const collections = {articles:'journal', resources:'store', categories:'projects', projects:'projects'};

function Layout({ entry, group, page, gallery, selectedMedia }) {
  const { site } = useLanguage();
  if (group === 'categories' && gallery) return <div className="portfolio-overview"><Discipline category={entry}
    projects={site.projects.filter(p => p.published && p.category === entry.slug && (p.portfolioFeatured ?? p.featured))}
    number="01" expanded onSelect={() => {}} /></div>;
  if (page === 'work') return <Portfolio embedded />;
  if (page === 'projects') return <Work embedded />;
  if (['journal','store','games'].includes(page)) return <CollectionPage name={page} embedded />;
  if (['about','contact','support'].includes(page)) return <SitePage name={page} embedded />;
  if (isGameEntry(entry, group)) return <GameDetails entry={entry} group={group} selectedMedia={selectedMedia} />;
  const collection = collections[group];
  return <>
    {page === 'home' ? <HomeHero entry={entry} /> : <ContentHeader entry={entry} />}
    {group === 'resources' && <StoreLinks entry={entry} />}
    <ContentBlocks blocks={entry.blocks} renderSection={page === 'home' ? renderHomeSection : renderSection} />
    {collection && <PortfolioDetails entry={entry} collection={collection} />}
  </>;
}

export default function Preview({ entry, group, page, publicBase }) {
  const { site, locale, direction, stagedAssets, copy, local } = useEditor();
  const { palette, sky } = siteAppearance(site.appearance);
  const [gallery, setGallery] = useState(true);
  const [gameMediaId, setGameMediaId] = useState('');
  const gameMedia = isGameEntry(entry, group) ? availableGameMedia(entry.cover, entry.gameDetails?.media) : [];
  const selectedMedia = gameMedia.find(item => item.id === gameMediaId)?.id || gameMedia[0]?.id;
  return <aside className="editor-preview">
    <div className="editor-preview-bar"><h2>{copy.preview}</h2>
      {group === 'categories' && <select aria-label={copy.preview} value={gallery ? 'gallery' : 'page'} onChange={event => setGallery(event.target.value === 'gallery')}>
        <option value="gallery">{copy.previewDiscipline}</option><option value="page">{copy.previewCategoryPage}</option>
      </select>}
      {gameMedia.length > 1 && <select aria-label={copy.gameMedia} value={selectedMedia} onChange={event => setGameMediaId(event.target.value)}>
        {gameMedia.map((item, index) => <option key={item.id} value={item.id}>{gameMediaName(item, index, copy, local)}</option>)}
      </select>}<span dir="ltr">{locale.toUpperCase()}</span></div>
    <div className="editor-preview-canvas" data-palette={palette} dir={direction} lang={locale} inert="">
      <MemoryRouter key={page} initialEntries={[pageRoutes[page] || '/']}>
        {sky && <SpaceObjects />}
        <LanguageProvider site={site} locale={locale} publicBase={publicBase} stagedAssets={stagedAssets} persist={false}>
          <Layout entry={entry} group={group} page={page} gallery={gallery} selectedMedia={selectedMedia} />
        </LanguageProvider>
      </MemoryRouter>
    </div>
  </aside>;
}
