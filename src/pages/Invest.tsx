import { ArrowDownRight, ArrowUpRight, Info, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useJson } from '../lib/data';
import { formatDate, formatNumber, normalize } from '../lib/format';
import type { Indicator, Market, NewsItem, Quote } from '../shared/types';
import { IndicatorCard } from './Home';
import { NewsTile } from '../components/NewsCard';
import { Shelf } from '../components/Shelf';
import { DataError, SectionHeader, Skeleton, Unavailable } from '../components/ui';

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function compact(n: number) {
  if (n >= 1e9) return `R$ ${formatNumber(n / 1e9, 1)} bi`;
  if (n >= 1e6) return `R$ ${formatNumber(n / 1e6, 1)} mi`;
  if (n >= 1e3) return `R$ ${formatNumber(n / 1e3, 0)} mil`;
  return brl(n);
}

function Change({ v, big }: { v?: number; big?: boolean }) {
  if (v === undefined) return <span className="text-muted">—</span>;
  const up = v > 0, flat = v === 0;
  return (
    <span className={`inline-flex items-center justify-end gap-0.5 font-semibold tabular-nums ${big ? 'text-base' : 'text-sm'} ${flat ? 'text-muted' : up ? 'text-emerald-500' : 'text-rose-500'}`}>
      {!flat && (up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />)}
      {up ? '+' : ''}{formatNumber(v)}%
    </span>
  );
}

function QuoteCard({ q }: { q: Quote }) {
  const up = (q.ch ?? 0) >= 0;
  return (
    <div className="relative w-40 shrink-0 snap-start overflow-hidden rounded-2xl bg-surface p-4">
      <div className={`absolute inset-x-0 top-0 h-1 ${q.ch === undefined ? 'bg-surface-2' : up ? 'bg-emerald-500' : 'bg-rose-500'}`} />
      <p className="font-display text-lg font-extrabold">{q.t}</p>
      <p className="truncate text-xs text-muted">{q.n}</p>
      <p className="mt-3 font-display text-xl font-bold tabular-nums">{brl(q.c)}</p>
      <Change v={q.ch} />
    </div>
  );
}

