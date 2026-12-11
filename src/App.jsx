import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { siteAppearance } from '../shared/appearance.js';
import { pageRoutes } from '../shared/routes.js';
import { useLanguage } from './i18n.jsx';
import Header from './components/Header.jsx';
import SpaceObjects from './components/SpaceObjects.jsx';
import Footer from './components/Footer.jsx';
import ContactDialogProvider from './components/ContactDialog.jsx';
import Home from './pages/Home.jsx';
import SitePage from './pages/SitePage.jsx';
import Portfolio from './pages/Portfolio.jsx';
import { CollectionPage, EntryPage, NotFound, Work } from './pages/Collections.jsx';

function RouteScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function PortfolioRoute() {
  const [params] = useSearchParams();
  const legacyFilter = ['q', 'tool', 'tag', 'topic', 'category'].some(key => params.has(key));
  return legacyFilter ? <Navigate replace to={pageRoutes.projects + '?' + params} /> : <Portfolio />;
}

// Keep the bookmark usable on the static site. The enhanced route opens the
// message window over Home and returns there when the window is dismissed.
function ContactRoute() {
  const { enhanced, site } = useLanguage();
  return enhanced ? <Home metaEntry={site.pages.contact} /> : <SitePage name="contact" />;
}

export default function App() {
  const { site } = useLanguage();
  const { palette, sky } = siteAppearance(site.appearance);
  return <div className="site-appearance" data-palette={palette}>
    <ContactDialogProvider>
      {sky && <SpaceObjects />}
      <RouteScroll />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<PortfolioRoute />} />
        <Route path={pageRoutes.projects} element={<Work />} />
        <Route path="/work/category/:slug" element={<EntryPage type="categories" />} />
        <Route path="/work/:slug" element={<EntryPage type="projects" />} />
        <Route path="/journal" element={<CollectionPage name="journal" />} />
        <Route path="/journal/:slug" element={<EntryPage type="articles" />} />
        <Route path="/store" element={<CollectionPage name="store" />} />
        <Route path="/store/games" element={<CollectionPage name="games" />} />
        <Route path="/store/:slug" element={<EntryPage type="resources" kind="tool" />} />
        <Route path="/store/games/:slug" element={<EntryPage type="resources" kind="game" />} />
        <Route path={pageRoutes.contact} element={<ContactRoute />} />
        {['about', 'support'].map(page => <Route path={'/' + page} key={page} element={<SitePage name={page} />} />)}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </ContactDialogProvider>
  </div>;
}
