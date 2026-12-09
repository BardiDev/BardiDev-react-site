import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from './i18n.jsx';
import { basePath } from './runtime.js';
import App from './App.jsx';
import './styles.css';

const root = document.getElementById('root');
const app = <StrictMode>
  <BrowserRouter basename={basePath}>
    <LanguageProvider><App /></LanguageProvider>
  </BrowserRouter>
</StrictMode>;

if (root.dataset.prerenderedPath === location.pathname && !location.search) hydrateRoot(root, app);
else createRoot(root).render(app);
