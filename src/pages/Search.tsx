import { Search as SearchIcon, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { loadJson } from '../lib/data';
import { normalize } from '../lib/format';
import { CATEGORIES } from '../shared/categories';
import type { NewsItem } from '../shared/types';
import { NewsRow } from '../components/NewsCard';
import { DataError, EmptyState, ScopeTabs, Skeleton, useScoped } from '../components/ui';

/** Carrega o arquivo dos últimos 7 dias (uma vez por sessão) e pesquisa no próprio aparelho. */
let corpusPromise: Promise<{ item: NewsItem; text: string }[]> | null = null;
function loadCorpus() {
  if (!corpusPromise) {
    corpusPromise = loadJson<{ days: string[] }>('archive/index.json')
      .then((idx) => Promise.all(idx.days.map((d) => loadJson<NewsItem[]>(`archive/${d}.json`).catch(() => []))))
      .then((days) => days.flat().map((item) => ({ item, text: normalize(`${item.title} ${item.summary} ${item.source} ${(item.entities ?? []).map((e) => e.label).join(' ')} ${item.categories.map((c) => CATEGORIES.find((x) => x.slug === c)?.name ?? '').join(' ')}`) })));
    corpusPromise.catch(() => { corpusPromise = null; });
  }
  return corpusPromise;
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  const [cat, setCat] = useState('');
  const [corpus, setCorpus] = useState<{ item: NewsItem; text: string }[]>();
  const [error, setError] = useState<string>();

  useEffect(() => { setInput(q); }, [q]);
  useEffect(() => { loadCorpus().then(setCorpus).catch((e: Error) => setError(e.message)); }, []);
  useEffect(() => {
    const t = setTimeout(() => setParams(input ? { q: input } : {}, { replace: true }), 250);
    return () => clearTimeout(t);
  }, [input, setParams]);

  const results = useMemo(() => {
    if (!corpus || !q.trim()) return [];
    const terms = normalize(q).split(' ').filter(Boolean);
    return corpus
      .filter(({ item, text }) => terms.every((t) => text.includes(t)) && (!cat || item.categories.includes(cat)))
      .map(({ item }) => item)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, 150);
  }, [corpus, q, cat]);
  const scoped = useScoped(results);
  // pessoas, empresas, países e instituições mais citados (nos resultados ou no acervo inteiro)
  const entities = useMemo(() => {
    const src = (q ? results : corpus?.map((c) => c.item)) ?? [];
    const m = new Map<string, { label: string; type: string; n: number }>();
    for (const i of src) for (const e of i.entities ?? []) {
      if (e.type === 'nome') continue;
      const k = e.label.toLowerCase();
      const cur = m.get(k) ?? { label: e.label, type: e.type, n: 0 };
      cur.n++; m.set(k, cur);
    }
    return [...m.values()].filter((e) => normalize(e.label) !== normalize(q)).sort((a, b) => b.n - a.n).slice(0, 14);
  }, [corpus, results, q]);
  const ICON: Record<string, string> = { pessoa: '👤', empresa: '🏢', pais: '🌎', instituicao: '🏛️' };

  return (
    <div className="space-y-5">
      <h1 className="pt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Buscar</h1>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Assuntos, pessoas, empresas, países…"
          aria-label="Pesquisar notícias"
          className="w-full rounded-full border border-line bg-surface py-3.5 pl-12 pr-12 text-base outline-none ring-coral/50 focus:ring-2"
          type="search"
          enterKeyHint="search"
        />
        {input && <button onClick={() => setInput('')} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-surface-2" aria-label="Limpar"><X className="size-4" /></button>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ScopeTabs />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold" aria-label="Filtrar por categoria">
          <option value="">Todas as categorias</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      {entities.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{q ? 'Relacionados' : 'Mais citados nos últimos 7 dias'}</p>
          <div className="flex flex-wrap gap-2">
            {entities.map((e) => <button key={e.label} onClick={() => setInput(e.label)} className="rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold hover:bg-lilac hover:text-plum">{ICON[e.type]} {e.label} <span className="text-muted">{e.n}</span></button>)}
          </div>
        </div>
      )}
      {error && <DataError error={error} />}
      {!corpus && !error && q && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>}
      {corpus && !q && <p className="text-sm text-muted">Pesquise entre {corpus.length.toLocaleString('pt-BR')} notícias dos últimos 7 dias.</p>}
      {corpus && q && (
        <>
          <p className="text-sm text-muted">{scoped.length} resultado{scoped.length === 1 ? '' : 's'} para “{q}”</p>
          {scoped.length === 0 ? <EmptyState title="Nada encontrado" message="Tente outras palavras ou remova os filtros." /> : (
            <div className="space-y-1">{scoped.map((i) => <NewsRow key={i.id} item={i} />)}</div>
          )}
        </>
      )}
    </div>
  );
}
