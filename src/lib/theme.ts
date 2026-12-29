import { useCallback, useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

/** Same key is read by the inline script in index.html before first paint. */
const STORAGE_KEY = 'astrobrain-theme';
const CHANGE_EVENT = 'astrobrain-theme-change';

function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#FFFFFF' : '#050816');
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  // Keeps other open tabs in step with the one where the theme was changed.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) applyTheme(e.newValue === 'light' ? 'light' : 'dark');
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, (): Theme => 'dark');

  const toggleTheme = useCallback(() => {
    const next: Theme = getTheme() === 'light' ? 'dark' : 'light';
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the theme still changes, it just is not remembered.
    }
    applyTheme(next);
  }, []);

  return { theme, toggleTheme };
}
