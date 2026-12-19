/**
 * Cliente HTTP "educado": limite de concorrência, intervalo mínimo por domínio,
 * timeout, uma nova tentativa e requisições condicionais (ETag / Last-Modified)
 * para não baixar de novo o que não mudou. Tudo isso protege as fontes e
 * mantém o uso dentro de limites gratuitos.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const USER_AGENT =
  process.env.COLLECTOR_USER_AGENT ||
  `ToSabendoBot/1.0 (+${process.env.SITE_URL || 'https://github.com/'}; coletor de RSS de hora em hora) node-fetch`;

const CACHE_FILE = '.cache/http-cache.json';
const MAX_CONCURRENCY = 6;
const MIN_INTERVAL_PER_HOST_MS = 1200;
const TIMEOUT_MS = 15000;

type CacheEntry = { etag?: string; lastModified?: string; at: string };
let cache: Record<string, CacheEntry> = {};
try { if (existsSync(CACHE_FILE)) cache = JSON.parse(readFileSync(CACHE_FILE, 'utf8')); } catch { cache = {}; }

export function saveHttpCache() {
  mkdirSync(dirname(CACHE_FILE), { recursive: true });
  writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 0));
}

let active = 0;
const waiting: (() => void)[] = [];
const lastHit = new Map<string, number>();
export const stats = { requests: 0, notModified: 0, errors: 0 };

async function acquire() {
  if (active < MAX_CONCURRENCY) { active++; return; }
  await new Promise<void>((r) => waiting.push(r));
  active++;
}
function release() { active--; waiting.shift()?.(); }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitHost(url: string) {
  const host = new URL(url).host;
  for (;;) {
    const last = lastHit.get(host) ?? 0;
    const wait = last + MIN_INTERVAL_PER_HOST_MS - Date.now();
    if (wait <= 0) { lastHit.set(host, Date.now()); return; }
    await sleep(wait);
  }
}

/** Respeita o charset do cabeçalho ou da declaração XML (ex.: Folha usa ISO-8859-1). */
function decodeBody(bytes: Uint8Array, contentType: string | null): string {
  const head = new TextDecoder('ascii').decode(bytes.slice(0, 200));
  const enc = (contentType?.match(/charset=([\w-]+)/i)?.[1] || head.match(/encoding=["']([\w-]+)["']/i)?.[1] || 'utf-8').toLowerCase();
  try { return new TextDecoder(enc).decode(bytes); } catch { return new TextDecoder('utf-8').decode(bytes); }
}

export interface FetchResult { status: number; notModified: boolean; text: string }

export async function politeFetch(url: string, opts: { conditional?: boolean; accept?: string; headers?: Record<string, string> } = {}): Promise<FetchResult> {
  await acquire();
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      await waitHost(url);
      const headers: Record<string, string> = {
        'user-agent': USER_AGENT,
        accept: opts.accept || 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, */*;q=0.5',
        ...opts.headers,
      };
      const c = opts.conditional ? cache[url] : undefined;
      if (c?.etag) headers['if-none-match'] = c.etag;
      if (c?.lastModified) headers['if-modified-since'] = c.lastModified;
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      try {
        stats.requests++;
        const res = await fetch(url, { headers, signal: ctrl.signal, redirect: 'follow' });
        if (res.status === 304) { stats.notModified++; return { status: 304, notModified: true, text: '' }; }
        if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
        if (!res.ok) return { status: res.status, notModified: false, text: '' };
        const text = decodeBody(new Uint8Array(await res.arrayBuffer()), res.headers.get('content-type'));
        if (opts.conditional) {
          cache[url] = { etag: res.headers.get('etag') ?? undefined, lastModified: res.headers.get('last-modified') ?? undefined, at: new Date().toISOString() };
        }
        return { status: res.status, notModified: false, text };
      } catch (e) {
        if (attempt === 1) { stats.errors++; throw e; }
        await sleep(2000);
      } finally {
        clearTimeout(t);
      }
    }
    throw new Error('unreachable');
  } finally {
    release();
  }
}

export async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T> {
  const r = await politeFetch(url, { accept: 'application/json', headers });
  if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
  return JSON.parse(r.text) as T;
}
