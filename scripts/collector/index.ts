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
import { collectGuide } from './guide';
import { REPERTORIO } from '../../src/shared/repertorio';
import type { Edition, EditionIndex, Guide, Market, Meta, Movies, NewsItem, SourceStatus } from '../../src/shared/types';
import { brNow, buildEdition } from './edition';
import { classify, decide } from './classify';
import { editoria, unwrapUrl } from './editoria';
import { detectKind, extractEntities, groupEvents, NaiveBayes } from './nlp';
import { dedupe } from './dedupe';
import { FEEDS } from './feeds';
import { politeFetch, saveHttpCache, stats } from './http';
import { collectIndicators } from './indicators';
import { collectMovies } from './movies';
import { collectMarket } from './market';
import { enrichImages } from './images';
import { buildFameMatcher, relevanceFilter, tightenGossip } from './relevance';
import { parseFeed } from './rss';
import { brDate, canonicalUrl, decodeEntities, hashId, normalize, truncate } from './text';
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


/**
 * "Bombando agora" — relevância calculada sem IA, só com sinais objetivos:
 * quantos veículos deram a mesma notícia (+ fontes), se cita um termo em alta no Google Trends,
 * se é de um assunto "de conversa" (realities, memes, música…) e quão recente é.
 */
const SOFT_HOT = new Set(['celebridades', 'reality-shows', 'influenciadores', 'polemicas', 'memes', 'trends', 'produtos-virais', 'girias', 'moda-beleza', 'lifestyle-viagens']);
const ESSENTIAL = new Set(['politica', 'economia', 'investimentos', 'mundo', 'brasil', 'saude', 'tecnologia-ia', 'ciencia-espaco', 'meio-ambiente', 'negocios', 'carreira']);

/**
 * "Bombando agora" — relevância sem IA, com sinais objetivos e COTAS editoriais:
 * cobertura (veículos e matérias sobre o mesmo fato), busca em alta no Google, recência.
 * Opinião/serviço ficam fora; um item por acontecimento; no máximo 25% de fofoca/entretenimento.
 */
