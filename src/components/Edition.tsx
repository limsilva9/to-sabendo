import { Bookmark, BookmarkCheck, Check, ChevronDown, ExternalLink, Headphones, Info, Share2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { usePlayer } from '../context/PlayerContext';
import { markRead } from '../lib/habits';
import { shareCard } from '../lib/share';
import { formatDateTime } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { Edition, EditionItem, EditionQuiz, NewsItem } from '../shared/types';
import { saveQuiz } from '../lib/habits';

const KIND_LABEL: Record<string, string> = { opiniao: 'Opinião', analise: 'Análise', rumor: 'Rumor · não confirmado', educativo: 'Explicativo', servico: 'Serviço' };

export function audioFor(x: EditionItem): string {
  const parts = [x.sectionTitle + '.', x.title + '.', x.fofoca?.qual ?? x.oQueAconteceu ?? ''];
  if (x.porQueImporta) parts.push('Por que isso importa? ' + x.porQueImporta);
  if (x.fofoca?.confirmado) parts.push(x.fofoca.confirmado);
  parts.push(`Fonte: ${x.source}.`);
  return parts.join(' ').replace(/…/g, '.');
}

export function toNews(x: EditionItem): NewsItem {
  return {
    id: x.id, title: x.title, summary: x.oQueAconteceu ?? '', url: x.url, image: x.image, source: x.source, sourceId: 'edicao',
    publishedAt: x.publishedAt, categories: [x.category], scope: x.category === 'mundo' ? 'mundo' : 'br', lang: 'pt', via: x.via, kind: x.kind,
    audioScript: audioFor(x),
  };
}

function Block({ q, children, tone = 'plain' }: { q: string; children: React.ReactNode; tone?: 'plain' | 'lime' | 'lilac' }) {
  const bg = tone === 'lime' ? 'bg-lime/40 dark:bg-lime/10' : tone === 'lilac' ? 'bg-lilac/50 dark:bg-lilac/10' : 'bg-surface-2/70';
  return (
    <div className={`rounded-2xl p-4 ${bg}`}>
      <p className="mb-1 font-display text-sm font-extrabold uppercase tracking-wide">{q}</p>
      <div className="text-[15px] leading-relaxed text-ink/90">{children}</div>
    </div>
  );
}

export function EditionCard({ x, editionId, size, read }: { x: EditionItem; editionId: string; size: number; read: boolean }) {
  const [open, setOpen] = useState(false);
  const { isFavorite, toggleFavorite } = useApp();
  const player = usePlayer();
  const news = toNews(x);
  const fav = isFavorite(x.id);
  const cat = CATEGORY_BY_SLUG[x.category];
  const mark = () => markRead({ id: x.id, title: x.title, url: x.url, source: x.source, category: x.category }, editionId, size);
  const g = x.fofoca;
  const hasMore = !!(x.contexto || g || x.related.length);
  return (
    <article className={`overflow-hidden rounded-3xl bg-surface ring-1 ring-line transition ${read ? 'opacity-80' : ''}`}>
      {x.image && (
        <div className="relative aspect-[16/8] overflow-hidden bg-surface-2">
          <img src={x.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" onError={(e) => (e.currentTarget.parentElement!.style.display = 'none')} />
        </div>
      )}
      <div className="space-y-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          {cat && <span className="rounded-full px-2.5 py-1 text-white" style={{ background: cat.color }}>{cat.name}</span>}
          {KIND_LABEL[x.kind] && <span className={`rounded-full px-2.5 py-1 ${x.kind === 'rumor' ? 'bg-amber-400/25 text-amber-700 dark:text-amber-300' : 'bg-lilac/60 text-plum dark:bg-lilac/15 dark:text-lilac'}`}>{KIND_LABEL[x.kind]}</span>}
          <span className="text-muted">{x.readMinutes < 1 ? '< 1 min' : `${Math.round(x.readMinutes)} min`}</span>
          {read && <span className="flex items-center gap-1 text-emerald-600 dark:text-lime"><Check className="size-3.5" /> lida</span>}
        </div>
        <h3 className="font-display text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">{x.title}</h3>
        <p className="text-xs text-muted">
          {x.source}{x.via ? ` · via ${x.via}` : ''} · {formatDateTime(x.publishedAt)}
          {x.outlets > 1 && <> · <strong className="text-ink">{x.outlets} veículos</strong> noticiaram</>}
        </p>

        {g ? (
          <Block q="Qual é a fofoca?" tone="lilac">{g.qual ?? <span className="text-muted">A fonte não publicou uma descrição.</span>}{x.partial && <em className="block text-xs text-muted">Resumo parcial publicado pela fonte.</em>}</Block>
        ) : (
          <Block q="O que aconteceu?">{x.oQueAconteceu ?? <span className="text-muted">A fonte não publicou uma descrição.</span>}{x.partial && <em className="block text-xs text-muted">Resumo parcial publicado pela fonte.</em>}</Block>
        )}

        {open && (
          <div className="space-y-3">
            {g && <>
              {g.comoComecou && <Block q="Como começou?">{g.comoComecou}</Block>}
              {g.quem && <Block q="Quem está envolvido?">{g.quem.join(', ')}</Block>}
              {g.porQueViralizou && <Block q="Por que viralizou?">{g.porQueViralizou}</Block>}
              {g.confirmado && <Block q="O que foi confirmado?" tone={x.kind === 'rumor' ? 'plain' : 'lime'}>{g.confirmado}</Block>}
            </>}
            {x.contexto && <Block q="Entenda o contexto">{x.contexto}</Block>}
            {x.porQueImporta && <Block q="Por que isso importa?">{x.porQueImporta}</Block>}
            {x.eEuComIsso && <Block q="E eu com isso?" tone="lime">{x.eEuComIsso}</Block>}
            {x.praRenderAssunto && <Block q="Pra render assunto" tone="lilac">{x.praRenderAssunto}</Block>}
            {x.related.length > 0 && (
              <div className="rounded-2xl border border-line p-4">
                <p className="mb-2 font-display text-sm font-extrabold uppercase tracking-wide">Também nesta história</p>
                <ul className="space-y-1.5 text-sm">
                  {x.related.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{r.title}</a> <span className="text-muted">· {r.source}</span></li>)}
                </ul>
              </div>
            )}
            {(x.contexto || g) && <p className="text-xs text-muted">{g ? 'Montado com dados públicos: horário das matérias, quantos veículos noticiaram e buscas em alta. Não inventamos detalhes.' : 'Contexto, importância e curiosidade vêm da biblioteca de repertório do tô sabendo, revisada previamente. Os fatos do dia estão na fonte.'}</p>}
          </div>
        )}
        {x.limitation && <p className="flex gap-2 text-xs text-muted"><Info className="mt-0.5 size-3.5 shrink-0" />{x.limitation}</p>}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {hasMore && (
            <button onClick={() => { setOpen(!open); if (!open) mark(); }} className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-bold text-bg">
              {open ? 'Mostrar menos' : g ? 'Ver a fofoca completa' : 'Entender melhor'} <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
          <a href={x.url} target="_blank" rel="noopener noreferrer" onClick={mark} className="flex items-center gap-1.5 rounded-full bg-surface-2 px-4 py-2 text-sm font-bold">Ler na fonte <ExternalLink className="size-3.5" /></a>
          {!read && <button onClick={mark} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-muted hover:text-ink"><Check className="size-4" /> Já li</button>}
          <span className="flex-1" />
          <button onClick={() => player.playOne(news)} className="grid size-9 place-items-center rounded-full hover:bg-surface-2" aria-label="Ouvir"><Headphones className="size-5" /></button>
          <button onClick={() => toggleFavorite(news)} className="grid size-9 place-items-center rounded-full hover:bg-surface-2" aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'}>{fav ? <BookmarkCheck className="size-5 text-coral" /> : <Bookmark className="size-5" />}</button>
          <button onClick={() => shareCard({ kicker: x.sectionTitle, title: x.title, footer: `Fonte: ${x.source}`, url: x.url })} className="grid size-9 place-items-center rounded-full hover:bg-surface-2" aria-label="Compartilhar card"><Share2 className="size-5" /></button>
        </div>
      </div>
    </article>
  );
}

export function RenderBlock({ ed }: { ed: Edition }) {
  const r = ed.render;
  return (
    <section className="rounded-3xl bg-plum p-6 text-paper sm:p-8">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-lime"><Sparkles className="size-4" /> Pra render assunto</p>
      <h3 className="mt-2 font-display text-3xl font-extrabold">{r.termo}</h3>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-paper/90">{r.oQueE}</p>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-paper/80"><strong className="text-lilac">Por que importa:</strong> {r.porQueImporta}</p>
      <p className="mt-4 rounded-2xl bg-white/10 p-4 text-[15px]"><strong className="text-lime">Curiosidade:</strong> {r.curiosidade}</p>
    </section>
  );
}

export function Quiz({ ed }: { ed: Edition }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  if (!ed.quiz.length) return null;
  const done = answers.filter((a) => a !== undefined).length;
  const score = ed.quiz.reduce((s, q, i) => s + (answers[i] === q.resposta ? 1 : 0), 0);
  const answer = (i: number, k: number) => {
    if (answers[i] !== undefined) return;
    const n = [...answers]; n[i] = k; setAnswers(n);
    if (n.filter((a) => a !== undefined).length === ed.quiz.length) saveQuiz(ed.id, ed.quiz.reduce((s, q, j) => s + (n[j] === q.resposta ? 1 : 0), 0), ed.quiz.length);
  };
  return (
    <section className="rounded-3xl bg-lilac p-6 text-plum sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em]">Quiz do dia</p>
      <h3 className="font-display text-3xl font-extrabold">Tá sabendo mesmo?</h3>
      <div className="mt-5 space-y-5">
        {ed.quiz.map((q: EditionQuiz, i) => (
          <div key={i}>
            <p className="font-bold">{i + 1}. {q.pergunta}</p>
            <div className="mt-2 grid gap-2">
              {q.opcoes.map((o, k) => {
                const a = answers[i];
                const state = a === undefined ? 'bg-white/70 hover:bg-white' : k === q.resposta ? 'bg-lime ring-2 ring-plum' : k === a ? 'bg-rose-300' : 'bg-white/40 opacity-70';
                return <button key={k} onClick={() => answer(i, k)} className={`rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition ${state}`}>{o}</button>;
              })}
            </div>
            {answers[i] !== undefined && <p className="mt-2 text-sm">{answers[i] === q.resposta ? '✅ Acertou! ' : '❌ Quase. '}{q.explicacao} <span className="opacity-70">· {q.fonte}</span></p>}
          </div>
        ))}
      </div>
      {done === ed.quiz.length && <p className="mt-6 font-display text-2xl font-extrabold">Você acertou {score} de {ed.quiz.length}!</p>}
    </section>
  );
}
