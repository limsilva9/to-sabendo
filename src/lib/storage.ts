import type { Scope } from '../shared/categories';
import type { NewsItem } from '../shared/types';

export type Theme = 'system' | 'light' | 'dark';

export interface Prefs {
  theme: Theme;
  interests: string[];
  scope: 'all' | Scope;
  voiceURI?: string;
  rate: number;
  onboarded: boolean;
  listenCategories: string[];
  listenCount: number;
}

const PREFS_KEY = 'tosabendo:prefs';
const FAV_KEY = 'tosabendo:favorites';

export const DEFAULT_PREFS: Prefs = {
  theme: 'system',
  interests: [],
  scope: 'all',
  rate: 1,
  onboarded: false,
  listenCategories: ['brasil', 'mundo', 'economia'],
  listenCount: 10,
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export const loadPrefs = (): Prefs => read(PREFS_KEY, DEFAULT_PREFS);
export const savePrefs = (p: Prefs) => localStorage.setItem(PREFS_KEY, JSON.stringify(p));

/** Favoritos guardam uma cópia da notícia: continuam disponíveis mesmo depois que saem do feed. */
export function loadFavorites(): NewsItem[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? (JSON.parse(raw) as NewsItem[]) : [];
  } catch {
    return [];
  }
}
export const saveFavorites = (f: NewsItem[]) => localStorage.setItem(FAV_KEY, JSON.stringify(f.slice(0, 500)));
