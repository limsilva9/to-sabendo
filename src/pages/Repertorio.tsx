import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { REPERTORIO, type Concept } from '../shared/repertorio';

const TEMAS: { id: Concept['tema'] | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos' }, { id: 'economia', label: 'Economia' }, { id: 'politica', label: 'Política' }, { id: 'mundo', label: 'Mundo' },
  { id: 'tecnologia', label: 'Tecnologia' }, { id: 'ciencia', label: 'Ciência' }, { id: 'cultura', label: 'Cultura' }, { id: 'internet', label: 'Internet' }, { id: 'sociedade', label: 'Sociedade' },
];

function ConceptCard({ c }: { c: Concept }) {
  const [open, setOpen] = useState(false);
  const [ans, setAns] = useState<number>();
  return (
    <article className="rounded-3xl bg-surface p-5 ring-1 ring-line">
      <p className="text-xs font-bold uppercase tracking-wider text-coral">{TEMAS.find((t) => t.id === c.tema)?.label}</p>
      <h3 className="mt-1 font-display text-2xl font-extrabold">{c.termo}</h3>
      <p className="mt-2 text-[15px] leading-relaxed">{c.oQueE}</p>
      {open && (
        <div className="mt-3 space-y-3 text-[15px] leading-relaxed">
          <p><strong>Por que importa:</strong> {c.porQueImporta}</p>
          <p className="rounded-2xl bg-lime/40 p-3 dark:bg-lime/10"><strong>E eu com isso?</strong> {c.eEuComIsso}</p>
          <p className="rounded-2xl bg-lilac/50 p-3 dark:bg-lilac/10"><strong>Pra render assunto:</strong> {c.curiosidade}</p>
          <div className="rounded-2xl border border-line p-3">
            <p className="font-bold">{c.quiz.pergunta}</p>
            <div className="mt-2 grid gap-1.5">
              {c.quiz.opcoes.map((o, k) => (
                <button key={k} onClick={() => ans === undefined && setAns(k)} className={`rounded-xl px-3 py-2 text-left text-sm font-semibold ${ans === undefined ? 'bg-surface-2' : k === c.quiz.resposta ? 'bg-lime text-plum' : k === ans ? 'bg-rose-300 text-plum' : 'bg-surface-2 opacity-60'}`}>{o}</button>
              ))}
            </div>
            {ans !== undefined && <p className="mt-2 text-sm">{c.quiz.explicacao}</p>}
          </div>
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="mt-3 text-sm font-bold text-coral">{open ? 'Mostrar menos' : 'Saber mais + quiz'}</button>
    </article>
  );
}

export default function Repertorio() {
  const [tema, setTema] = useState<(typeof TEMAS)[number]['id']>('todos');
  const day = Math.floor(Date.now() / 86400_000);
  const ofDay = REPERTORIO[day % REPERTORIO.length];
  const list = REPERTORIO.filter((c) => tema === 'todos' || c.tema === tema);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="rounded-[2rem] bg-plum p-6 text-paper sm:p-10">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-lime"><Sparkles className="size-4" /> Pra render assunto</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Repertório pra qualquer conversa</h1>
        <p className="mt-3 max-w-xl text-paper/85">Conceitos de economia, política, ciência, tecnologia e cultura explicados em poucas linhas. Textos revisados previamente, sem IA na hora e sem custo.</p>
        <div className="mt-6 rounded-2xl bg-white/10 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-lilac">Conceito do dia</p>
          <p className="font-display text-2xl font-extrabold">{ofDay.termo}</p>
          <p className="mt-1 text-sm text-paper/85">{ofDay.curiosidade}</p>
        </div>
      </header>
      <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {TEMAS.map((t) => <button key={t.id} onClick={() => setTema(t.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${tema === t.id ? 'bg-ink text-bg' : 'bg-surface-2 text-muted'}`}>{t.label}</button>)}
      </nav>
      <div className="grid gap-4 sm:grid-cols-2">{list.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
      <p className="text-center text-xs text-muted">{REPERTORIO.length} conceitos. A biblioteca fica no código do app (src/shared/repertorio.ts) e pode ser ampliada e revisada a qualquer momento.</p>
    </div>
  );
}
