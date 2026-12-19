import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatDateTime, timeAgo } from '../lib/format';
import { useJson } from '../lib/data';
import type { Meta, NewsItem } from '../shared/types';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-display font-extrabold tracking-tight ${className}`} aria-label="Tô sabendo — início">
      <span className="brand-gradient grid size-8 place-items-center rounded-xl text-white shadow-lg shadow-coral/20">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 12.5l4 4 8-9" /></svg>
      </span>
      <span className="text-xl">tô sabendo<span className="text-coral">.</span></span>
    </Link>
  );
}

export function SectionHeader({ title, subtitle, to, action }: { title: string; subtitle?: string; to?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
      {to && <Link to={to} className="shrink-0 text-sm font-semibold text-muted hover:text-ink">Ver tudo</Link>}
    </div>
  );
}

/** Aviso honesto quando uma integração não está disponível. */
export function Unavailable({ title, message, compact }: { title?: string; message: string; compact?: boolean }) {
  return (
    <div role="status" className={`flex gap-3 rounded-2xl border border-dashed border-line bg-surface/60 ${compact ? 'p-3 text-sm' : 'p-4'}`}>
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <p className="text-sm text-muted">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title, message, children }: { title: string; message?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-surface px-6 py-12 text-center">
      <Inbox className="mb-3 size-10 text-muted" aria-hidden />
      <p className="font-display text-lg font-bold">{title}</p>
      {message && <p className="mt-1 max-w-md text-sm text-muted">{message}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function DataError({ error }: { error: string }) {
  return (
    <Unavailable
      title="Não foi possível carregar as notícias"
      message={
        error.includes('não gerados') || error.includes('404')
          ? 'Os dados ainda não foram coletados. Rode "npm run collect" (local) ou aguarde a próxima atualização automática.'
          : `Sem conexão com o servidor de dados (${error}). Se você já abriu o app antes, a última versão salva será usada quando disponível.`
      }
    />
  );
}

export function useMeta() {
  return useJson<Meta>('meta.json');
}

export function UpdatedAt() {
  const { data } = useMeta();
  if (!data) return null;
  return (
    <Link to="/fontes" className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs text-muted hover:text-ink" title="Ver status das fontes">
      <RefreshCw className="size-3" aria-hidden />
      Atualizado {timeAgo(data.generatedAt)} · {formatDateTime(data.generatedAt)}
      {(() => { const bad = data.sources.filter((s) => !s.ok).length; return bad ? <span className="font-semibold text-rose-500">· {bad} fonte(s) com falha</span> : null; })()}
    </Link>
  );
}

export function ScopeTabs() {
  const { prefs, setPrefs } = useApp();
  const opts = [
    { v: 'all', l: 'Todos' },
    { v: 'br', l: 'Brasil' },
    { v: 'mundo', l: 'Mundo' },
  ] as const;
  return (
    <div role="tablist" aria-label="Abrangência" className="inline-flex gap-1.5">
      {opts.map((o) => (
        <button
          key={o.v}
          role="tab"
          aria-selected={prefs.scope === o.v}
          onClick={() => setPrefs({ scope: o.v })}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${prefs.scope === o.v ? 'bg-ink text-bg' : 'bg-surface-2 text-ink hover:bg-surface'}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function useScoped(items: NewsItem[] | undefined): NewsItem[] {
  const { prefs } = useApp();
  if (!items) return [];
  return prefs.scope === 'all' ? items : items.filter((i) => i.scope === prefs.scope);
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-surface-2 ${className}`} />;
}

export function ShelfSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-64 w-56 shrink-0" />)}
    </div>
  );
}
