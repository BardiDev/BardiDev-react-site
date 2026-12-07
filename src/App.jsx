import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import SitePage from './pages/SitePage.jsx';
import { CollectionPage, EntryPage, NotFound, Work } from './pages/Collections.jsx';

function RouteScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash === '#about' || hash === '#disciplines' || hash === '#featured' || hash === '#main-content') {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return <>
    <RouteScroll />
    <Header />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/work" element={<Work />} />
      <Route path="/work/category/:slug" element={<EntryPage type="categories" />} />
      <Route path="/work/:slug" element={<EntryPage type="projects" />} />
      <Route path="/journal" element={<CollectionPage name="journal" />} />
      <Route path="/journal/:slug" element={<EntryPage type="articles" />} />
      <Route path="/store" element={<CollectionPage name="store" />} />
      <Route path="/store/games" element={<CollectionPage name="games" />} />
      <Route path="/store/:slug" element={<EntryPage type="resources" kind="tool" />} />
      <Route path="/store/games/:slug" element={<EntryPage type="resources" kind="game" />} />
      {['about', 'contact', 'support'].map(page => <Route path={'/' + page} key={page} element={<SitePage name={page} />} />)}
      <Route path="*" element={<NotFound />} />
    </Routes>
    <Footer />
  </>;
}