function rankHot(items: NewsItem[], trendTerms: string[], fame: (t: string) => number): NewsItem[] {
  const now = Date.now();
  const terms = trendTerms.map((t) => normalize(t)).filter((t) => t.length >= 4);
  const scored = items
    .filter((i) => now - Date.parse(i.publishedAt) < 36 * 3600_000 && !['opiniao', 'analise', 'servico'].includes(i.kind ?? ''))
    .map((i) => {
      const title = ` ${normalize(i.title)} `;
      const hours = (now - Date.parse(i.publishedAt)) / 3600_000;
      let score = (i.alsoIn?.length ?? 0) * 3 + ((i.eventSize ?? 1) - 1) * 2;
      if (terms.some((t) => title.includes(` ${t} `) || (t.split(' ').length > 1 && title.includes(t)))) score += 5;
      if (ESSENTIAL.has(i.primary ?? i.categories[0])) score += 2;
      if (i.categories.includes('trending-topics')) score += 2;
      if (i.image) score += 1;
      if (fame(i.title) > 0) score += 2;
      if (i.kind === 'rumor') score -= 2;
      score *= 1 / (1 + hours / 12);
      return { ...i, score: Math.round(score * 100) / 100 };
    })
    .sort((a, b) => b.score - a.score);
  const out: NewsItem[] = [];
  const perSource = new Map<string, number>();
  const perCat = new Map<string, number>();
  const events = new Set<string>();
  let soft = 0;
  for (const i of scored) {
    if (out.length >= 40) break;
    const cat = i.primary ?? i.categories[0];
    if (i.eventId && events.has(i.eventId)) continue;
    if ((perSource.get(i.source) ?? 0) >= 3 || (perCat.get(cat) ?? 0) >= Math.max(4, Math.ceil(out.length / 4))) continue;
    const isSoft = SOFT_HOT.has(cat);
    if (isSoft && soft >= Math.max(2, Math.floor((out.length + 1) * 0.25))) continue;
    out.push(i);
    if (i.eventId) events.add(i.eventId);
    perSource.set(i.source, (perSource.get(i.source) ?? 0) + 1);
    perCat.set(cat, (perCat.get(cat) ?? 0) + 1);
    if (isSoft) soft++;
  }
  return out;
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
  // limpa de novo textos antigos (entidades HTML, cortes no meio da frase)
  for (const it of unique) {
    it.title = decodeEntities(it.title).replace(/\s+/g, ' ').trim();
    it.url = unwrapUrl(it.url);
    if (it.alsoIn) it.alsoIn = it.alsoIn.map((a) => ({ ...a, url: unwrapUrl(a.url) }));
    if (it.summary) {
      it.summary = truncate(decodeEntities(it.summary));
      it.partial = it.summary.endsWith('…') || undefined;
    }
  }

  // classificação v2 (inclusive o histórico): editoria da URL + Naive Bayes + palavras + regras de contexto
  const feedCats = new Map(FEEDS.map((f) => [f.id, f.categories]));
  const eds = new Map(unique.map((it) => [it.id, editoria(it.url)]));
  const nb = new NaiveBayes();
  for (const it of unique) { const e = eds.get(it.id)!; if (e.cat) nb.train(it.title, it.summary, e.cat); }
  console.log(`Classificador: Naive Bayes treinado com ${nb.size} notícias rotuladas pela editoria (${nb.labels.length} temas)`);
  for (const it of unique) {
    const e = eds.get(it.id)!;
    const cats = feedCats.get(it.sourceId.split(':')[0]) ?? it.categories.filter((c) => c === 'brasil' || c === 'mundo');
    const d = decide({ title: it.title, summary: it.summary, feedCategories: cats, editoriaCat: e.cat, nb: nb.predict(it.title, it.summary), scope: it.scope, local: e.local });
    it.categories = d.categories;
    it.primary = d.primary;
    it.kind = detectKind(it.title, it.summary, e.kind);
    it.entities = extractEntities(it.title, it.summary);
  }
  // descarta itens de fontes que saíram da lista
  const known = unique.filter((it) => feedCats.has(it.sourceId.split(':')[0]));
  const rel = relevanceFilter(known, fame);
  const gossipOut = tightenGossip(rel.kept, fame);
  const staticFame = buildFameMatcher([]);
  for (const it of rel.kept) {
    // famoso (artista, atleta, influenciador) em Brasil/Mundo sem assunto de política/economia → Celebridades
    if ((it.categories[0] === 'brasil' || it.categories[0] === 'mundo') && it.categories.length === 1 && staticFame(it.title) > 0 && it.kind !== 'opiniao') it.categories = ['celebridades'];
    it.primary = it.categories[0];
  }
  const events = groupEvents(rel.kept);
  console.log(`Acontecimentos: ${events} grupos de matérias sobre o mesmo fato · opinião/análise: ${rel.kept.filter((x) => x.kind === 'opiniao' || x.kind === 'analise').length}`);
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
  // Sua Dose Diária: congela a edição da manhã (>= 6h) e o giro da noite (>= 19h); mantém as anteriores
  const edIndex = (await readJson<EditionIndex>('edicoes/index.json'))?.editions ?? [];
  const kept: EditionIndex['editions'] = [];
  const prevIds = new Set<string>();
  for (const e of edIndex.slice(0, 60)) {
    const ed = await readJson<Edition>(`edicoes/${e.id}.json`);
    if (!ed) continue;
    write(`edicoes/${e.id}.json`, ed);
    kept.push(e);
    if (Date.now() - Date.parse(ed.generatedAt) < 30 * 3600_000) ed.items.forEach((x) => prevIds.add(x.id));
  }
  const { date: today, hour } = brNow();
  const due: ('manha' | 'noite')[] = [];
  if (hour >= 6 && !kept.some((e) => e.id === `${today}-manha`)) due.push('manha');
  if (hour >= 19 && !kept.some((e) => e.id === `${today}-noite`)) due.push('noite');
  // primeira execução de madrugada: gera o giro da noite ANTERIOR, para não ocupar o de hoje
  const yesterday = new Date(Date.parse(today) - 86400_000).toISOString().slice(0, 10);
  const backfill = !kept.length && !due.length;
  if (backfill) due.push('noite');
  for (const kind of due) {
    const ed = buildEdition(kind, all, trends, market, prevIds, backfill ? yesterday : today);
    ed.items.forEach((x) => prevIds.add(x.id));
    write(`edicoes/${ed.id}.json`, ed);
    kept.unshift({ id: ed.id, kind, date: ed.date, title: ed.title, items: ed.items.length, totalMinutes: ed.totalMinutes });
    console.log(`Edição ${ed.id}: ${ed.items.length} acontecimentos, ~${ed.totalMinutes} min, quiz com ${ed.quiz.length} perguntas`);
  }
  kept.sort((a, b) => b.id.localeCompare(a.id));
  write('edicoes/index.json', { editions: kept.slice(0, 60) });

  write('hot.json', rankHot(all, trends.googleTrends.items.map((t) => t.title), fame));
  write('indicators.json', { generatedAt: new Date().toISOString(), items: indicators });
  write('trends.json', trends);
  write('movies.json', movies);
  write('market.json', market);
  write('repertorio.json', REPERTORIO);
  const guide = await collectGuide(movies, await readJson<Guide>('cinema.json'));
  write('cinema.json', guide);
  console.log(`Guia de cinema: ${guide.titles.length} títulos, ${guide.calendar.length} estreias no calendário${guide.notes.length ? ' · ' + guide.notes.join(' ') : ''}`);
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
