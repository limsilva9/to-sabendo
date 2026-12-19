import type { MovieItem, Movies } from '../../src/shared/types';
import { fetchJson } from './http';

/**
 * TMDB é gratuito para uso não comercial, com atribuição obrigatória.
 * Só roda se o segredo TMDB_API_KEY (chave v3) ou TMDB_READ_TOKEN (token v4) estiver configurado.
 */
export async function collectMovies(): Promise<Movies> {
  const base: Movies = { generatedAt: new Date().toISOString(), ok: false, nowPlaying: [], upcoming: [], trending: [] };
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
