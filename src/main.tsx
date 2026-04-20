import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './lib/i18n.tsx';
import { PricesProvider } from './lib/pricesContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <PricesProvider>
        <App />
      </PricesProvider>
    </LanguageProvider>
  </StrictMode>
);
