import { Star } from 'lucide-react';
import { useJson } from '../lib/data';
import { formatDate } from '../lib/format';
import type { MovieItem, Movies as MoviesData, NewsItem } from '../shared/types';
import { NewsTile } from '../components/NewsCard';
import { Shelf } from '../components/Shelf';
import { ShelfSkeleton, Unavailable, UpdatedAt } from '../components/ui';

function Poster({ m }: { m: MovieItem }) {
  return (
    <a href={m.url} target="_blank" rel="noopener noreferrer" className="group w-36 shrink-0 snap-start sm:w-44">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface-2">
        {m.poster ? <img src={m.poster} alt={`Pôster de ${m.title}`} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid size-full place-items-center p-3 text-center font-display font-bold">{m.title}</div>}
        {m.rating ? <span className="absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold text-white"><Star className="size-3 fill-yellow-400 text-yellow-400" /> {m.rating}</span> : null}
      </div>
      <p className="mt-2 line-clamp-2 text-sm font-bold leading-tight">{m.title}</p>
      {m.releaseDate && <p className="text-xs text-muted">{m.type === 'tv' ? 'Série · ' : ''}{formatDate(m.releaseDate)}</p>}
    </a>
  );
}

function NewsShelf({ slug, title }: { slug: string; title: string }) {
  const { data, loading } = useJson<NewsItem[]>(`categories/${slug}.json`);
  if (loading && !data) return <ShelfSkeleton />;
  if (!data?.length) return null;
  return <Shelf title={title} to={`/categoria/${slug}`}>{data.slice(0, 14).map((i) => <NewsTile key={i.id} item={i} />)}</Shelf>;
}

export default function Movies() {
  const { data } = useJson<MoviesData>('movies.json');
  return (
    <div className="space-y-10">
      <header className="relative -mx-4 -mt-2 overflow-hidden px-4 pb-8 pt-12 md:-mx-8 md:rounded-t-2xl md:px-8" style={{ background: 'linear-gradient(160deg,#F43F5E 0%,#7C5CFF 60%, transparent 100%)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Especial</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">Cinema e Séries</h1>
        <p className="mt-2 text-white/85">Estreias, lançamentos e o que está em alta no streaming</p>
        <div className="mt-3"><UpdatedAt /></div>
      </header>

      {data && !data.ok && <Unavailable title="Estreias e lançamentos indisponíveis" message={data.message ?? 'Integração indisponível.'} />}

      {data?.ok && (
        <>
          {data.nowPlaying.length > 0 && <Shelf title="Em cartaz no Brasil">{data.nowPlaying.map((m) => <Poster key={m.id} m={m} />)}</Shelf>}
          {data.upcoming.length > 0 && <Shelf title="Estreias que vêm aí">{data.upcoming.map((m) => <Poster key={m.id} m={m} />)}</Shelf>}
          {data.trending.length > 0 && <Shelf title="Em alta na semana" subtitle="Filmes e séries">{data.trending.map((m) => <Poster key={`${m.type}-${m.id}`} m={m} />)}</Shelf>}
          <p className="text-xs text-muted">Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB. Dados e imagens: <a className="underline" href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">themoviedb.org</a>.</p>
        </>
      )}

      <NewsShelf slug="cinema-series" title="Notícias de cinema e séries" />
      <NewsShelf slug="reality-shows" title="Reality shows" />
      <NewsShelf slug="musica" title="Música e festivais" />
    </div>
  );
}
