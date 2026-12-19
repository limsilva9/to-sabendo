import { Play } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import { useJson } from '../lib/data';
import { dayLabel } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { NewsItem } from '../shared/types';
import { NewsRow } from '../components/NewsCard';
import { DataError, EmptyState, ScopeTabs, Skeleton, UpdatedAt, useScoped } from '../components/ui';

export function groupByDay(items: NewsItem[]) {
  const groups: { label: string; items: NewsItem[] }[] = [];
  for (const i of items) {
    const label = dayLabel(i.publishedAt);
    const g = groups.at(-1);
    if (g?.label === label) g.items.push(i);
    else groups.push({ label, items: [i] });
  }
  return groups;
}

export function ChronoList({ items }: { items: NewsItem[] }) {
  return (
    <div className="space-y-6">
      {groupByDay(items).map((g) => (
        <section key={g.label}>
          <h2 className="sticky top-14 z-10 -mx-2 mb-1 bg-bg/90 px-2 py-2 text-sm font-bold uppercase tracking-wider text-muted backdrop-blur md:top-0">{g.label}</h2>
          <div className="space-y-1">{g.items.map((i) => <NewsRow key={i.id} item={i} showCategory={false} />)}</div>
        </section>
      ))}
    </div>
  );
}

export default function Category() {
  const { slug = '' } = useParams();
  const c = CATEGORY_BY_SLUG[slug];
  const { prefs, setPrefs } = useApp();
  const player = usePlayer();
  const { data, loading, error } = useJson<NewsItem[]>(c ? `categories/${slug}.json` : null);
  const items = useScoped(data);
  if (!c) return <EmptyState title="Categoria não encontrada"><Link to="/explorar" className="font-semibold text-coral">Ver todas as categorias</Link></EmptyState>;
  const following = prefs.interests.includes(slug);

  return (
    <div>
      <header className="-mx-4 -mt-2 mb-6 px-4 pb-6 pt-10 md:-mx-8 md:rounded-t-2xl md:px-8" style={{ background: `linear-gradient(180deg, ${c.color}cc 0%, ${c.color}33 70%, transparent 100%)` }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink/70">Categoria</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{c.name}</h1>
        <p className="mt-2 text-sm text-ink/70">{data ? `${data.length} notícias nos últimos 7 dias` : '…'}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {player.supported && (
            <button onClick={() => player.playQueue(items.slice(0, 20))} disabled={!items.length} className="grid size-14 place-items-center rounded-full bg-coral text-white shadow-xl shadow-coral/30 transition hover:scale-105 disabled:opacity-40" aria-label={`Ouvir ${c.name}`}>
              <Play className="size-6 translate-x-0.5" fill="currentColor" />
            </button>
          )}
          <button onClick={() => setPrefs({ interests: following ? prefs.interests.filter((s) => s !== slug) : [...prefs.interests, slug] })} className="rounded-full border border-ink/30 px-4 py-1.5 text-sm font-bold hover:border-ink">
            {following ? 'Seguindo' : 'Seguir'}
          </button>
          <div className="ml-auto"><ScopeTabs /></div>
        </div>
      </header>
      <div className="mb-4"><UpdatedAt /></div>
      {error && <DataError error={error} />}
      {loading && !data && <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>}
      {data && !items.length && (
        <EmptyState
          title="Nada por aqui (ainda)"
          message={`Nenhuma notícia de "${c.name}" ${prefs.scope !== 'all' ? 'com esse filtro ' : ''}foi encontrada nas fontes monitoradas nos últimos 7 dias. Não inventamos conteúdo: assim que uma fonte publicar, aparece aqui.`}
        />
      )}
      <ChronoList items={items} />
    </div>
  );
}
