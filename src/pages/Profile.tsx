import { Bell, Bookmark, Flame, History, Settings, Trash2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { clearHistory, streak, useHabits } from '../lib/habits';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import { timeAgo } from '../lib/format';

function Calendar({ days }: { days: string[] }) {
  const set = new Set(days);
  const cells: { d: string; on: boolean; label: string }[] = [];
  const now = new Date();
  for (let i = 34; i >= 0; i--) {
    const x = new Date(now); x.setDate(now.getDate() - i);
    const d = x.toLocaleDateString('en-CA');
    cells.push({ d, on: set.has(d), label: x.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }) });
  }
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((w, i) => <span key={i} className="text-center text-[10px] font-bold text-muted">{w}</span>)}
      {Array.from({ length: new Date(cells[0].d + 'T12:00').getDay() }).map((_, i) => <span key={`p${i}`} />)}
      {cells.map((c) => <span key={c.d} title={`${c.label}${c.on ? ' · leu' : ''}`} className={`aspect-square rounded-md ${c.on ? 'bg-lime ring-1 ring-plum/20' : 'bg-surface-2'}`} />)}
    </div>
  );
}

/** Notificações: sem servidor de push (custaria infraestrutura), oferecemos só lembretes locais enquanto o app está aberto. */
function NotifyCard() {
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
  if (perm === 'unsupported') return <p className="text-sm text-muted">Este navegador não suporta notificações.</p>;
  return (
    <div className="space-y-2 text-sm">
      <p className="text-muted">Notificações automáticas de edição nova exigem um servidor de push, que não existe no plano gratuito. Por isso, o tô sabendo só avisa quando o app está aberto ou instalado e em uso.</p>
      {perm !== 'granted'
        ? <button onClick={async () => setPerm(await Notification.requestPermission())} className="rounded-full bg-ink px-4 py-2 font-bold text-bg">Permitir avisos</button>
        : <p className="font-semibold text-emerald-600 dark:text-lime">Avisos permitidos neste aparelho.</p>}
    </div>
  );
}

export default function Profile() {
  const h = useHabits();
  const { favorites } = useApp();
  const s = streak(h.days);
  const weekAgo = Date.now() - 7 * 86400_000;
  const week = h.history.filter((x) => x.at > weekAgo);
  const byCat = new Map<string, number>();
  week.forEach((x) => x.category && byCat.set(x.category, (byCat.get(x.category) ?? 0) + 1));
  const topCats = [...byCat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const weekEditions = h.done.filter((id) => Date.parse(id.slice(0, 10)) > weekAgo - 86400_000).length;
  const quizzes = Object.entries(h.quiz).filter(([id]) => Date.parse(id.slice(0, 10)) > weekAgo - 86400_000);
  const qScore = quizzes.reduce((a, [, q]) => a + q.score, 0);
  const qTotal = quizzes.reduce((a, [, q]) => a + q.total, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="pt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Perfil</h1>

      <section className="rounded-[2rem] bg-plum p-6 text-paper sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Retrospectiva da semana</p>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/10 p-4"><Flame className="mx-auto size-6 text-lime" /><p className="font-display text-3xl font-extrabold">{s}</p><p className="text-xs opacity-80">dias seguidos</p></div>
          <div className="rounded-2xl bg-white/10 p-4"><Trophy className="mx-auto size-6 text-lime" /><p className="font-display text-3xl font-extrabold">{weekEditions}</p><p className="text-xs opacity-80">edições concluídas</p></div>
          <div className="rounded-2xl bg-white/10 p-4"><History className="mx-auto size-6 text-lime" /><p className="font-display text-3xl font-extrabold">{week.length}</p><p className="text-xs opacity-80">notícias lidas</p></div>
        </div>
        {topCats.length > 0 && <p className="mt-4 text-sm">Seus assuntos da semana: {topCats.map(([c, n]) => `${CATEGORY_BY_SLUG[c]?.name ?? c} (${n})`).join(', ')}.</p>}
        {qTotal > 0 && <p className="mt-1 text-sm">Quiz: {qScore} acertos em {qTotal} perguntas.</p>}
        {!week.length && <p className="mt-4 text-sm opacity-80">Comece pela Dose Diária: sua retrospectiva aparece aqui.</p>}
      </section>

      <section className="rounded-3xl bg-surface p-5 ring-1 ring-line">
        <h2 className="mb-3 font-display text-xl font-bold">Frequência</h2>
        <Calendar days={h.days} />
        <p className="mt-2 text-xs text-muted">Cada quadrado verde é um dia em que você leu ou ouviu algo. Os dados ficam só neste aparelho.</p>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link to="/favoritos" className="flex items-center gap-3 rounded-3xl bg-lilac p-5 font-bold text-plum"><Bookmark className="size-6" /> Favoritos <span className="ml-auto">{favorites.length}</span></Link>
        <Link to="/ajustes" className="flex items-center gap-3 rounded-3xl bg-surface-2 p-5 font-bold"><Settings className="size-6" /> Ajustes, interesses e voz</Link>
      </div>

      <section className="rounded-3xl bg-surface p-5 ring-1 ring-line">
        <h2 className="mb-2 flex items-center gap-2 font-display text-xl font-bold"><Bell className="size-5" /> Notificações</h2>
        <NotifyCard />
      </section>

      <section className="rounded-3xl bg-surface p-5 ring-1 ring-line">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Histórico de leitura</h2>
          {h.history.length > 0 && <button onClick={clearHistory} className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"><Trash2 className="size-3.5" /> Limpar</button>}
        </div>
        {h.history.length ? (
          <ul className="divide-y divide-line">
            {h.history.slice(0, 40).map((x) => (
              <li key={x.id + x.at} className="py-2.5"><a href={x.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 font-semibold hover:underline">{x.title}</a><p className="text-xs text-muted">{x.source} · lido {timeAgo(new Date(x.at).toISOString())}</p></li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">Nada por aqui ainda.</p>}
      </section>
    </div>
  );
}
