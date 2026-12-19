/**
 * Hábito diário, 100% local (localStorage, sem servidor e sem conta):
 * progresso das edições, histórico de leitura, dias de frequência, quiz, "minha lista" de títulos.
 */
import { useSyncExternalStore } from 'react';

export interface HistoryEntry { id: string; title: string; url: string; source: string; category?: string; at: number }
export interface WatchEntry { key: string; title: string; poster?: string; type: 'filme' | 'serie'; tvmazeId?: number; platform?: string; addedAt: number }
export interface Habits {
  history: HistoryEntry[];
  /** dias (YYYY-MM-DD, horário local) em que a pessoa leu algo */
  days: string[];
  /** id da edição → ids lidos */
  editions: Record<string, string[]>;
  /** edições concluídas */
  done: string[];
  /** id da edição → acertos/total */
  quiz: Record<string, { score: number; total: number }>;
  watchlist: WatchEntry[];
}

const KEY = 'tosabendo:habits';
const EMPTY: Habits = { history: [], days: [], editions: {}, done: [], quiz: {}, watchlist: [] };
let state: Habits = load();
const subs = new Set<() => void>();

function load(): Habits {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return EMPTY; }
}
function commit(next: Habits) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* cota cheia: segue em memória */ }
  subs.forEach((f) => f());
}
export const today = () => new Date().toLocaleDateString('en-CA');

export function useHabits(): Habits {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => state, () => state);
}

export function markRead(entry: Omit<HistoryEntry, 'at'>, editionId?: string, editionSize?: number) {
  const s = state;
  const history = [{ ...entry, at: Date.now() }, ...s.history.filter((h) => h.id !== entry.id)].slice(0, 300);
  const d = today();
  const days = s.days.includes(d) ? s.days : [...s.days, d].slice(-400);
  const editions = { ...s.editions };
  let done = s.done;
  if (editionId) {
    const set = new Set(editions[editionId] ?? []);
    set.add(entry.id);
    editions[editionId] = [...set];
    if (editionSize && set.size >= editionSize && !done.includes(editionId)) done = [...done, editionId];
  }
  commit({ ...s, history, days, editions, done });
}

export function saveQuiz(editionId: string, score: number, total: number) {
  commit({ ...state, quiz: { ...state.quiz, [editionId]: { score, total } } });
}

export function toggleWatch(e: Omit<WatchEntry, 'addedAt'>) {
  const has = state.watchlist.some((w) => w.key === e.key);
  commit({ ...state, watchlist: has ? state.watchlist.filter((w) => w.key !== e.key) : [{ ...e, addedAt: Date.now() }, ...state.watchlist] });
}

export function clearHistory() { commit({ ...state, history: [] }); }

/** dias seguidos até hoje (ou até ontem, se hoje ainda não leu) */
export function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(d.toLocaleDateString('en-CA'))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
