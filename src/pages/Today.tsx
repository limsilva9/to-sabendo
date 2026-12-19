import { Flame, Headphones, Moon, PartyPopper, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EditionCard, Quiz, RenderBlock, toNews } from '../components/Edition';
import { Skeleton, Unavailable, UpdatedAt } from '../components/ui';
import { usePlayer } from '../context/PlayerContext';
import { useJson } from '../lib/data';
import { markRead, streak, useHabits } from '../lib/habits';
import type { Edition, EditionIndex } from '../shared/types';

const longDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

export default function Today() {
  const idx = useJson<EditionIndex>('edicoes/index.json');
  const [chosen, setChosen] = useState<string>();
  const id = chosen ?? idx.data?.editions[0]?.id;
  const ed = useJson<Edition>(id ? `edicoes/${id}.json` : null);
  const habits = useHabits();
  const player = usePlayer();
  const e = ed.data;
  const read = new Set(id ? habits.editions[id] ?? [] : []);
  const progress = e ? Math.round((e.items.filter((x) => read.has(x.id)).length / Math.max(1, e.items.length)) * 100) : 0;
  const finished = !!e && progress === 100;
  const s = streak(habits.days);

  // ouvindo a edição: cada notícia tocada conta como lida
  useEffect(() => {
    const cur = player.current;
    if (!e || !cur || !player.playing) return;
    const x = e.items.find((i) => i.id === cur.id);
    if (x && !read.has(x.id)) markRead({ id: x.id, title: x.title, url: x.url, source: x.source, category: x.category }, e.id, e.items.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.current?.id, player.playing]);

  const sections = useMemo(() => {
    const m = new Map<string, Edition['items']>();
    e?.items.forEach((x) => m.set(x.sectionTitle, [...(m.get(x.sectionTitle) ?? []), x]));
    return [...m.entries()];
  }, [e]);

  if (idx.error) return <Unavailable title="A edição ainda não foi gerada" message="A Dose Diária é montada automaticamente às 6h (manhã) e às 19h (noite), horário de Brasília. Enquanto isso, veja o feed completo em Explorar." />;
  if (!e) return <div className="space-y-4"><Skeleton className="h-48" /><Skeleton className="h-96" /></div>;
  const isNight = e.kind === 'noite';

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className={`relative overflow-hidden rounded-[2rem] p-6 sm:p-10 ${isNight ? 'bg-plum text-paper' : 'bg-lilac text-plum'}`}>
        <div className={`absolute -right-16 -top-16 size-56 rounded-full ${isNight ? 'bg-lilac/20' : 'bg-lime'}`} aria-hidden />
        <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]">
          {isNight ? <Moon className="size-4" /> : <Sun className="size-4" />} {longDate(e.date)}
        </p>
        <h1 className="relative mt-2 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">{e.title}</h1>
        <p className="relative mt-3 max-w-md text-[15px] font-medium opacity-90">
          {e.items.length} acontecimentos em ~{Math.round(e.totalMinutes)} min. Da economia à fofoca, da IA aos memes do momento.
        </p>
        <div className="relative mt-6 flex flex-wrap items-center gap-3">
          <button onClick={() => player.playQueue(e.items.map(toNews))} className={`flex items-center gap-2 rounded-full px-5 py-3 font-bold ${isNight ? 'bg-lime text-plum' : 'bg-plum text-paper'}`}>
            <Headphones className="size-5" /> Ouvir a edição
          </button>
          {s > 0 && <span className="flex items-center gap-1.5 rounded-full bg-white/30 px-4 py-2 text-sm font-bold"><Flame className="size-4" /> {s} {s === 1 ? 'dia' : 'dias'} seguidos</span>}
        </div>
        <div className="relative mt-6">
          <div className="flex justify-between text-xs font-bold"><span>Seu progresso</span><span>{progress}%</span></div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/10"><div className={`h-full rounded-full transition-all ${isNight ? 'bg-lime' : 'bg-plum'}`} style={{ width: `${progress}%` }} /></div>
        </div>
      </header>

      {idx.data && idx.data.editions.length > 1 && (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {idx.data.editions.slice(0, 14).map((x) => (
            <button key={x.id} onClick={() => setChosen(x.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${x.id === id ? 'bg-ink text-bg' : 'bg-surface-2 text-muted'}`}>
              {x.kind === 'manha' ? '☀️' : '🌙'} {new Date(`${x.date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} {habits.done.includes(x.id) ? '✓' : ''}
            </button>
          ))}
        </div>
      )}
      {e.note && <Unavailable compact message={e.note} />}

      {sections.map(([title, items]) => (
        <section key={title} className="space-y-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight">{title}</h2>
          {items.map((x) => <EditionCard key={x.id} x={x} editionId={e.id} size={e.items.length} read={read.has(x.id)} />)}
        </section>
      ))}

      <RenderBlock ed={e} />
      <Quiz ed={e} key={e.id} />

      {finished ? (
        <section className="rounded-[2rem] bg-lime p-8 text-center text-plum">
          <PartyPopper className="mx-auto size-10" />
          <p className="mt-2 font-display text-4xl font-extrabold">Agora você tá sabendo!</p>
          <p className="mt-2 font-medium">Edição concluída{s > 1 ? `: são ${s} dias seguidos` : ''}. Volte {isNight ? 'amanhã às 6h' : 'às 19h para o giro da noite'}.</p>
          <Link to="/perfil" className="mt-4 inline-block rounded-full bg-plum px-5 py-2.5 font-bold text-paper">Ver minha semana</Link>
        </section>
      ) : (
        <p className="text-center text-sm text-muted">Leia ou ouça todos os acontecimentos para concluir a edição.</p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted"><span>Edição montada em {new Date(e.generatedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}, sem IA, a partir das fontes indicadas.</span><UpdatedAt /></div>
    </div>
  );
}
