import { Bookmark, CandlestickChart, Clapperboard, Compass, Flame, Gauge, Headphones, Home, Moon, Newspaper, Pause, Play, Search, Settings, SkipBack, SkipForward, Sparkles, Sun, UserRound, X } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { usePlayer } from '../context/PlayerContext';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import { Logo } from './ui';
import { Thumb } from './NewsCard';
import { Onboarding } from './Onboarding';

const NAV = [
  { to: '/', label: 'Hoje', icon: Home },
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/viralizou', label: 'Viralizou', icon: Flame },
  { to: '/ouvir', label: 'Ouvir', icon: Headphones },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
  { to: '/cinema', label: 'Cinema e Séries', icon: Clapperboard, desktopOnly: true },
  { to: '/agora', label: 'Tudo agora', icon: Newspaper, desktopOnly: true },
  { to: '/repertorio', label: 'Pra render assunto', icon: Sparkles, desktopOnly: true },
  { to: '/investimentos', label: 'Investimentos B3', icon: CandlestickChart, desktopOnly: true },
  { to: '/buscar', label: 'Buscar', icon: Search, desktopOnly: true },
];

function ThemeButton() {
  const { isDark, setPrefs } = useApp();
  return (
    <button onClick={() => setPrefs({ theme: isDark ? 'light' : 'dark' })} className="grid size-10 place-items-center rounded-full hover:bg-surface-2" aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}>
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

function Sidebar() {
  const { prefs } = useApp();
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition ${isActive ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'}`;
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-2 p-2 md:flex">
      <div className="rounded-2xl bg-surface p-4">
        <Logo />
        <nav className="mt-5 flex flex-col gap-0.5" aria-label="Principal">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={link}>
              <n.icon className="size-5" aria-hidden /> {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-surface p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-bold text-muted">Sua biblioteca</p>
        </div>
        <NavLink to="/favoritos" className={link}><Bookmark className="size-5" /> Favoritos</NavLink>
        <p className="mb-1 mt-4 px-3 text-xs font-bold uppercase tracking-wider text-muted">Seus interesses</p>
        <div className="no-scrollbar -mx-1 flex-1 overflow-y-auto px-1">
          {prefs.interests.map((slug) => {
            const c = CATEGORY_BY_SLUG[slug];
            if (!c) return null;
            return (
              <NavLink key={slug} to={`/categoria/${slug}`} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-surface-2 font-semibold' : 'text-muted hover:text-ink'}`}>
                <span className="size-6 shrink-0 rounded-md" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}66)` }} />
                <span className="truncate">{c.name}</span>
              </NavLink>
            );
          })}
        </div>
        <NavLink to="/ajustes" className={link}><Settings className="size-5" /> Ajustes</NavLink>
      </div>
    </aside>
  );
}

function MobileTopBar() {
  return (
    <header className="pt-safe sticky top-0 z-30 flex items-center justify-between bg-bg/85 px-4 py-2 backdrop-blur-xl md:hidden">
      <Logo />
      <div className="flex items-center">
        <NavLink to="/buscar" className="grid size-10 place-items-center rounded-full hover:bg-surface-2" aria-label="Buscar"><Search className="size-5" /></NavLink>
        <ThemeButton />
        <NavLink to="/ajustes" className="grid size-10 place-items-center rounded-full hover:bg-surface-2" aria-label="Ajustes"><Settings className="size-5" /></NavLink>
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav aria-label="Navegação" className="pb-safe border-t border-line bg-bg/90 backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5">
        {NAV.filter((n) => !n.desktopOnly).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-ink' : 'text-muted'}`}>
            <n.icon className="size-6" aria-hidden />
            {n.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

const RATES = [0.8, 1, 1.25, 1.5, 2];
function PlayerBar() {
  const p = usePlayer();
  const { prefs, setPrefs } = useApp();
  if (!p.current) return null;
  const c = p.current;
  return (
    <div className="px-2 pb-2 md:px-2">
      <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-2 pr-3 shadow-2xl ring-1 ring-line">
        <Thumb item={c} className="size-12 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <a href={c.url} target="_blank" rel="noopener noreferrer" className="line-clamp-1 text-sm font-bold hover:underline">{c.title}</a>
          <p className="flex items-center gap-2 text-xs text-muted">
            {p.playing && (
              <span className="flex h-3 items-end gap-0.5" aria-hidden>
                {[0, 0.2, 0.4].map((d) => <span key={d} className="eq-bar w-0.5 rounded bg-coral" style={{ height: '100%', animationDelay: `${d}s` }} />)}
              </span>
            )}
            {p.error ? <span className="line-clamp-2 text-rose-500" role="alert">{p.error}</span> : <span className="truncate">{c.source} · {p.index + 1} de {p.queue.length}</span>}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={p.prev} disabled={p.index === 0} className="hidden size-9 place-items-center rounded-full hover:bg-surface disabled:opacity-30 sm:grid" aria-label="Anterior"><SkipBack className="size-5" /></button>
          <button onClick={p.toggle} className="grid size-10 place-items-center rounded-full bg-ink text-bg transition hover:scale-105" aria-label={p.playing ? 'Pausar' : 'Ouvir'}>
            {p.playing ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5 translate-x-px" fill="currentColor" />}
          </button>
          <button onClick={() => setPrefs({ rate: RATES[(RATES.indexOf(prefs.rate) + 1) % RATES.length] ?? 1 })} className="flex h-9 items-center gap-1 rounded-full px-2 text-xs font-extrabold tabular-nums hover:bg-surface" aria-label="Velocidade da voz" title="Velocidade (vale a partir da próxima frase)"><Gauge className="size-4" />{String(prefs.rate).replace('.', ',')}x</button>
          <button onClick={p.next} disabled={p.index >= p.queue.length - 1} className="grid size-9 place-items-center rounded-full hover:bg-surface disabled:opacity-30" aria-label="Próxima"><SkipForward className="size-5" /></button>
          <button onClick={p.stop} className="hidden size-9 place-items-center rounded-full text-muted hover:bg-surface sm:grid" aria-label="Fechar player" title="Parar"><X className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  const { prefs } = useApp();
  useEffect(() => { document.getElementById('main')?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 }); }, [pathname]);
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col md:p-2 md:pl-0">
        <MobileTopBar />
        <main id="main" className="min-w-0 flex-1 md:rounded-2xl md:bg-gradient-to-b md:from-surface md:to-bg md:to-[420px]">
          <div className="hidden justify-end gap-1 px-8 pt-4 md:flex"><ThemeButton /></div>
          <div className="mx-auto w-full max-w-6xl px-4 pb-40 pt-2 md:px-8 md:pb-32">
            <Outlet />
          </div>
        </main>
        <div className="fixed inset-x-0 bottom-0 z-40 md:left-64">
          <PlayerBar />
          <BottomNav />
        </div>
      </div>
      {!prefs.onboarded && <Onboarding />}
    </div>
  );
}
