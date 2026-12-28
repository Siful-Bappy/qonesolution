import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);

export function ContentProvider({ children }) {
  // In production the server puts the content into the page itself (window.__Q1_CONTENT__), so the
  // site can draw at once instead of waiting for a second request.
  const [content, setContent] = useState(() => (typeof window !== 'undefined' && window.__Q1_CONTENT__) || null);
  const [error, setError] = useState('');

  const reload = useCallback(() => api('/api/content').then(setContent).catch((e) => setError(e.message)), []);
  useEffect(() => {
    if (window.__Q1_CONTENT__) { delete window.__Q1_CONTENT__; return; }
    reload();
  }, [reload]);

  // Brand colours from the dashboard become CSS variables used by the whole theme.
  useEffect(() => {
    const c = content?.settings?.colors;
    if (!c) return;
    const root = document.documentElement.style;
    if (c.primary) root.setProperty('--c-primary', c.primary);
    if (c.accent) root.setProperty('--c-accent', c.accent);
    if (c.ink) root.setProperty('--c-ink', c.ink);
    const fav = content.settings.favicon;
    if (fav) {
      let link = document.querySelector('link[rel="icon"]');
      if (link) link.href = fav;
    }
  }, [content]);

  /** Update one top-level key locally (the dashboard calls this after saving). */
  const patch = useCallback((key, value) => setContent((c) => ({ ...c, [key]: value })), []);

  return <Ctx.Provider value={{ content, setContent, patch, reload, error }}>{children}</Ctx.Provider>;
}

export const useContent = () => useContext(Ctx);

export const visible = (list) => (list || []).filter((x) => x.visible !== false);

export function usePageTitle(title) {
  const { content } = useContent();
  useEffect(() => {
    const brand = content?.settings?.brandName || '';
    document.title = title ? `${title} | ${brand}` : content?.settings?.seoTitle || brand;
  }, [title, content]);
}
