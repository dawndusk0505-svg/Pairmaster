import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', () => {
    window.location.reload();
  });

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let hasReloadedForSw = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || hasReloadedForSw) return;
      hasReloadedForSw = true;
      window.location.reload();
    });

    let lastUpdateCheck = 0;
    const checkSwUpdate = () => {
      const now = Date.now();
      if (now - lastUpdateCheck < 60_000) return;
      lastUpdateCheck = now;
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => reg?.update())
        .catch(() => {});
    };

    window.addEventListener('load', checkSwUpdate, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkSwUpdate();
      }
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
