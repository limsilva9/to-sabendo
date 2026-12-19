import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../shared/categories';
import { useMeta } from '../components/ui';

const GROUPS = [
  { id: 'info', title: 'Informação' },
  { id: 'cultura', title: 'Cultura e entretenimento' },
  { id: 'internet', title: 'Internet' },
] as const;

export default function Explore() {
  const { data } = useMeta();
  return (
    <div className="space-y-8">
      <h1 className="pt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Explorar</h1>
      <Link to="/buscar" className="flex items-center gap-3 rounded-full bg-surface-2 px-5 py-3.5 text-muted"><Search className="size-5" /> Buscar assuntos, pessoas, empresas, países…</Link>
      <Link to="/cinema" className="relative block overflow-hidden rounded-[2rem] bg-plum p-7 text-paper sm:p-10">
        <span className="absolute -right-10 -top-10 size-48 rounded-full bg-lime/90" aria-hidden />
        <span className="absolute -bottom-16 right-24 size-40 rounded-full bg-lilac/40" aria-hidden />
        <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-lime">Em destaque</p>
        <p className="relative font-display text-4xl font-extrabold sm:text-6xl">Cinema e Séries</p>
        <p className="relative mt-1 max-w-md text-paper/85">Estreias da semana, o que está bombando por plataforma, premiações, onde assistir e a sua lista.</p>
      </Link>
      <div className="grid gap-3 sm:grid-cols-3">
      <Link to="/agora" className="relative block overflow-hidden rounded-3xl bg-lilac p-6 text-plum">
        <p className="text-xs font-bold uppercase tracking-[0.2em]">Ao vivo</p>
        <p className="font-display text-2xl font-extrabold leading-tight lg:text-3xl">Tudo agora</p>
        <p className="opacity-80">O feed completo, atualizado de hora em hora</p>
      </Link>
      <Link to="/repertorio" className="relative block overflow-hidden rounded-3xl bg-lime p-6 text-plum">
        <p className="text-xs font-bold uppercase tracking-[0.2em]">Repertório</p>
        <p className="font-display text-2xl font-extrabold leading-tight lg:text-3xl">Pra render assunto</p>
        <p className="opacity-80">Conceitos e curiosidades em poucas linhas</p>
      </Link>
      <Link to="/investimentos" className="relative block overflow-hidden rounded-3xl p-6 text-white" style={{ background: 'linear-gradient(135deg,#16A34A,#0EA5E9)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Painel</p>
        <p className="font-display text-2xl font-extrabold leading-tight lg:text-3xl">Investimentos B3</p>
        <p className="text-white/85">Ações, FIIs, ETFs, maiores altas e baixas</p>
      </Link>
      </div>
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2 className="mb-3 font-display text-xl font-bold">{g.title}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {CATEGORIES.filter((c) => c.group === g.id).map((c) => (
              <Link
                key={c.slug}
                to={c.slug === 'trending-topics' ? '/viralizou' : `/categoria/${c.slug}`}
                className="relative h-28 overflow-hidden rounded-2xl p-4 text-white transition hover:scale-[1.02] sm:h-32"
                style={{ background: `linear-gradient(135deg, ${c.color} 0%, ${c.color}bb 55%, #1b1730 140%)` }}
              >
                <span className="relative z-10 font-display text-lg font-extrabold leading-tight drop-shadow">{c.name}</span>
                {data && c.slug !== 'trending-topics' && <span className="absolute bottom-3 left-4 text-xs font-semibold text-white/80">{data.categories[c.slug] ?? 0} notícias</span>}
                <span className="absolute -bottom-5 -right-5 size-20 rotate-12 rounded-2xl bg-white/20" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
