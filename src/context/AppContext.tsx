import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { NewsItem } from '../shared/types';
import { loadFavorites, loadPrefs, saveFavorites, savePrefs, type Prefs } from '../lib/storage';

interface AppState {
  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;
  favorites: NewsItem[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (item: NewsItem) => void;
  isDark: boolean;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<Prefs>(loadPrefs);
  const [favorites, setFavorites] = useState<NewsItem[]>(loadFavorites);
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = () => setSystemDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const isDark = prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#140D1F' : '#FAF8F2');
  }, [isDark]);

  const setPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefsState((p) => { const n = { ...p, ...patch }; savePrefs(n); return n; });
  }, []);

  const favIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);
  const toggleFavorite = useCallback((item: NewsItem) => {
    setFavorites((f) => {
      const n = f.some((x) => x.id === item.id) ? f.filter((x) => x.id !== item.id) : [item, ...f];
      saveFavorites(n);
      return n;
    });
  }, []);

  const value = useMemo(() => ({ prefs, setPrefs, favorites, isFavorite: (id: string) => favIds.has(id), toggleFavorite, isDark }), [prefs, setPrefs, favorites, favIds, toggleFavorite, isDark]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp fora do AppProvider');
  return c;
}
