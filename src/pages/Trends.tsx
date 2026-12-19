import { ArrowUpRight, Flame, MessageSquare } from 'lucide-react';
import { useJson } from '../lib/data';
import { formatDate, formatDateTime } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { NewsItem, Trends as TrendsData } from '../shared/types';
import { NewsTile } from '../components/NewsCard';
import { Shelf } from '../components/Shelf';
import { DataError, SectionHeader, ShelfSkeleton, Skeleton, Unavailable, UpdatedAt } from '../components/ui';

const INTERNET = ['trends', 'memes', 'polemicas', 'produtos-virais', 'girias', 'influenciadores'];

function InternetShelf({ slug }: { slug: string }) {
  const c = CATEGORY_BY_SLUG[slug];
  const { data, loading } = useJson<NewsItem[]>(`categories/${slug}.json`);
  if (loading && !data) return <ShelfSkeleton />;
  return (
    <div>
      {data && data.length > 0 ? (
        <Shelf title={c.name} to={`/categoria/${slug}`} subtitle="Notícias das fontes monitoradas que citam o tema">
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
  return (
    <div className="space-y-10">
      <header className="pt-2">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-coral/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-coral"><Flame className="size-3.5" /> Tendências e memes</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">O que a internet<br className="sm:hidden" /> está falando</h1>
        <div className="mt-3"><UpdatedAt /></div>
      </header>
      {error && <DataError error={error} />}
      {loading && !data && <Skeleton className="h-80" />}

      {data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-surface p-5">
            <SectionHeader title="Trending Topics" subtitle="Buscas em alta no Brasil · Google Trends" />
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
            <SectionHeader title="Mais lidos da Wikipédia" subtitle={data.wikipedia.date ? `Em português, dia ${formatDate(data.wikipedia.date)}` : 'Em português'} />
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

      {INTERNET.map((s) => <InternetShelf key={s} slug={s} />)}

      {data && (
        <section className="rounded-3xl bg-surface p-5">
          <SectionHeader title="Em alta na tecnologia" subtitle="Hacker News (em inglês)" />
          {data.hackerNews.ok ? (
            <ul className="grid gap-2 sm:grid-cols-2">
              {data.hackerNews.items.slice(0, 10).map((h) => (
                <li key={h.hnUrl} className="rounded-2xl bg-surface-2 p-3">
                  <a href={h.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 font-semibold hover:underline">{h.title} <ArrowUpRight className="inline size-3.5" /></a>
                  <a href={h.hnUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-muted hover:text-ink">{h.score} pontos · <MessageSquare className="size-3" /> {h.comments}</a>
                </li>
              ))}
            </ul>
          ) : <Unavailable compact message={data.hackerNews.message ?? 'Hacker News indisponível.'} />}
        </section>
      )}
    </div>
  );
}
