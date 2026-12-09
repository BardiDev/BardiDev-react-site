import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { LanguageProvider } from './i18n.jsx';
import { basePath } from './runtime.js';
import App from './App.jsx';

export function renderPage(route) {
  const pathname = basePath.slice(0, -1) + route;
  return {pathname, markup:renderToString(
    <StaticRouter basename={basePath} location={pathname}>
      <LanguageProvider><App /></LanguageProvider>
    </StaticRouter>
  )};
}
