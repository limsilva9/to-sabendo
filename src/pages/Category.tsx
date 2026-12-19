import { Bookmark, BookmarkCheck, ExternalLink, Headphones, LayoutGrid, List, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import { useApp } from '../context/AppContext';
import { useJson } from '../lib/data';
import { dayLabel } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { NewsItem } from '../shared/types';
import { NewsRow, NewsTile, Thumb } from '../components/NewsCard';
import { Shelf } from '../components/Shelf';
import { briefSummary } from '../components/Preview';
import { timeAgo } from '../lib/format';
import { MovieCharts } from '../components/Charts';
import type { Movies } from '../shared/types';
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

/** Destaque gigante no topo, estilo "billboard" de streaming */
function Billboard({ item, color, label }: { item: NewsItem; color: string; label: string }) {
  const player = usePlayer();
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(item.id);
  const brief = briefSummary(item);
  return (
    <section className="relative -mx-4 -mt-2 overflow-hidden md:-mx-8 md:rounded-t-2xl">
      <div className="absolute inset-0">
        <Thumb item={item} className="size-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent" />
      </div>
      <div className="relative flex min-h-[420px] max-w-2xl flex-col justify-end px-4 pb-10 pt-24 text-white md:min-h-[480px] md:px-8">
        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em]">
          <span className="h-4 w-1 rounded-full" style={{ background: color }} />{label} · Destaque
        </p>
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight drop-shadow-lg hover:underline sm:text-5xl">{item.title}</h2>
        </a>
        {brief && <p className="mt-3 line-clamp-3 text-base text-white/85 sm:text-lg">{brief}</p>}
        <p className="mt-2 text-sm text-white/70">{item.source} · {timeAgo(item.publishedAt)}{item.alsoIn?.length ? ` · em ${item.alsoIn.length + 1} veículos` : ''}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 font-bold text-black transition hover:bg-white/85">
            <ExternalLink className="size-5" /> Ler na fonte
          </a>
          {player.supported && (
            <button onClick={() => player.playOne(item)} className="inline-flex items-center gap-2 rounded-lg bg-white/25 px-5 py-2.5 font-bold text-white backdrop-blur transition hover:bg-white/35">
              <Headphones className="size-5" /> Ouvir
            </button>
          )}
          <button onClick={() => toggleFavorite(item)} aria-pressed={fav} aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'} className="grid size-11 place-items-center rounded-full border-2 border-white/60 transition hover:border-white">
            {fav ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
          </button>
        </div>
      </div>
    </section>
  );
}

export default function Category() {
  const { slug = '' } = useParams();
  const c = CATEGORY_BY_SLUG[slug];
  const { prefs, setPrefs } = useApp();
  const player = usePlayer();
  const { data, loading, error } = useJson<NewsItem[]>(c ? `categories/${slug}.json` : null);
  const items = useScoped(data);
  const movies = useJson<Movies>(slug === 'cinema-series' ? 'movies.json' : null);
  const [view, setView] = useState<'shelves' | 'list'>(() => (localStorage.getItem('ts:catView') as 'list') ?? 'shelves');
  const chooseView = (v: 'shelves' | 'list') => { setView(v); localStorage.setItem('ts:catView', v); };

  const rows = useMemo(() => {
    if (!items.length) return null;
    const recent = items.filter((i) => Date.now() - Date.parse(i.publishedAt) < 48 * 3600_000);
    const pool = recent.length ? recent : items;
    const hero = [...pool].sort((a, b) => (Number(!!b.image) - Number(!!a.image)) || ((b.alsoIn?.length ?? 0) - (a.alsoIn?.length ?? 0)))[0];
    const rest = items.filter((i) => i.id !== hero.id);
    const trending = rest.filter((i) => i.alsoIn?.length).sort((a, b) => (b.alsoIn!.length - a.alsoIn!.length)).slice(0, 15);
    const days = groupByDay(rest);
    const bySource = new Map<string, NewsItem[]>();
    for (const i of rest) bySource.set(i.source, [...(bySource.get(i.source) ?? []), i]);
    const topSources = [...bySource.entries()].filter(([, l]) => l.length >= 4).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
    return { hero, trending, days, topSources };
  }, [items]);

  if (!c) return <EmptyState title="Categoria não encontrada"><Link to="/explorar" className="font-semibold text-coral">Ver todas as categorias</Link></EmptyState>;
  const following = prefs.interests.includes(slug);

  const controls = (
    <div className="flex flex-wrap items-center gap-3">
      {player.supported && (
        <button onClick={() => player.playQueue(items.slice(0, 20))} disabled={!items.length} className="grid size-12 place-items-center rounded-full bg-coral text-white shadow-xl shadow-coral/30 transition hover:scale-105 disabled:opacity-40" aria-label={`Ouvir ${c.name}`} title={`Ouvir as 20 mais recentes de ${c.name}`}>
          <Play className="size-5 translate-x-0.5" fill="currentColor" />
        </button>
      )}
      <button onClick={() => setPrefs({ interests: following ? prefs.interests.filter((s) => s !== slug) : [...prefs.interests, slug] })} className="rounded-full border border-ink/30 px-4 py-1.5 text-sm font-bold hover:border-ink">
        {following ? 'Seguindo' : 'Seguir'}
      </button>
      <div className="flex rounded-full bg-surface p-1" role="group" aria-label="Modo de exibição">
        <button onClick={() => chooseView('shelves')} aria-pressed={view === 'shelves'} title="Carrosséis" className={`grid size-8 place-items-center rounded-full ${view === 'shelves' ? 'bg-ink text-bg' : 'text-muted'}`}><LayoutGrid className="size-4" /></button>
        <button onClick={() => chooseView('list')} aria-pressed={view === 'list'} title="Lista" className={`grid size-8 place-items-center rounded-full ${view === 'list' ? 'bg-ink text-bg' : 'text-muted'}`}><List className="size-4" /></button>
      </div>
      <div className="ml-auto"><ScopeTabs /></div>
    </div>
  );

  return (
    <div>
      {rows && view === 'shelves' ? (
        <Billboard item={rows.hero} color={c.color} label={c.name} />
      ) : (
        <header className="-mx-4 -mt-2 mb-2 px-4 pb-6 pt-10 md:-mx-8 md:rounded-t-2xl md:px-8" style={{ background: `linear-gradient(180deg, ${c.color}cc 0%, ${c.color}33 70%, transparent 100%)` }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink/70">Categoria</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{c.name}</h1>
        </header>
      )}
      <div className="mb-6 mt-4 space-y-3">
        {rows && view === 'shelves' && <h1 className="font-display text-2xl font-extrabold tracking-tight">{c.name} <span className="text-base font-semibold text-muted">· {data?.length ?? 0} notícias em 7 dias</span></h1>}
        {controls}
        <UpdatedAt />
      </div>
      {error && <DataError error={error} />}
      {loading && !data && <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>}
      {data && !items.length && (
        <EmptyState
          title="Nada por aqui (ainda)"
          message={`Nenhuma notícia de "${c.name}" ${prefs.scope !== 'all' ? 'com esse filtro ' : ''}foi encontrada nas fontes monitoradas nos últimos 7 dias. Não inventamos conteúdo: assim que uma fonte publicar, aparece aqui.`}
        />
      )}
      {view === 'list' && <ChronoList items={items} />}
      {view === 'shelves' && rows && (
        <div className="space-y-10">
          {slug === 'cinema-series' && <MovieCharts data={movies.data} />}
          {rows.trending.length > 0 && (
            <Shelf title="🔥 Mais repercutidas" subtitle="Notícias que vários veículos estão dando" size="lg">
              {rows.trending.map((i) => <NewsTile key={i.id} item={i} size="lg" />)}
            </Shelf>
          )}
          {rows.days.map((g) => (
            <Shelf key={g.label} title={g.label} subtitle={`${g.items.length} notícia${g.items.length > 1 ? 's' : ''}`}>
              {g.items.map((i) => <NewsTile key={i.id} item={i} />)}
            </Shelf>
          ))}
          {rows.topSources.map(([src, list]) => (
            <Shelf key={src} title={`Por ${src}`}>
              {list.slice(0, 20).map((i) => <NewsTile key={i.id} item={i} />)}
            </Shelf>
          ))}
        </div>
      )}
    </div>
  );
}
