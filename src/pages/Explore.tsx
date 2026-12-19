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
      <h1 className="pt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Explorar</h1>
      <div className="grid gap-3 sm:grid-cols-2">
      <Link to="/investimentos" className="relative block overflow-hidden rounded-3xl p-6 text-white" style={{ background: 'linear-gradient(135deg,#16A34A,#0EA5E9)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Painel</p>
        <p className="font-display text-3xl font-extrabold">Investimentos B3</p>
        <p className="text-white/85">Ações, FIIs, ETFs, maiores altas e baixas</p>
      </Link>
      <Link to="/cinema" className="brand-gradient relative block overflow-hidden rounded-3xl p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Especial</p>
        <p className="font-display text-3xl font-extrabold">Cinema e Séries</p>
        <p className="text-white/85">Estreias, lançamentos e as notícias do streaming</p>
      </Link>
      </div>
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2 className="mb-3 font-display text-xl font-bold">{g.title}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {CATEGORIES.filter((c) => c.group === g.id).map((c) => (
              <Link
                key={c.slug}
                to={c.slug === 'trending-topics' ? '/tendencias' : `/categoria/${c.slug}`}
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
