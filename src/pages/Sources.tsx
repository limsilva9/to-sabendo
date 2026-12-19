import { CheckCircle2, XCircle } from 'lucide-react';
import { formatDateTime, timeAgo } from '../lib/format';
import { DataError, SectionHeader, Skeleton, useMeta } from '../components/ui';

const LABELS: Record<string, string> = {
  cambio: 'Câmbio e bitcoin',
  bcb: 'Indicadores do Banco Central',
  ibovespa: 'Ibovespa',
  b3: 'Cotações B3 (ações, FIIs, ETFs)',
  googleTrends: 'Google Trends',
  wikipedia: 'Wikipédia (mais lidos)',
  music: 'Paradas musicais (Apple Music)',
  tmdb: 'TMDB (filmes e séries)',
};

export default function Sources() {
  const { data, error, loading } = useMeta();
  return (
    <div className="space-y-6">
      <header className="pt-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Fontes e status</h1>
        {data && <p className="mt-1 text-sm text-muted">Última atualização: {formatDateTime(data.generatedAt)} ({timeAgo(data.generatedAt)}) · {data.totalItems} notícias nos últimos 7 dias</p>}
      </header>
      {error && <DataError error={error} />}
      {loading && !data && <Skeleton className="h-96" />}
      {data && (
        <>
          <section className="rounded-3xl bg-surface p-5">
            <SectionHeader title="Integrações" />
            <ul className="divide-y divide-line">
              {Object.entries(data.integrations).map(([k, v]) => (
                <li key={k} className="flex gap-3 py-3">
                  {v.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" /> : <XCircle className="mt-0.5 size-5 shrink-0 text-rose-500" />}
                  <div>
                    <p className="font-semibold">{LABELS[k] ?? k}</p>
                    <p className="text-sm text-muted">{v.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl bg-surface p-5">
            <SectionHeader title="Feeds de notícias" subtitle={`${data.sources.filter((s) => s.ok).length} de ${data.sources.length} respondendo`} />
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {data.sources.map((s) => (
                <li key={s.id} className="flex items-center gap-3 border-b border-line py-2.5">
                  {s.ok ? <CheckCircle2 className="size-4 shrink-0 text-emerald-500" /> : <XCircle className="size-4 shrink-0 text-rose-500" />}
                  <a href={s.homepage} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-semibold hover:underline">{s.name}</a>
                  <span className="shrink-0 text-xs text-muted">{s.ok ? `${s.items} itens` : s.error}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
