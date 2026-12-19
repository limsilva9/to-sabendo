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
import type { Market, Meta, Movies, NewsItem, SourceStatus } from '../../src/shared/types';
import { classify } from './classify';
import { dedupe } from './dedupe';
import { FEEDS } from './feeds';
import { politeFetch, saveHttpCache, stats } from './http';
import { collectIndicators } from './indicators';
import { collectMovies } from './movies';
import { collectMarket } from './market';
import { enrichImages } from './images';
import { buildFameMatcher, relevanceFilter, tightenGossip } from './relevance';
import { parseFeed } from './rss';
import { brDate, canonicalUrl, hashId, normalize } from './text';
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

const BUZZ = new Set(['reality-shows', 'celebridades', 'memes', 'trends', 'trending-topics', 'polemicas', 'influenciadores', 'musica', 'produtos-virais', 'girias', 'cinema-series', 'esportes']);

/**
 * "Bombando agora" — relevância calculada sem IA, só com sinais objetivos:
 * quantos veículos deram a mesma notícia (+ fontes), se cita um termo em alta no Google Trends,
 * se é de um assunto "de conversa" (realities, memes, música…) e quão recente é.
 */
function rankHot(items: NewsItem[], trendTerms: string[], fame: (t: string) => number): NewsItem[] {
  const now = Date.now();
  const terms = trendTerms.map((t) => normalize(t)).filter((t) => t.length >= 4);
  const seenSource = new Map<string, number>();
  return items
    .filter((i) => now - Date.parse(i.publishedAt) < 36 * 3600_000)
    .map((i) => {
      const title = ` ${normalize(i.title)} `;
      const hours = (now - Date.parse(i.publishedAt)) / 3600_000;
      let score = (i.alsoIn?.length ?? 0) * 3;
      if (terms.some((t) => title.includes(` ${t} `) || t.split(' ').length > 1 && title.includes(t))) score += 6;
      if (i.categories.some((c) => BUZZ.has(c))) score += 3;
      if (i.categories.includes('trending-topics')) score += 3;
      if (i.image) score += 1;
      if (fame(i.title) > 0) score += 5;
      score *= 1 / (1 + hours / 12);
      return { ...i, score: Math.round(score * 100) / 100 };
    })
    .sort((a, b) => b.score - a.score)
    // no máximo 3 por veículo, para variar
    .filter((i) => { const n = (seenSource.get(i.source) ?? 0) + 1; seenSource.set(i.source, n); return n <= 3; })
    .slice(0, 40);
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
            // agregador: "Título - Veículo" → título limpo + crédito ao veículo original, sem resumo
            if (f.aggregator) {
              const src = (it.sourceName || it.title.split(' - ').at(-1) || f.name).replace(/^www\./, '');
              const dash = it.title.lastIndexOf(' - ');
              if (dash > 20) it.title = it.title.slice(0, dash).trim();
              it.summary = '';
              it.sourceName = src;
            }
            const cu = canonicalUrl(it.url);
            const publishedAt = it.publishedAt ?? firstSeen.get(cu) ?? new Date().toISOString();
            if (Date.parse(publishedAt) < cutoff) continue;
            fresh.push({
              id: hashId(cu),
              title: it.title,
              summary: it.summary,
              url: it.url,
              image: it.image,
              source: f.aggregator ? it.sourceName! : f.name,
              sourceId: f.aggregator ? `${f.id}:${it.sourceName}` : f.id,
              via: f.aggregator ? 'Google Notícias' : undefined,
              publishedAt,
              categories: classify(it.title, f.categories, it.summary),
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

  // 4) integrações extras
  const prevMarket = await readJson<Market>('market.json');
  const prevMovies = await readJson<Movies>('movies.json');
  const [{ indicators, integrations }, trends, movies, market] = await Promise.all([collectIndicators(), collectTrends(), collectMovies(prevMovies ?? undefined), collectMarket(prevMarket)]);
  integrations.b3 = { ok: market.ok, message: market.ok ? `Cotações oficiais da B3 — fechamento de ${market.refDate}` : market.message ?? 'B3 indisponível', updatedAt: market.generatedAt };
  integrations.googleTrends = { ok: trends.googleTrends.ok, message: trends.googleTrends.message ?? 'Buscas em alta no Brasil (Google Trends RSS)', updatedAt: trends.generatedAt };
  integrations.wikipedia = { ok: trends.wikipedia.ok, message: trends.wikipedia.message ?? 'Mais lidos da Wikipédia em português', updatedAt: trends.generatedAt };
  integrations.music = { ok: trends.music.ok, message: trends.music.message ?? 'Top músicas do Brasil (Apple Music)', updatedAt: trends.music.updated };
  integrations.tmdb = { ok: movies.ok, message: movies.message ?? 'Filmes e séries via TMDB', updatedAt: movies.ok ? movies.generatedAt : undefined };

  // 3) mescla, janela de retenção, deduplicação, relevância
  const merged = [...previous.filter((i) => Date.parse(i.publishedAt) >= cutoff && i.lang !== 'en'), ...fresh];
  const { items: unique, removed } = dedupe(merged);
  unique.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const fame = buildFameMatcher([...trends.googleTrends.items.map((t) => t.title), ...trends.wikipedia.items.slice(0, 30).map((w) => w.title)]);
  // reclassifica tudo (inclusive o histórico) com as regras atuais
  const feedCats = new Map(FEEDS.map((f) => [f.id, f.categories]));
  for (const it of unique) {
    const cats = feedCats.get(it.sourceId.split(':')[0]) ?? it.categories.filter((c) => c === 'brasil' || c === 'mundo');
    it.categories = classify(it.title, cats, it.summary);
    if (!it.categories.length) it.categories = [it.scope === 'mundo' ? 'mundo' : 'brasil'];
  }
  // descarta itens de fontes que saíram da lista
  const known = unique.filter((it) => feedCats.has(it.sourceId.split(':')[0]));
  const rel = relevanceFilter(known, fame);
  const gossipOut = tightenGossip(rel.kept, fame);
  console.log(`Relevância: ${rel.droppedCrime} ocorrências policiais removidas · ${rel.droppedLocal} locais/sites fora da lista · ${rel.droppedJunk} loterias/ofertas/podcasts · ${rel.droppedSocial} posts de redes sociais · ${gossipOut} itens sem famosos fora de Celebridades`);
  const all = rel.kept.slice(0, MAX_TOTAL);
  const img = await enrichImages(all);
  console.log(`Capas: ${img.found} encontradas em ${img.tried} páginas consultadas · sem imagem: ${all.filter((x) => !x.image).length}`);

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
  write('hot.json', rankHot(all, trends.googleTrends.items.map((t) => t.title), fame));
  write('indicators.json', { generatedAt: new Date().toISOString(), items: indicators });
  write('trends.json', trends);
  write('movies.json', movies);
  write('market.json', market);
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
