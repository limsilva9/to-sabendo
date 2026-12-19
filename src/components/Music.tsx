import type { MusicItem, Trends } from '../shared/types';
import { formatDateTime } from '../lib/format';
import { Shelf } from './Shelf';
import { Unavailable } from './ui';

export function MusicTile({ m }: { m: MusicItem }) {
  return (
    <a href={m.url} target="_blank" rel="noopener noreferrer" className="group w-40 shrink-0 snap-start sm:w-44">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-2 shadow-lg">
        {m.artwork && <img src={m.artwork} alt={`Capa de ${m.name}`} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />}
        <span className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-black/75 font-display text-sm font-extrabold text-white">{m.rank}</span>
      </div>
      <p className="mt-2 line-clamp-1 text-sm font-bold">{m.name}</p>
      <p className="line-clamp-1 text-xs text-muted">{m.artist}</p>
    </a>
  );
}

export function MusicShelf({ trends, limit = 25 }: { trends?: Trends; limit?: number }) {
  if (!trends) return null;
  if (!trends.music.ok) return <Unavailable compact title="Mais tocadas" message={trends.music.message ?? 'Paradas musicais indisponíveis.'} />;
  return (
    <div>
      <Shelf title="Mais tocadas no Brasil" subtitle={`Top músicas do Apple Music${trends.music.updated ? ' · ' + formatDateTime(trends.music.updated) : ''}`}>
        {trends.music.items.slice(0, limit).map((m) => <MusicTile key={m.url} m={m} />)}
      </Shelf>
    </div>
  );
}
