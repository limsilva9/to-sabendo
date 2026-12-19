import { ArrowUpRight, Headphones, TrendingDown, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { usePlayer } from '../context/PlayerContext';
import { useJson } from '../lib/data';
import { formatDate, formatDateTime, formatNumber, greeting, timeAgo } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { Indicator, NewsItem, Trends } from '../shared/types';
import { HotTile, NewsRow, NewsTile } from '../components/NewsCard';
import { MusicShelf } from '../components/Music';
import { Shelf } from '../components/Shelf';
import { StoryDeck, type Slide } from '../components/StoryDeck';
import { DataError, ScopeTabs, SectionHeader, ShelfSkeleton, Skeleton, Unavailable, UpdatedAt, useMeta, useScoped } from '../components/ui';

export function IndicatorCard({ ind }: { ind: Indicator }) {
  const money = ind.unit === 'R$';
  const up = (ind.change ?? 0) >= 0;
  return (
    <a href={ind.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex w-44 shrink-0 snap-start flex-col rounded-2xl bg-surface p-4 transition hover:bg-surface-2">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{ind.label}</p>
      <p className="mt-2 font-display text-2xl font-extrabold tabular-nums tracking-tight">
        {money ? `R$ ${formatNumber(ind.value, ind.value > 1000 ? 0 : 2)}` : `${formatNumber(ind.value)}${ind.unit.startsWith('%') ? '%' : ''}`}
      </p>
      {ind.unit.includes('a.a.') && <p className="text-xs text-muted">ao ano</p>}
      {ind.change !== undefined && (
        <p className={`mt-1 inline-flex items-center gap-1 text-sm font-semibold ${up ? 'text-emerald-500' : 'text-rose-500'}`}>
          {up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
          {up ? '+' : ''}{formatNumber(ind.change)}%
        </p>
      )}
      <p className="mt-auto pt-3 text-[11px] leading-tight text-muted">
        {ind.source} · {ind.refDate.length === 10 ? formatDate(ind.refDate) : formatDateTime(ind.refDate)}
      </p>
    </a>
  );
}

function CategoryShelf({ slug }: { slug: string }) {
  const c = CATEGORY_BY_SLUG[slug];
  const { data, loading } = useJson<NewsItem[]>(`categories/${slug}.json`);
  const items = useScoped(data).slice(0, 12);
  if (!c) return null;
  if (loading && !data) return <div><Skeleton className="mb-3 h-7 w-48" /><ShelfSkeleton /></div>;
  if (!items.length) return null;
  return (
    <Shelf title={c.name} to={`/categoria/${slug}`}>
      {items.map((i) => <NewsTile key={i.id} item={i} />)}
    </Shelf>
  );
}

function useSlides(latest: NewsItem[], indicators: Indicator[] | undefined, trends: Trends | undefined, interests: string[], totalSources: number): Slide[] {
  const slides: Slide[] = [];
  const now = new Date();
  slides.push({
    id: 'cover',
    color: '#FF5A36',
    kicker: now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }),
    content: (
      <div>
        <h2 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">O que está<br />rolando agora.</h2>
        <p className="mt-4 max-w-md text-white/85">
          Manchetes de {totalSources} fontes, do Brasil ao que bomba na internet. Passe os cards para o resumo rápido ou role para ver tudo.
        </p>
      </div>
    ),
    footer: <span>Notícias reais, coletadas automaticamente de fontes públicas · sem IA</span>,
  });
  if (indicators?.length) {
    const pick = indicators.filter((i) => ['dolar', 'euro', 'bitcoin', 'selic', 'ipca12m', 'cdi'].includes(i.id));
    slides.push({
      id: 'market',
      color: '#16A34A',
      kicker: 'Mercado em números',
      content: (
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          {pick.map((i) => (
            <div key={i.id}>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{i.label}</p>
              <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                {i.unit === 'R$' ? `R$ ${formatNumber(i.value, i.value > 1000 ? 0 : 2)}` : `${formatNumber(i.value)}%`}
              </p>
              {i.change !== undefined && <p className="text-xs text-white/80">{i.change >= 0 ? '▲' : '▼'} {formatNumber(Math.abs(i.change))}% no dia</p>}
            </div>
          ))}
        </div>
      ),
      footer: <span>Fontes: AwesomeAPI (câmbio e bitcoin) e Banco Central do Brasil (Selic, CDI, IPCA)</span>,
    });
  }
  const used = new Set<string>();
  for (const slug of interests.slice(0, 5)) {
    const c = CATEGORY_BY_SLUG[slug];
    const top = latest.find((i) => i.categories.includes(slug) && !used.has(i.id));
    if (!c || !top) continue;
    used.add(top.id);
    slides.push({
      id: `cat-${slug}`,
      color: c.color,
      kicker: c.name,
      content: (
        <a href={top.url} target="_blank" rel="noopener noreferrer" className="group block">
          <h3 className="line-clamp-4 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">{top.title}</h3>
          {top.summary && <p className="mt-3 line-clamp-2 max-w-2xl text-white/85">{top.summary}</p>}
          <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition group-hover:scale-105">Ler na fonte <ArrowUpRight className="size-4" /></span>
        </a>
      ),
      footer: <span>{top.source} · {timeAgo(top.publishedAt)}</span>,
    });
  }
  if (trends?.googleTrends.ok) {
    slides.push({
      id: 'trends',
      color: '#7C5CFF',
      kicker: 'Mais buscados no Brasil agora',
      content: (
        <ol className="space-y-2">
          {trends.googleTrends.items.slice(0, 5).map((t, k) => (
            <li key={t.title} className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-white/40 tabular-nums">{k + 1}</span>
              <span className="font-display text-xl font-bold capitalize sm:text-2xl">{t.title}</span>
              {t.traffic && <span className="text-xs text-white/70">{t.traffic} buscas</span>}
            </li>
          ))}
        </ol>
      ),
      footer: <span>Fonte: Google Trends (buscas em alta, Brasil) · {formatDateTime(trends.generatedAt)}</span>,
    });
  }
  return slides;
}

export default function Home() {
  const { prefs } = useApp();
  const player = usePlayer();
  const latest = useJson<NewsItem[]>('latest.json');
  const hot = useJson<NewsItem[]>('hot.json');
  const hotScoped = useScoped(hot.data);
  const ind = useJson<{ items: Indicator[] }>('indicators.json');
  const trends = useJson<Trends>('trends.json');
  const meta = useMeta();
  const scoped = useScoped(latest.data);
  const slides = useSlides(hotScoped.length ? [...hotScoped, ...scoped] : scoped, ind.data?.items, trends.data, prefs.interests, meta.data?.sources.filter((s) => s.ok).length ?? 0);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-2">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{greeting()}!</h1>
          <div className="mt-2"><UpdatedAt /></div>
        </div>
        <ScopeTabs />
      </header>

      {latest.error && <DataError error={latest.error} />}

      {latest.loading && !latest.data ? <Skeleton className="h-[320px]" /> : slides.length > 0 && <StoryDeck slides={slides} />}

      {hotScoped.length > 0 && (
        <Shelf title="🔥 Bombando agora" subtitle="O que mais está sendo noticiado e comentado nas últimas horas" to="/tendencias">
          {hotScoped.slice(0, 15).map((i, k) => <HotTile key={i.id} item={i} rank={k + 1} />)}
        </Shelf>
      )}

      <MusicShelf trends={trends.data} limit={15} />

      {ind.data?.items.length ? (
        <Shelf title="Mercado agora" subtitle="Cotações e indicadores oficiais" to="/investimentos">
          {ind.data.items.map((i) => <IndicatorCard key={i.id} ind={i} />)}
        </Shelf>
      ) : ind.error ? <Unavailable compact message="Indicadores de mercado indisponíveis nesta atualização." /> : null}

      {trends.data?.googleTrends.ok && (
        <section>
          <SectionHeader title="Em alta agora" subtitle="O que o Brasil está buscando" to="/tendencias" />
          <div className="flex flex-wrap gap-2">
            {trends.data.googleTrends.items.slice(0, 12).map((t) => (
              <Link key={t.title} to={`/buscar?q=${encodeURIComponent(t.title)}`} className="rounded-full bg-surface px-4 py-2 text-sm font-semibold capitalize transition hover:bg-surface-2">
                <span className="text-coral">#</span> {t.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {prefs.interests.map((slug) => <CategoryShelf key={slug} slug={slug} />)}

      <section>
        <SectionHeader
          title="Últimas notícias"
          subtitle="Ordem cronológica, todas as categorias"
          action={player.supported && scoped.length > 0 ? (
            <button onClick={() => player.playQueue(scoped.slice(0, 15))} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-bg">
              <Headphones className="size-4" /> Ouvir as 15 últimas
            </button>
          ) : undefined}
        />
        <div className="space-y-1">
          {scoped.slice(0, 40).map((i) => <NewsRow key={i.id} item={i} />)}
        </div>
      </section>
    </div>
  );
}
