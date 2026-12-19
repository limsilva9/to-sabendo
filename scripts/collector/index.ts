/**
 * Coletor do Tô sabendo — roda de hora em hora no GitHub Actions.
 * 1. carrega o histórico (arquivos locais ou o site já publicado);
 * 2. lê os feeds RSS com limites de uso e requisições condicionais;
 * 3. classifica, filtra por janela de 7 dias e remove duplicadas;
 * 4. escreve JSONs estáticos em public/data/ (servidos pelo Cloudflare Pages).
 * Nenhuma IA, nenhum banco de dados, nenhuma API paga.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATEGORIES } from '../../src/shared/categories';
import type { Meta, NewsItem, SourceStatus } from '../../src/shared/types';
import { classify } from './classify';
import { dedupe } from './dedupe';
import { FEEDS } from './feeds';
import { politeFetch, saveHttpCache, stats } from './http';
import { collectIndicators } from './indicators';
import { collectMovies } from './movies';
import { parseFeed } from './rss';
import { brDate, canonicalUrl, hashId } from './text';
import { collectTrends } from './trends';

const OUT = 'public/data';
const RETENTION_DAYS = 7;
const MAX_TOTAL = 2500;
const LATEST_MAX = 400;
const CATEGORY_MAX = 120;
const PREVIOUS = process.env.PREVIOUS_DATA_URL?.replace(/\/$/, ''); // ex.: https://to-sabendo.pages.dev/data

async function readJson<T>(rel: string): Promise<T | undefined> {
  const local = join(OUT, rel);
  if (existsSync(local)) {
    try { return JSON.parse(readFileSync(local, 'utf8')) as T; } catch { /* segue */ }
  }
  if (PREVIOUS) {
    try {
      const r = await fetch(`${PREVIOUS}/${rel}`, { headers: { 'cache-control': 'no-cache' } });
      if (r.ok) return (await r.json()) as T;
    } catch { /* primeira execução ou site fora do ar */ }
  }
  return undefined;
}

function write(rel: string, data: unknown) {
  const p = join(OUT, rel);
  mkdirSync(join(p, '..'), { recursive: true });
  writeFileSync(p, JSON.stringify(data));
}

