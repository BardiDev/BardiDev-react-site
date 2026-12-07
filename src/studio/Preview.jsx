import { MemoryRouter } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { LanguageProvider } from '../i18n.jsx';
import { ContentBlocks, ContentHeader } from '../components/ContentLayout.jsx';
import { renderSection } from '../components/SiteSections.jsx';
import PortfolioDetails from '../components/PortfolioDetails.jsx';
import StoreLinks from '../components/StoreLinks.jsx';
import { CollectionPage, Work } from '../pages/Collections.jsx';
import { HomeHero } from '../pages/Home.jsx';
import SitePage from '../pages/SitePage.jsx';
import { useEditor } from './fields.jsx';

const collections = {articles:'journal', resources:'store', categories:'work', projects:'work'};

function Layout({ entry, group, page }) {
  if (page === 'work') return <Work embedded />;
  if (['journal','store','games'].includes(page)) return <CollectionPage name={page} embedded />;
  if (['about','contact','support'].includes(page)) return <SitePage name={page} embedded />;
  const collection = group === 'resources' && entry.kind === 'game' ? 'games' : collections[group];
  return <>
    {page === 'home' ? <HomeHero entry={entry} /> : <ContentHeader entry={entry} />}
    {group === 'resources' && <StoreLinks entry={entry} />}
    <ContentBlocks blocks={entry.blocks} renderSection={renderSection} />
    {collection && <PortfolioDetails entry={entry} collection={collection} />}
  </>;
}

export default function Preview({ entry, group, page, publicBase }) {
  const { site, locale, direction, stagedAssets, copy } = useEditor();
  return <aside className="editor-preview">
    <div className="editor-preview-bar"><h2>{copy.preview}</h2><span dir="ltr">{locale.toUpperCase()}</span></div>
    <div className="editor-preview-canvas" dir={direction} lang={locale} inert="">
      <MemoryRouter key={page} initialEntries={[pageRoutes[page] || '/']}>
        <LanguageProvider site={site} locale={locale} publicBase={publicBase} stagedAssets={stagedAssets} persist={false}>
          <Layout entry={entry} group={group} page={page} />
        </LanguageProvider>
      </MemoryRouter>
    </div>
  </aside>;
}
