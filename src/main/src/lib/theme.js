import { useEffect, useState } from 'react';

// Light / dark mode for the public site. The choice is remembered in the browser.
// index.html applies the saved choice before the page paints, so there is no flash.
const KEY = 'q1-theme';

export function useTheme() {
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}
