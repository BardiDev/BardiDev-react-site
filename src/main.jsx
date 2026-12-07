import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from './i18n.jsx';
import { basePath } from './runtime.js';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basePath}>
      <LanguageProvider><App /></LanguageProvider>
    </BrowserRouter>
  </StrictMode>
);
