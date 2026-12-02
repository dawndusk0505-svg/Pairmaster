import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

async function purgeSwAndCaches(): Promise<boolean> {
  let hadSwOrCache = false;
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (registrations.length > 0) hadSwOrCache = true;
      await Promise.all(registrations.map((reg) => reg.unregister().catch(() => false)));
    }
  } catch {
    // ignore SW unregister errors
  }
  try {
    if ('caches' in window) {
      const cacheKeys = await caches.keys();
      if (cacheKeys.length > 0) hadSwOrCache = true;
      await Promise.all(cacheKeys.map((key) => caches.delete(key).catch(() => false)));
    }
  } catch {
    // ignore CacheStorage errors
  }
  return hadSwOrCache;
}

async function purgeSwAndCachesAndReload(guardKey: string): Promise<void> {
  try {
    if (sessionStorage.getItem(guardKey) === '1') {
      return;
    }
    sessionStorage.setItem(guardKey, '1');
  } catch {
    // ignore sessionStorage restrictions
  }
  await purgeSwAndCaches();
  window.location.reload();
}

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault?.();
    void purgeSwAndCachesAndReload('pm_preload_heal_once');
  });

  if (import.meta.env.DEV) {
    // Proactively remove any previously installed dev Service Worker / stale caches
    // so .dev previews never trap mobile browsers on old chunk manifests.
    const hadActiveController =
      'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);
    void purgeSwAndCaches().then(() => {
      if (hadActiveController) {
        try {
          if (sessionStorage.getItem('pm_dev_sw_cleaned') !== '1') {
            sessionStorage.setItem('pm_dev_sw_cleaned', '1');
            window.location.reload();
          }
        } catch {
          // ignore
        }
      }
    });
  } else if ('serviceWorker' in navigator) {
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
