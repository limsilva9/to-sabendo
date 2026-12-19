import { Clapperboard, Tv } from 'lucide-react';
import type { Chart, ChartItem, Movies } from '../shared/types';
import { formatDate } from '../lib/format';
import { Shelf } from './Shelf';
import { Unavailable } from './ui';

const GRADS = ['#E50914,#7C1D1D', '#7C5CFF,#1E1B4B', '#F43F5E,#4C0519', '#0EA5E9,#082F49', '#F59E0B,#451A03', '#10B981,#022C22'];

/** Card de ranking estilo "Top 10" de streaming: número gigante + pôster */
function RankCard({ it, kind }: { it: ChartItem; kind: 'tv' | 'film' }) {
  const g = GRADS[it.rank % GRADS.length].split(',');
  return (
    <a href={it.url} target="_blank" rel="noopener noreferrer" title={it.summary ?? it.title} className="group w-52 shrink-0 snap-start sm:w-56">
      <div className="relative flex items-end">
      <span className="pointer-events-none absolute -left-1 bottom-6 z-10 select-none font-display text-[8.5rem] font-extrabold leading-none text-bg [-webkit-text-stroke:3px_var(--color-ink)] opacity-90">{it.rank}</span>
      <div className="relative ml-14 aspect-[2/3] w-36 overflow-hidden rounded-lg shadow-xl ring-1 ring-black/10 transition duration-300 group-hover:scale-105 group-hover:ring-coral">
        {it.image ? (
          <img src={it.image} alt={`Pôster de ${it.title}`} loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="flex size-full flex-col justify-between p-3 text-white" style={{ background: `linear-gradient(160deg, ${g[0]}, ${g[1]})` }}>
            {kind === 'tv' ? <Tv className="size-5 opacity-80" /> : <Clapperboard className="size-5 opacity-80" />}
            <p className="font-display text-lg font-extrabold leading-tight drop-shadow">{it.title}</p>
          </div>
        )}
        {it.weeks && it.weeks > 1 ? <span className="absolute right-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">{it.weeks} sem.</span> : null}
        {it.weeks === 1 ? <span className="absolute right-1.5 top-1.5 rounded bg-coral px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">Novo</span> : null}
      </div>
      </div>
      <div className="ml-14 mt-2">
        <p className="line-clamp-1 text-sm font-bold">{it.title}</p>
        {it.subtitle && <p className="line-clamp-1 text-xs text-muted">{it.subtitle}</p>}
      </div>
    </a>
  );
}

function ChartShelf({ chart, title, subtitle, kind }: { chart?: Chart; title: string; subtitle: string; kind: 'tv' | 'film' }) {
  if (!chart) return null;
  if (!chart.ok) return <Unavailable compact title={title} message={chart.message ?? 'Indisponível no momento.'} />;
  return (
    <div>
      <Shelf title={title} subtitle={subtitle} size="lg">
        {chart.items.map((it) => <RankCard key={it.rank} it={it} kind={kind} />)}
      </Shelf>
      <p className="mt-2 text-xs text-muted">
        Fonte: <a className="underline" href={chart.sourceUrl} target="_blank" rel="noopener noreferrer">{chart.source}</a>
        {chart.updated ? ` · semana de ${formatDate(chart.updated)}` : ''}
      </p>
    </div>
  );
}

export function MovieCharts({ data }: { data?: Movies }) {
  if (!data) return null;
  return (
    <div className="space-y-10">
      {data.netflixTV && !data.netflixTV.ok ? (
        <Unavailable compact title="Top 10 da Netflix" message={data.netflixTV.message ?? 'Indisponível no momento.'} />
      ) : (
        <>
          <ChartShelf chart={data.netflixTV} kind="tv" title="Top 10 séries na Netflix Brasil" subtitle="📺 Audiência: as séries mais vistas da semana no Brasil (títulos como a Netflix divulga)" />
          <ChartShelf chart={data.netflixFilms} kind="film" title="Top 10 filmes na Netflix Brasil" subtitle="📺 Audiência: os filmes mais vistos da semana no Brasil" />
        </>
      )}
      <ChartShelf chart={data.appleMovies ? { ...data.appleMovies, updated: undefined } : undefined} kind="film" title="Mais vendidos e alugados no Apple TV" subtitle="💳 Vendas e aluguéis somados (a Apple não publica os dois rankings separados no Brasil)" />
    </div>
  );
}
