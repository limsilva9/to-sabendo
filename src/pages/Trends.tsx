import { Flame } from 'lucide-react';
import { useState } from 'react';
import { useJson } from '../lib/data';
import { formatDate, formatDateTime } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { NewsItem, Trends as TrendsData } from '../shared/types';
import { HotTile, NewsTile } from '../components/NewsCard';
import { MusicShelf } from '../components/Music';
import { Shelf } from '../components/Shelf';
import { DataError, SectionHeader, ShelfSkeleton, Skeleton, Unavailable, UpdatedAt } from '../components/ui';

const TABS = [
  { id: 'tt', label: 'Trending Topics' },
  { id: 'trends', label: 'Trends do momento', slug: 'trends' },
  { id: 'memes', label: 'Memes', slug: 'memes' },
  { id: 'polemicas', label: 'Polêmicas', slug: 'polemicas' },
  { id: 'produtos', label: 'Produtos virais', slug: 'produtos-virais' },
  { id: 'girias', label: 'Gírias e expressões', slug: 'girias' },
  { id: 'realities', label: 'Realities', slug: 'reality-shows' },
  { id: 'influ', label: 'Influenciadores', slug: 'influenciadores' },
] as const;

export function Measured({ real }: { real: boolean }) {
  return real
    ? <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-plum">📊 Medido por dados reais</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-lilac px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-plum">📰 Estimado pela cobertura da imprensa</span>;
}

function InternetShelf({ slug }: { slug: string }) {
  const c = CATEGORY_BY_SLUG[slug];
  const { data, loading } = useJson<NewsItem[]>(`categories/${slug}.json`);
  if (loading && !data) return <ShelfSkeleton />;
  return (
    <div>
      {data && data.length > 0 ? (
        <Shelf title={c.name} to={`/categoria/${slug}`} subtitle="Matérias de veículos reais sobre o tema. A popularidade é estimada pelo número de veículos que noticiaram." action={<Measured real={false} />}>
          {data.slice(0, 12).map((i) => <NewsTile key={i.id} item={i} />)}
        </Shelf>
      ) : (
        <>
          <SectionHeader title={c.name} />
          <Unavailable compact message={`Nenhuma notícia sobre "${c.name}" nas fontes monitoradas nos últimos 7 dias. Não há API gratuita e autorizada específica para esse tema, então só mostramos o que veículos reais publicaram.`} />
        </>
      )}
    </div>
  );
}

export default function Trends() {
  const { data, error, loading } = useJson<TrendsData>('trends.json');
  const hot = useJson<NewsItem[]>('hot.json');
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('tt');
  const current = TABS.find((x) => x.id === tab)!;
  return (
    <div className="space-y-10">
      <header className="pt-2">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-xs font-bold uppercase tracking-wider text-plum"><Flame className="size-3.5" /> Viralizou</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">O que a internet<br className="sm:hidden" /> está falando</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">Separamos o que é <strong>medido</strong> (buscas no Google, páginas mais lidas da Wikipédia, paradas de música) do que é <strong>estimado</strong> pelo número de veículos que noticiaram. Trending Topics do X não entram: a API é paga.</p>
        <div className="mt-3"><UpdatedAt /></div>
      </header>
      {error && <DataError error={error} />}
      {loading && !data && <Skeleton className="h-80" />}

      <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" aria-label="Seções do Viralizou">
        {TABS.map((x) => <button key={x.id} onClick={() => setTab(x.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${tab === x.id ? 'bg-ink text-bg' : 'bg-surface-2 text-muted hover:text-ink'}`}>{x.label}</button>)}
      </nav>

      {'slug' in current && <InternetShelf key={current.slug} slug={current.slug} />}

      {tab === 'tt' && hot.data && hot.data.length > 0 && (
        <Shelf title="🔥 Bombando agora" subtitle="Ranking por número de veículos falando do assunto, buscas em alta e recência" action={<Measured real={false} />}>
          {hot.data.slice(0, 20).map((i, k) => <HotTile key={i.id} item={i} rank={k + 1} />)}
        </Shelf>
      )}

      {tab === 'tt' && <MusicShelf trends={data} />}

      {tab === 'tt' && data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-surface p-5">
            <SectionHeader title="Buscas em alta" subtitle="Google Trends · Brasil" action={<Measured real />} />
            <p className="-mt-1 mb-2 text-xs text-muted">Abaixo de cada termo, as matérias que o Google associa a ele explicam a origem do assunto.</p>
            {data.googleTrends.ok ? (
              <ol className="divide-y divide-line">
                {data.googleTrends.items.slice(0, 12).map((t, k) => (
                  <li key={t.title} className="py-3">
                    <div className="flex items-baseline gap-3">
                      <span className="w-6 font-display text-lg font-extrabold text-muted tabular-nums">{k + 1}</span>
                      <span className="flex-1 font-display text-lg font-bold capitalize">{t.title}</span>
                      {t.traffic && <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted">{t.traffic}</span>}
                    </div>
                    {t.related?.length ? (
                      <ul className="ml-9 mt-1 space-y-0.5">
                        {t.related.slice(0, 2).map((r) => (
                          <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="line-clamp-1 text-sm text-muted hover:text-ink hover:underline">{r.title} <span className="font-semibold">· {r.source}</span></a></li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : <Unavailable compact message={data.googleTrends.message ?? 'Google Trends indisponível.'} />}
            <p className="mt-3 text-xs text-muted">Fonte: <a className="underline" href="https://trends.google.com/trending?geo=BR" target="_blank" rel="noopener noreferrer">Google Trends</a> · {formatDateTime(data.generatedAt)}</p>
          </section>

          <section className="rounded-3xl bg-surface p-5">
            <SectionHeader title="Mais lidos da Wikipédia" subtitle={data.wikipedia.date ? `Em português, dia ${formatDate(data.wikipedia.date)}` : 'Em português'} action={<Measured real />} />
            {data.wikipedia.ok ? (
              <ol className="divide-y divide-line">
                {data.wikipedia.items.slice(0, 12).map((w, k) => (
                  <li key={w.url}>
                    <a href={w.url} target="_blank" rel="noopener noreferrer" className="flex items-baseline gap-3 py-3 hover:underline">
                      <span className="w-6 font-display text-lg font-extrabold text-muted tabular-nums">{k + 1}</span>
                      <span className="flex-1 font-semibold">{w.title}</span>
                      <span className="shrink-0 text-xs text-muted tabular-nums">{w.views.toLocaleString('pt-BR')} views</span>
                    </a>
                  </li>
                ))}
              </ol>
            ) : <Unavailable compact message={data.wikipedia.message ?? 'Wikipedia indisponível.'} />}
            <p className="mt-3 text-xs text-muted">Fonte: Wikimedia Pageviews API</p>
          </section>
        </div>
      )}


    </div>
  );
}
