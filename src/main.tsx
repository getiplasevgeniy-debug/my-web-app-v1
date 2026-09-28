import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './lib/i18n.tsx';
import { PricesProvider } from './lib/pricesContext.tsx';
import './index.css';

function removeBoltBadge() {
  const selectors = [
    'a[href*="bolt.new"]',
    '[data-bolt-badge]',
    '#bolt-badge',
    '.bolt-badge',
  ];
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.remove());
  });
  // Also check by text content
  document.querySelectorAll('a, div, span').forEach(el => {
    if (el.textContent?.trim() === 'Made in Bolt') {
      (el as HTMLElement).closest('a, div[style]')?.remove() || el.remove();
    }
  });
}

removeBoltBadge();
const observer = new MutationObserver(removeBoltBadge);
observer.observe(document.body, { childList: true, subtree: true });

// Prevent pinch-to-zoom on iOS Safari (ignores user-scalable=no since iOS 10)
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });

let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd < 300) e.preventDefault();
  lastTouchEnd = now;
}, { passive: false });

document.addEventListener('touchstart', (e) => {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <PricesProvider>
        <App />
      </PricesProvider>
    </LanguageProvider>
  </StrictMode>
);
