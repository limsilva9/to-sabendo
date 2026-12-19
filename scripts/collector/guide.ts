/**
 * Guia de Cinema e Séries — só fontes gratuitas e autorizadas:
 *  - Netflix Top 10 Brasil (oficial, semanal)  → AUDIÊNCIA
 *  - Apple TV / iTunes Brasil (RSS + lookup)   → VENDAS E ALUGUÉIS, trailer oficial, duração, sinopse em português
 *  - TVmaze API (CC BY-SA, sem chave)           → metadados de séries, nota do público, calendário de estreias por plataforma
 * Nada é estimado: campo sem dado fica vazio.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { CalendarEntry, Guide, GuideTitle, Movies } from '../../src/shared/types';
import { fetchJson } from './http';

const CACHE = '.cache/tvmaze-shows.json';
const GENRES: Record<string, string> = {
  Drama: 'Drama', Comedy: 'Comédia', Action: 'Ação', Adventure: 'Aventura', Crime: 'Crime', Thriller: 'Suspense', Horror: 'Terror', Romance: 'Romance',
  'Science-Fiction': 'Ficção científica', Fantasy: 'Fantasia', Mystery: 'Mistério', Family: 'Família', Children: 'Infantil', Anime: 'Anime', Music: 'Música',
  History: 'História', War: 'Guerra', Western: 'Faroeste', Sports: 'Esporte', Supernatural: 'Sobrenatural', Medical: 'Médico', Legal: 'Jurídico',
  Espionage: 'Espionagem', Food: 'Gastronomia', Travel: 'Viagem', Nature: 'Natureza', DIY: 'Faça você mesmo', Adult: 'Adulto', Documentary: 'Documentário',
};
const pt = (g: string[] = []) => [...new Set(g.map((x) => GENRES[x] ?? x))];
// plataformas com operação no Brasil (a disponibilidade de cada título no catálogo brasileiro deve ser conferida na plataforma)
const PLATFORMS = /^(Netflix|Prime Video|Amazon Prime Video|Disney\+|HBO Max|Max|Apple TV\+?|Globoplay|Paramount\+|Crunchyroll|Star\+|Mubi|MUBI)$/i;
const strip = (h?: string | null) => (h ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const brDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

type Show = { id: number; name: string; url: string; language?: string; genres?: string[]; premiered?: string; averageRuntime?: number; rating?: { average?: number | null }; weight?: number; image?: { medium?: string; original?: string } | null; webChannel?: { name: string } | null; network?: { name: string } | null; status?: string; summary?: string };

function loadCache(): Record<string, { at: number; show: Show | null }> {
  try { return existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}; } catch { return {}; }
}

async function tvmazeSearch(title: string, cache: ReturnType<typeof loadCache>): Promise<Show | null> {
  const k = title.toLowerCase();
  const hit = cache[k];
  if (hit && Date.now() - hit.at < 7 * 86400_000) return hit.show;
  try {
    const s = await fetchJson<Show>(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(title)}`);
    // só aceita se o nome bater de verdade (evita associar a série errada)
    const ok = s && s.name.toLowerCase().replace(/[^a-z0-9]/g, '') === k.replace(/[^a-z0-9]/g, '');
    cache[k] = { at: Date.now(), show: ok ? s : null };
    return ok ? s : null;
  } catch {
    cache[k] = { at: Date.now(), show: null };
    return null;
  }
}

function fromShow(s: Show): Partial<GuideTitle> {
  const ch = s.webChannel?.name ?? s.network?.name;
  return {
    tvmazeId: s.id, originalTitle: s.name, year: s.premiered ? Number(s.premiered.slice(0, 4)) : undefined, genres: pt(s.genres),
    runtime: s.averageRuntime ?? undefined, poster: s.image?.medium ?? undefined,
    rating: s.rating?.average ? { value: s.rating.average, scale: 10, source: 'TVmaze (nota do público)' } : undefined,
    platform: ch, status: s.status, sourceUrl: s.url,
  };
}

async function appleLookup(ids: string[]): Promise<Map<string, Record<string, any>>> {
  if (!ids.length) return new Map();
  const r = await fetchJson<{ results: Record<string, any>[] }>(`https://itunes.apple.com/lookup?id=${ids.join(',')}&country=br`);
  return new Map(r.results.map((x) => [String(x.trackId), x]));
}

async function calendar(previous?: Guide): Promise<{ entries: CalendarEntry[]; ok: boolean; message?: string; fetchedAt: string }> {
  if (previous?.calendarFetchedAt && previous.calendar.length && Date.now() - Date.parse(previous.calendarFetchedAt) < 6 * 3600_000) {
    return { entries: previous.calendar, ok: true, fetchedAt: previous.calendarFetchedAt };
  }
  const out: CalendarEntry[] = [];
  let fails = 0;
  for (let d = -7; d <= 21; d++) {
    const day = brDay(new Date(Date.now() + d * 86400_000));
    try {
      type Ep = { season: number; number: number | null; airdate: string; _embedded: { show: Show } };
      const eps = await fetchJson<Ep[]>(`https://api.tvmaze.com/schedule/web?date=${day}`);
      for (const e of eps) {
        const s = e._embedded.show;
        const ch = s.webChannel?.name;
        if (!ch || !PLATFORMS.test(ch) || e.number !== 1) continue; // só estreias (episódio 1 de temporada)
        if (out.some((x) => x.tvmazeId === s.id && x.season === e.season)) continue;
        out.push({
          date: e.airdate || day, title: s.name, season: e.season, platform: ch.replace(/^Max$/, 'HBO Max'), tvmazeId: s.id,
          poster: s.image?.medium ?? undefined, genres: pt(s.genres), language: s.language ?? undefined,
          url: s.url, newShow: e.season === 1,
          rating: s.rating?.average ?? undefined,
        });
      }
    } catch { fails++; }
  }
  out.sort((a, b) => a.date.localeCompare(b.date));
  return {
    entries: out, ok: fails < 10, fetchedAt: new Date().toISOString(),
    message: fails ? `${fails} dia(s) do calendário não puderam ser consultados no TVmaze nesta atualização.` : undefined,
  };
}

export async function collectGuide(movies: Movies, previous?: Guide): Promise<Guide> {
  const cache = loadCache();
  const titles: GuideTitle[] = [];
  const notes: string[] = [];

  // Séries do Top 10 Netflix (audiência) + metadados TVmaze
  for (const it of movies.netflixTV?.items ?? []) {
    const name = it.title;
    const s = await tvmazeSearch(name, cache);
    titles.push({
      key: `nf-tv-${name}`, title: name, type: 'serie', genres: [], platform: 'Netflix', access: 'assinatura', url: it.url ?? 'https://www.netflix.com',
      ...(s ? fromShow(s) : {}),
      ...(s ? { platform: 'Netflix' } : {}),
      season: it.subtitle,
      rankings: [{ source: 'Netflix Top 10 Brasil', metric: 'audiência', rank: it.rank, weeks: it.weeks, period: movies.netflixTV?.updated }],
    });
  }
  // Filmes do Top 10 Netflix (sem metadados: TVmaze não cobre filmes)
  for (const it of movies.netflixFilms?.items ?? []) {
    titles.push({
      key: `nf-film-${it.title}`, title: it.title, type: 'filme', genres: [], platform: 'Netflix', access: 'assinatura', url: it.url ?? 'https://www.netflix.com',
      rankings: [{ source: 'Netflix Top 10 Brasil', metric: 'audiência', rank: it.rank, weeks: it.weeks, period: movies.netflixFilms?.updated }],
    });
  }
  // Apple TV / iTunes (vendas e aluguéis) + lookup: trailer oficial, duração, gênero, sinopse PT
  const apple = movies.appleMovies?.items ?? [];
  let lookup = new Map<string, Record<string, any>>();
  try {
    lookup = await appleLookup(apple.map((a) => a.url?.match(/id(\d+)/)?.[1] ?? '').filter(Boolean));
  } catch (e) { notes.push(`Detalhes da Apple indisponíveis (${(e as Error).message}).`); }
  for (const it of apple) {
    const id = it.url?.match(/id(\d+)/)?.[1] ?? '';
    const r = lookup.get(id);
    titles.push({
      key: `apple-${id || it.title}`, title: it.title, type: 'filme',
      year: r?.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) : undefined,
      genres: r?.primaryGenreName ? [r.primaryGenreName] : it.subtitle ? [it.subtitle.split(' · ')[0]] : [],
      runtime: r?.trackTimeMillis ? Math.round(r.trackTimeMillis / 60000) : undefined,
      synopsis: (r?.longDescription ?? it.summary)?.slice(0, 420),
      poster: it.image, trailer: r?.previewUrl, ageRating: r?.contentAdvisoryRating,
      platform: 'Apple TV', access: 'aluguel ou compra', url: it.url ?? 'https://tv.apple.com/br',
      rankings: [{ source: 'Apple TV / iTunes Brasil', metric: 'vendas e aluguéis', rank: it.rank, period: movies.appleMovies?.updated?.slice(0, 10) }],
    });
  }

  const cal = await calendar(previous);
  if (cal.message) notes.push(cal.message);
  try { writeFileSync(CACHE, JSON.stringify(cache)); } catch { /* sem cache local */ }
  return {
    generatedAt: new Date().toISOString(), titles, calendar: cal.entries, calendarFetchedAt: cal.fetchedAt,
    calendarNote: 'Datas de estreia mundial na plataforma, segundo o TVmaze. O catálogo brasileiro pode ter datas diferentes: confirme na plataforma.',
    notes,
    limits: [
      'Estreias nos cinemas brasileiros: não há API gratuita e autorizada sem chave. Mostramos as notícias sobre estreias publicadas pelos veículos.',
      '"Onde assistir" usa só o que as fontes informam (Netflix, Apple TV, canal do TVmaze). O JustWatch não tem API pública e proíbe coleta automática.',
      'O ranking da Apple mistura compras e aluguéis: a Apple não publica rankings separados no Brasil.',
      'Os títulos do Top 10 da Netflix aparecem como a Netflix divulga, muitas vezes em inglês.',
    ],
  };
}
