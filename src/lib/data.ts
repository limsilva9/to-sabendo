import { useEffect, useState } from 'react';

/**
 * Leitura dos JSONs estáticos gerados pelo coletor.
 * - cache em memória por 5 min (controle de uso: no máximo 1 requisição por arquivo a cada 5 min);
 * - o service worker (NetworkFirst) guarda a última versão para uso offline;
 * - VITE_DATA_BASE_URL permite servir os dados de outro lugar, se necessário.
 */
const BASE = (import.meta.env.VITE_DATA_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/data';
const TTL = 5 * 60 * 1000;
const memory = new Map<string, { at: number; promise: Promise<unknown> }>();

export class DataUnavailableError extends Error {}

export function loadJson<T>(path: string, force = false): Promise<T> {
  const hit = memory.get(path);
  if (!force && hit && Date.now() - hit.at < TTL) return hit.promise as Promise<T>;
  const promise = fetch(`${BASE}/${path}`, { cache: force ? 'no-cache' : 'default' }).then(async (r) => {
    if (!r.ok) throw new DataUnavailableError(`HTTP ${r.status}`);
    const type = r.headers.get('content-type') || '';
    if (!type.includes('json')) throw new DataUnavailableError('Dados ainda não gerados');
    return r.json();
  });
  memory.set(path, { at: Date.now(), promise });
  promise.catch(() => memory.delete(path));
  return promise as Promise<T>;
}

export function invalidateAll() { memory.clear(); }

export interface Loadable<T> { data?: T; error?: string; loading: boolean }

export function useJson<T>(path: string | null, refreshKey = 0): Loadable<T> {
  const [state, setState] = useState<Loadable<T>>({ loading: !!path });
  useEffect(() => {
    if (!path) { setState({ loading: false }); return; }
    let alive = true;
    setState((s) => ({ data: s.data, loading: true }));
    loadJson<T>(path, refreshKey > 0)
      .then((data) => alive && setState({ data, loading: false }))
      .catch((e: Error) => alive && setState({ loading: false, error: e.message }));
    return () => { alive = false; };
  }, [path, refreshKey]);
  return state;
}
