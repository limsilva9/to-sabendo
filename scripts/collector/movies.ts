import type { Chart, ChartItem, MovieItem, Movies } from '../../src/shared/types';
import { fetchJson, USER_AGENT } from './http';

/**
 * Top 10 semanal oficial da Netflix no Brasil (arquivo público em netflix.com/tudum/top10).
 * O arquivo tem ~30 MB e muda uma vez por semana: só é baixado de novo após 12 h.
 */
async function netflixTop10(previous?: Movies): Promise<Pick<Movies, 'netflixFilms' | 'netflixTV' | 'netflixFetchedAt'>> {
  if (previous?.netflixFetchedAt && previous.netflixFilms?.ok && Date.now() - Date.parse(previous.netflixFetchedAt) < 12 * 3600_000) {
    return { netflixFilms: previous.netflixFilms, netflixTV: previous.netflixTV, netflixFetchedAt: previous.netflixFetchedAt };
  }
  const source = 'Netflix Top 10 (dados oficiais)';
  const sourceUrl = 'https://www.netflix.com/tudum/top10/brazil';
  const fail = (message: string): Chart => ({ ok: false, message, source, sourceUrl, items: [] });
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    const r = await fetch('https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv', { headers: { 'user-agent': USER_AGENT }, signal: ctrl.signal });
    clearTimeout(timer);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const rows = (await r.text()).split('\n').filter((l) => l.startsWith('Brazil\t')).map((l) => l.split('\t'));
    const week = rows.reduce((w, c) => (c[2] > w ? c[2] : w), '');
    const pick = (cat: string): Chart => {
      const items: ChartItem[] = rows
        .filter((c) => c[2] === week && c[3] === cat)
        .map((c) => ({
          rank: Number(c[4]),
          title: c[5],
          subtitle: c[6] && c[6] !== 'N/A' && c[6] !== c[5] ? c[6].replace(`${c[5]}: `, '') : undefined,
          weeks: Number(c[7]) || undefined,
          url: `https://www.netflix.com/search?q=${encodeURIComponent(c[5])}`,
        }))
        .sort((a, b) => a.rank - b.rank);
      return items.length ? { ok: true, updated: week, source, sourceUrl, items } : fail('Ranking do Brasil não encontrado no arquivo da Netflix.');
    };
    return { netflixFilms: pick('Films'), netflixTV: pick('TV'), netflixFetchedAt: new Date().toISOString() };
  } catch (e) {
    const msg = `Top 10 da Netflix indisponível nesta atualização (${(e as Error).message}).`;
    return previous?.netflixFilms?.ok ? { netflixFilms: previous.netflixFilms, netflixTV: previous.netflixTV, netflixFetchedAt: previous.netflixFetchedAt } : { netflixFilms: fail(msg), netflixTV: fail(msg) };
  }
}

/** Filmes mais vendidos/alugados no Apple TV (iTunes) do Brasil: feed RSS público da Apple, sem chave. */
async function appleTopMovies(): Promise<Chart> {
  const source = 'Apple TV / iTunes Brasil';
  const sourceUrl = 'https://tv.apple.com/br';
  try {
    type E = Record<string, any>;
    const d = await fetchJson<{ feed: { updated?: { label: string }; entry: E[] } }>('https://itunes.apple.com/br/rss/topmovies/limit=20/json');
    const items: ChartItem[] = (d.feed.entry ?? []).map((e, i) => ({
      rank: i + 1,
      title: e['im:name']?.label,
      subtitle: [e.category?.attributes?.label, e['im:releaseDate']?.attributes?.label?.slice(-4)].filter(Boolean).join(' · '),
      image: (e['im:image']?.at(-1)?.label as string | undefined)?.replace(/\/\d+x\d+bb\./, '/300x450bb.'),
      url: e.link?.attributes?.href ?? e.id?.label,
      summary: (e.summary?.label as string | undefined)?.slice(0, 280),
    })).filter((x) => x.title);
    return { ok: items.length > 0, updated: d.feed.updated?.label, source, sourceUrl, items, message: items.length ? undefined : 'Feed da Apple vazio.' };
  } catch (e) {
    return { ok: false, source, sourceUrl, items: [], message: `Ranking da Apple indisponível (${(e as Error).message}).` };
  }
}

/**
 * TMDB é gratuito para uso não comercial, com atribuição obrigatória.
 * Só roda se o segredo TMDB_API_KEY (chave v3) ou TMDB_READ_TOKEN (token v4) estiver configurado.
 */
export async function collectMovies(previous?: Movies): Promise<Movies> {
  const [nf, apple] = await Promise.all([netflixTop10(previous), appleTopMovies()]);
  const base: Movies = { generatedAt: new Date().toISOString(), ok: false, nowPlaying: [], upcoming: [], trending: [], ...nf, appleMovies: apple };
  const key = process.env.TMDB_API_KEY;
  const token = process.env.TMDB_READ_TOKEN;
  if (!key && !token) {
    return { ...base, message: 'Integração com o TMDB não configurada: estreias e lançamentos ficam indisponíveis. As notícias de cinema e séries continuam funcionando.' };
  }
  const headers = token ? { authorization: `Bearer ${token}` } : undefined;
  const q = (path: string, params: string) =>
    `https://api.themoviedb.org/3/${path}?language=pt-BR&${params}${key && !token ? `&api_key=${key}` : ''}`;
  type R = { results: Record<string, unknown>[] };
  const map = (r: Record<string, unknown>, fallback: 'movie' | 'tv'): MovieItem => {
    const type = (r.media_type as 'movie' | 'tv') || fallback;
    return {
      id: r.id as number,
      title: (r.title || r.name) as string,
      overview: ((r.overview as string) || '').slice(0, 300),
      poster: r.poster_path ? `https://image.tmdb.org/t/p/w342${r.poster_path}` : undefined,
      backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/w780${r.backdrop_path}` : undefined,
      releaseDate: (r.release_date || r.first_air_date) as string | undefined,
      rating: typeof r.vote_average === 'number' && (r.vote_count as number) > 20 ? Math.round((r.vote_average as number) * 10) / 10 : undefined,
      type,
      url: `https://www.themoviedb.org/${type}/${r.id}`,
    };
  };
  try {
    const [now, up, tr] = await Promise.all([
      fetchJson<R>(q('movie/now_playing', 'region=BR&page=1'), headers),
      fetchJson<R>(q('movie/upcoming', 'region=BR&page=1'), headers),
      fetchJson<R>(q('trending/all/week', ''), headers),
    ]);
    return {
      ...base,
      ok: true,
      nowPlaying: now.results.slice(0, 20).map((r) => map(r, 'movie')),
      upcoming: up.results
        .filter((r) => !r.release_date || String(r.release_date) >= new Date().toISOString().slice(0, 10))
        .slice(0, 20)
        .map((r) => map(r, 'movie')),
      trending: tr.results.filter((r) => r.media_type !== 'person').slice(0, 20).map((r) => map(r, 'movie')),
    };
  } catch (e) {
    return { ...base, message: `TMDB indisponível nesta atualização (${(e as Error).message}).` };
  }
}