async function main() {
  const started = Date.now();
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;

  // 1) histórico
  const prevMeta = await readJson<Meta>('meta.json');
  const archiveIndex = (await readJson<{ days: string[] }>('archive/index.json'))?.days ?? [];
  const previous: NewsItem[] = [];
  for (const day of archiveIndex) {
    const items = await readJson<NewsItem[]>(`archive/${day}.json`);
    if (items) previous.push(...items);
  }
  const firstSeen = new Map(previous.map((i) => [canonicalUrl(i.url), i.publishedAt]));
  console.log(`Histórico: ${previous.length} itens de ${archiveIndex.length} dia(s)`);

  // 2) feeds
  const sources: SourceStatus[] = [];
  const fresh: NewsItem[] = [];
  await Promise.all(
    FEEDS.map(async (f) => {
      const prev = prevMeta?.sources.find((s) => s.id === f.id);
      const status: SourceStatus = { id: f.id, name: f.name, url: f.url, homepage: f.homepage, ok: false, items: 0, lastSuccess: prev?.lastSuccess };
      try {
        const r = await politeFetch(f.url, { conditional: true });
        if (r.notModified) {
          Object.assign(status, { ok: true, items: prev?.items ?? 0, lastSuccess: new Date().toISOString() });
        } else if (r.status !== 200) {
          status.error = `HTTP ${r.status}`;
        } else {
          const raw = parseFeed(r.text).slice(0, f.max ?? 25);
          for (const it of raw) {
            const cu = canonicalUrl(it.url);
            const publishedAt = it.publishedAt ?? firstSeen.get(cu) ?? new Date().toISOString();
            if (Date.parse(publishedAt) < cutoff) continue;
            fresh.push({
              id: hashId(cu),
              title: it.title,
              summary: it.summary,
              url: it.url,
              image: it.image,
              source: f.name,
              sourceId: f.id,
              publishedAt,
              categories: classify(it.title, f.categories),
              scope: f.scope,
              lang: f.lang ?? 'pt',
            });
          }
          Object.assign(status, { ok: true, items: raw.length, lastSuccess: new Date().toISOString() });
          if (raw.length === 0) { status.ok = false; status.error = 'Feed sem itens'; }
        }
      } catch (e) {
        status.error = (e as Error).message;
      }
      sources.push(status);
    }),
  );
  saveHttpCache();

  // 3) mescla, janela de retenção, deduplicação
  const merged = [...previous.filter((i) => Date.parse(i.publishedAt) >= cutoff), ...fresh];
  const { items: unique, removed } = dedupe(merged);
  unique.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const all = unique.slice(0, MAX_TOTAL);

  // 4) integrações extras
  const [{ indicators, integrations }, trends, movies] = await Promise.all([collectIndicators(), collectTrends(), collectMovies()]);
  integrations.googleTrends = { ok: trends.googleTrends.ok, message: trends.googleTrends.message ?? 'Buscas em alta no Brasil (Google Trends RSS)', updatedAt: trends.generatedAt };
  integrations.wikipedia = { ok: trends.wikipedia.ok, message: trends.wikipedia.message ?? 'Mais lidos da Wikipédia em português', updatedAt: trends.generatedAt };
  integrations.hackerNews = { ok: trends.hackerNews.ok, message: trends.hackerNews.message ?? 'Em alta no Hacker News', updatedAt: trends.generatedAt };
  integrations.tmdb = { ok: movies.ok, message: movies.message ?? 'Filmes e séries via TMDB', updatedAt: movies.ok ? movies.generatedAt : undefined };

  // 5) escrita
  const catCounts: Record<string, number> = {};
  rmSync(join(OUT, 'categories'), { recursive: true, force: true });
  for (const c of CATEGORIES) {
    const list = all.filter((i) => i.categories.includes(c.slug));
    catCounts[c.slug] = list.length;
    write(`categories/${c.slug}.json`, list.slice(0, CATEGORY_MAX));
  }
  const byDay = new Map<string, NewsItem[]>();
  for (const i of all) {
    const d = brDate(i.publishedAt);
    if (!byDay.has(d)) byDay.set(d, []);
    byDay.get(d)!.push(i);
  }
  const days = [...byDay.keys()].sort().reverse();
  const archiveDir = join(OUT, 'archive');
  if (existsSync(archiveDir)) for (const f of readdirSync(archiveDir)) rmSync(join(archiveDir, f));
  for (const d of days) write(`archive/${d}.json`, byDay.get(d));
  write('archive/index.json', { days });
  write('latest.json', all.slice(0, LATEST_MAX));
  write('indicators.json', { generatedAt: new Date().toISOString(), items: indicators });
  write('trends.json', trends);
  write('movies.json', movies);
  sources.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const meta: Meta = { generatedAt: new Date().toISOString(), totalItems: all.length, categories: catCounts, sources, integrations };
  write('meta.json', meta);

  const okFeeds = sources.filter((s) => s.ok).length;
  console.log(`Feeds OK: ${okFeeds}/${sources.length} · novos lidos: ${fresh.length} · duplicadas removidas: ${removed} · total: ${all.length}`);
  console.log(`Requisições: ${stats.requests} (304: ${stats.notModified}, erros: ${stats.errors}) · ${((Date.now() - started) / 1000).toFixed(1)}s`);
  for (const s of sources.filter((x) => !x.ok)) console.warn(`  ⚠ ${s.name}: ${s.error}`);
  if (okFeeds === 0) {
    console.error('Nenhum feed respondeu — mantendo dados anteriores e falhando a execução.');
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
