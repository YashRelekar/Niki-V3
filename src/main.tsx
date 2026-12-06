import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// PWA service worker for production only. In dev the SW caches modules and
// serves stale bundles after edits — unregister any leftover one.
if (import.meta.env.DEV) {
  navigator.serviceWorker?.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  });
  if ('caches' in window) {
    caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
  }
} else {
  const { registerSW } = await import('virtual:pwa-register');
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(<App />);
