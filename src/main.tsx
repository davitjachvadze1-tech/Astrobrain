import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// After a new release an open tab may ask for a page file that is gone: reload once.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('astrobrain-reloaded')) return;
  sessionStorage.setItem('astrobrain-reloaded', '1');
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(<App />);