function QuoteTable({ rows, title, subtitle }: { rows: Quote[]; title: string; subtitle?: string }) {
  if (!rows.length) return null;
  return (
    <section className="rounded-3xl bg-surface p-4 sm:p-5">
      <SectionHeader title={title} subtitle={subtitle} />
      <div className="-mx-1 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-muted">
              <th className="px-1 pb-2 font-semibold">Ativo</th>
              <th className="px-1 pb-2 text-right font-semibold">Fechamento</th>
              <th className="px-1 pb-2 text-right font-semibold">Variação</th>
              <th className="hidden px-1 pb-2 text-right font-semibold sm:table-cell">Mín / Máx</th>
              <th className="px-1 pb-2 text-right font-semibold">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((q) => (
              <tr key={q.t}>
                <td className="px-1 py-2.5">
                  <p className="font-bold">{q.t}</p>
                  <p className="max-w-[9rem] truncate text-xs text-muted">{q.n}</p>
                </td>
                <td className="px-1 py-2.5 text-right font-semibold tabular-nums">{brl(q.c)}</td>
                <td className="px-1 py-2.5 text-right"><Change v={q.ch} /></td>
                <td className="hidden px-1 py-2.5 text-right text-xs text-muted tabular-nums sm:table-cell">{formatNumber(q.l)} / {formatNumber(q.h)}</td>
                <td className="px-1 py-2.5 text-right text-xs text-muted tabular-nums">{compact(q.v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Invest() {
  const { data, error, loading } = useJson<Market>('market.json');
  const ind = useJson<{ items: Indicator[] }>('indicators.json');
  const news = useJson<NewsItem[]>('categories/investimentos.json');
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<'all' | 'acao' | 'fii' | 'etf'>('all');

  const results = useMemo(() => {
    if (!data?.ok || !q.trim()) return [];
    const n = normalize(q);
    return data.all.filter((x) => (kind === 'all' || x.k === kind) && (normalize(x.t).includes(n) || normalize(x.n).includes(n))).slice(0, 30);
  }, [data, q, kind]);

  return (
    <div className="space-y-8">
      <header className="relative -mx-4 -mt-2 overflow-hidden px-4 pb-8 pt-12 md:-mx-8 md:rounded-t-2xl md:px-8" style={{ background: 'linear-gradient(160deg,#16A34A 0%,#0EA5E9 55%, transparent 100%)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Painel de investimentos</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">Cenário da B3</h1>
        <p className="mt-2 text-white/90">Ações, FIIs e ETFs com dados oficiais da bolsa</p>
        {data?.ok && data.refDate && (
          <p className="mt-3 inline-flex rounded-full bg-black/25 px-3 py-1 text-xs font-semibold text-white">Fechamento do pregão de {formatDate(data.refDate)}{data.prevDate ? ` · variação sobre ${formatDate(data.prevDate)}` : ''}</p>
        )}
      </header>

      {error && <DataError error={error} />}
      {loading && !data && <Skeleton className="h-96" />}
      {data && !data.ok && <Unavailable title="Cotações da B3 indisponíveis" message={data.message ?? 'Tente novamente mais tarde.'} />}

      {data?.ok && data.summary && (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl bg-surface p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted">Volume em ações</p><p className="mt-1 font-display text-2xl font-extrabold">{compact(data.summary.stocksVolume)}</p></div>
            <div className="rounded-2xl bg-surface p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted">Volume em FIIs</p><p className="mt-1 font-display text-2xl font-extrabold">{compact(data.summary.fiisVolume)}</p></div>
            <div className="col-span-2 rounded-2xl bg-surface p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Ações que subiram × caíram</p>
              <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-surface-2">
                <div className="bg-emerald-500" style={{ width: `${(data.summary.up / (data.summary.up + data.summary.down + data.summary.unchanged)) * 100}%` }} />
                <div className="bg-muted/40" style={{ width: `${(data.summary.unchanged / (data.summary.up + data.summary.down + data.summary.unchanged)) * 100}%` }} />
                <div className="flex-1 bg-rose-500" />
              </div>
              <p className="mt-2 flex justify-between text-sm font-semibold"><span className="text-emerald-500">{data.summary.up} em alta</span><span className="text-muted">{data.summary.unchanged} estáveis</span><span className="text-rose-500">{data.summary.down} em queda</span></p>
            </div>
          </section>

          <Shelf title="Ações em destaque" subtitle="As mais conhecidas da bolsa">{data.stocks.map((x) => <QuoteCard key={x.t} q={x} />)}</Shelf>
          <Shelf title="FIIs populares" subtitle="Preço da cota no fechamento">{data.fiis.map((x) => <QuoteCard key={x.t} q={x} />)}</Shelf>
          {data.etfs.length > 0 && <Shelf title="ETFs" subtitle="BOVA11 acompanha o Ibovespa; IVVB11, o S&P 500">{data.etfs.map((x) => <QuoteCard key={x.t} q={x} />)}</Shelf>}

          <section className="rounded-3xl bg-surface p-4 sm:p-5">
            <SectionHeader title="Consultar ativo" subtitle={`${data.all.length} ações, FIIs e ETFs negociados no pregão`} />
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: PETR4, MXRF11, Itaú…" aria-label="Buscar ativo" className="w-full rounded-full border border-line bg-bg py-2.5 pl-9 pr-4 outline-none ring-coral/50 focus:ring-2" />
              </div>
              {([['all', 'Todos'], ['acao', 'Ações'], ['fii', 'FIIs'], ['etf', 'ETFs']] as const).map(([v, l]) => (
                <button key={v} onClick={() => setKind(v)} className={`rounded-full px-4 py-2 text-sm font-semibold ${kind === v ? 'bg-ink text-bg' : 'bg-surface-2'}`}>{l}</button>
              ))}
            </div>
            {q && (results.length ? <div className="mt-3"><QuoteTable rows={results} title="" /></div> : <p className="mt-3 text-sm text-muted">Nenhum ativo encontrado com “{q}” neste pregão.</p>)}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <QuoteTable rows={data.gainers} title="Maiores altas" subtitle="Ações com volume acima de R$ 20 mi" />
            <QuoteTable rows={data.losers} title="Maiores baixas" subtitle="Ações com volume acima de R$ 20 mi" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <QuoteTable rows={data.mostTraded} title="Ações mais negociadas" subtitle="Por volume financeiro" />
            <QuoteTable rows={data.fiisMostTraded} title="FIIs mais negociados" subtitle="Por volume financeiro" />
          </div>
        </>
      )}

      {ind.data?.items.length ? <Shelf title="Juros, inflação e câmbio">{ind.data.items.map((i) => <IndicatorCard key={i.id} ind={i} />)}</Shelf> : null}

      {news.data?.length ? <Shelf title="Notícias de investimentos" to="/categoria/investimentos">{news.data.slice(0, 12).map((i) => <NewsTile key={i.id} item={i} />)}</Shelf> : null}

      <aside className="flex gap-3 rounded-2xl border border-line p-4 text-xs text-muted">
        <Info className="size-4 shrink-0" />
        <p>
          Fonte: <a className="underline" href={data?.sourceUrl} target="_blank" rel="noopener noreferrer">{data?.source ?? 'B3'}</a>. Os preços são de <b>fechamento</b> do último pregão, não em tempo real, e são atualizados quando a B3 publica o arquivo do dia, após o encerramento. O Ibovespa e o IFIX não vêm nesse arquivo; o BOVA11 é um ETF que acompanha o Ibovespa, não o índice em si. Conteúdo apenas informativo, <b>não é recomendação de investimento</b>.
        </p>
      </aside>
    </div>
  );
}
