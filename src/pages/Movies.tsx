import { Bookmark, BookmarkCheck, CalendarDays, Clock, ExternalLink, Play, Star, Tv, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useJson } from '../lib/data';
import { toggleWatch, useHabits, type WatchEntry } from '../lib/habits';
import type { CalendarEntry, Guide, GuideTitle, Movies as MoviesData, NewsItem } from '../shared/types';
import { NewsTile } from '../components/NewsCard';
import { Shelf } from '../components/Shelf';
import { MovieCharts } from '../components/Charts';
import { SectionHeader, ShelfSkeleton, Unavailable, UpdatedAt } from '../components/ui';

const SECTIONS = [
  { id: 'estreias', label: 'Estreias da semana' },
  { id: 'bombando', label: 'O que está bombando' },
  { id: 'noticias', label: 'Notícias e bastidores' },
  { id: 'premiacoes', label: 'Premiações' },
  { id: 'hoje', label: 'O que assistir hoje' },
  { id: 'proximos', label: 'Próximos lançamentos' },
  { id: 'onde', label: 'Onde assistir' },
  { id: 'lista', label: 'Minha lista' },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];

const AWARDS = /\b(oscar|globo de ouro|emmy|bafta|cannes|veneza|berlim|sundance|sag awards|critics choice|grammy|premia\w*|indicad\w*|indica[çc][õo]es|vencedor\w*|ganhador\w*|estatueta)\b/i;
const MOODS: Record<string, { label: string; genres: string[] }> = {
  rir: { label: '😂 Quero rir', genres: ['Comédia', 'Família', 'Infantil', 'Animação'] },
  tensao: { label: '😱 Quero tensão', genres: ['Suspense', 'Terror', 'Crime', 'Mistério', 'Thriller'] },
  chorar: { label: '🥹 Quero me emocionar', genres: ['Drama', 'Romance'] },
  aventura: { label: '🚀 Quero aventura', genres: ['Ação', 'Aventura', 'Ação e aventura', 'Ficção científica', 'Fantasia'] },
  aprender: { label: '🧠 Quero aprender', genres: ['Documentário', 'História', 'Natureza'] },
};
const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
const todayStr = () => new Date().toLocaleDateString('en-CA');

function Trailer({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  return (
    <div role="dialog" aria-label={`Trailer de ${title}`} className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-4" onClick={onClose}>
      <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between text-white"><p className="font-bold">{title} · trailer oficial (Apple TV)</p><button onClick={onClose} aria-label="Fechar" className="grid size-9 place-items-center rounded-full bg-white/10"><X className="size-5" /></button></div>
        <video src={src} controls autoPlay playsInline className="aspect-video w-full rounded-2xl bg-black" />
      </div>
    </div>
  );
}

function WatchButton({ t }: { t: { key: string; title: string; poster?: string; type: 'filme' | 'serie'; tvmazeId?: number; platform?: string } }) {
  const h = useHabits();
  const saved = h.watchlist.some((w) => w.key === t.key);
  return (
    <button onClick={() => toggleWatch(t)} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${saved ? 'bg-lime text-plum' : 'bg-surface-2'}`}>
      {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />} {saved ? 'Na minha lista' : 'Salvar'}
    </button>
  );
}

function TitleCard({ t, onTrailer }: { t: GuideTitle; onTrailer: (t: GuideTitle) => void }) {
  return (
    <article className="flex gap-4 rounded-3xl bg-surface p-4 ring-1 ring-line">
      <div className="aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-xl bg-surface-2 sm:w-28">
        {t.poster ? <img src={t.poster} alt={`Pôster de ${t.title}`} loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center bg-plum p-2 text-center font-display text-sm font-extrabold text-paper">{t.title}</div>}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className="rounded-full bg-plum px-2 py-0.5 text-paper">{t.type === 'serie' ? 'Série' : 'Filme'}</span>
          {t.platform && <span className="rounded-full bg-lilac px-2 py-0.5 text-plum">{t.platform}{t.access ? ` · ${t.access}` : ''}</span>}
          {t.rankings.map((r) => <span key={r.source} className="rounded-full bg-lime px-2 py-0.5 text-plum">#{r.rank} {r.metric}</span>)}
        </div>
        <h3 className="font-display text-lg font-extrabold leading-tight">{t.title}</h3>
        {t.originalTitle && t.originalTitle !== t.title && <p className="text-xs text-muted">Título original: {t.originalTitle}</p>}
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
          {t.year && <span>{t.year}</span>}
          {t.genres.length > 0 && <span>{t.genres.slice(0, 3).join(', ')}</span>}
          {t.runtime && <span className="flex items-center gap-0.5"><Clock className="size-3" />{t.runtime} min{t.type === 'serie' ? '/ep.' : ''}</span>}
          {t.rating && <span className="flex items-center gap-0.5" title={t.rating.source}><Star className="size-3 fill-yellow-400 text-yellow-400" />{t.rating.value.toFixed(1)}/{t.rating.scale} <span className="opacity-70">({t.rating.source})</span></span>}
          {t.ageRating && <span className="rounded border border-line px-1">{t.ageRating}</span>}
          {t.season && <span>{t.season}</span>}
        </p>
        {t.synopsis ? <p className="line-clamp-3 text-sm">{t.synopsis}</p> : <p className="text-xs italic text-muted">Sinopse em português não disponível nas fontes gratuitas.</p>}
        <div className="flex flex-wrap gap-2 pt-1">
          {t.trailer && <button onClick={() => onTrailer(t)} className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-bg"><Play className="size-3.5" fill="currentColor" /> Trailer</button>}
          <WatchButton t={t} />
          <a href={t.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-bold text-muted hover:text-ink">Ver na plataforma <ExternalLink className="size-3" /></a>
        </div>
      </div>
    </article>
  );
}

function CalendarCard({ c }: { c: CalendarEntry }) {
  return (
    <div className="w-40 shrink-0 snap-start">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface-2">
        {c.poster ? <img src={c.poster} alt={`Pôster de ${c.title}`} loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center bg-plum p-3 text-center font-display font-extrabold text-paper">{c.title}</div>}
        <span className="absolute left-2 top-2 rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold uppercase text-plum">{c.newShow ? 'Nova série' : `Temporada ${c.season}`}</span>
      </div>
      <p className="mt-2 line-clamp-1 text-sm font-bold">{c.title}</p>
      <p className="text-xs text-muted">{day(c.date)} · {c.platform}</p>
      <div className="mt-1"><WatchButton t={{ key: `tvm-${c.tvmazeId}`, title: c.title, poster: c.poster, type: 'serie', tvmazeId: c.tvmazeId, platform: c.platform }} /></div>
    </div>
  );
}

function NewsShelf({ title, filter, subtitle }: { title: string; filter?: (i: NewsItem) => boolean; subtitle?: string }) {
  const { data, loading } = useJson<NewsItem[]>('categories/cinema-series.json');
  if (loading && !data) return <ShelfSkeleton />;
  const items = (data ?? []).filter((i) => (filter ? filter(i) : true)).slice(0, 16);
  if (!items.length) return <Unavailable compact title={title} message="Nenhuma notícia sobre isso nas fontes monitoradas nos últimos 7 dias." />;
  return <Shelf title={title} subtitle={subtitle} to="/categoria/cinema-series">{items.map((i) => <NewsTile key={i.id} item={i} />)}</Shelf>;
}

/** Próximo episódio das séries salvas: consulta a API pública do TVmaze direto do aparelho (gratuita, sem chave). */
function NextEpisode({ w }: { w: WatchEntry }) {
  const [info, setInfo] = useState<string>();
  useEffect(() => {
    if (!w.tvmazeId) return;
    let alive = true;
    fetch(`https://api.tvmaze.com/shows/${w.tvmazeId}?embed=nextepisode`).then((r) => r.json()).then((s) => {
      if (!alive) return;
      const n = s?._embedded?.nextepisode;
      setInfo(n ? `Próximo: T${n.season}E${n.number} em ${day(n.airdate)}` : s?.status === 'Ended' ? 'Série encerrada' : 'Sem próximo episódio anunciado');
    }).catch(() => alive && setInfo('Não foi possível consultar o TVmaze agora.'));
    return () => { alive = false; };
  }, [w.tvmazeId]);
  if (!w.tvmazeId) return null;
  return <p className="text-xs font-semibold text-coral">{info ?? 'Consultando próximas temporadas…'}</p>;
}

export default function Movies() {
  const guide = useJson<Guide>('cinema.json');
  const movies = useJson<MoviesData>('movies.json');
  const habits = useHabits();
  const [sec, setSec] = useState<SectionId>('estreias');
  const [trailer, setTrailer] = useState<GuideTitle>();
  const [f, setF] = useState({ mood: '', genre: '', platform: '', duration: '', type: '', rating: '' });
  const g = guide.data;
  const today = todayStr();

  const weekPremieres = useMemo(() => (g?.calendar ?? []).filter((c) => {
    const diff = (Date.parse(c.date) - Date.parse(today)) / 86400_000;
    return diff >= -7 && diff <= 0;
  }).reverse(), [g, today]);
  const upcoming = useMemo(() => (g?.calendar ?? []).filter((c) => c.date > today), [g, today]);
  const byDate = useMemo(() => {
    const m = new Map<string, CalendarEntry[]>();
    upcoming.forEach((c) => m.set(c.date, [...(m.get(c.date) ?? []), c]));
    return [...m.entries()];
  }, [upcoming]);

  const allGenres = useMemo(() => [...new Set((g?.titles ?? []).flatMap((t) => t.genres))].sort(), [g]);
  const platforms = useMemo(() => [...new Set((g?.titles ?? []).map((t) => t.platform).filter(Boolean) as string[])], [g]);
  const recs = useMemo(() => (g?.titles ?? []).filter((t) => {
    if (f.type && t.type !== f.type) return false;
    if (f.platform && t.platform !== f.platform) return false;
    if (f.genre && !t.genres.includes(f.genre)) return false;
    if (f.mood && !t.genres.some((x) => MOODS[f.mood].genres.includes(x))) return false;
    if (f.duration === 'curto' && !(t.runtime && t.runtime <= 45)) return false;
    if (f.duration === 'medio' && !(t.runtime && t.runtime > 45 && t.runtime <= 120)) return false;
    if (f.duration === 'longo' && !(t.runtime && t.runtime > 120)) return false;
    if (f.rating && !(t.rating && t.rating.value >= Number(f.rating))) return false;
    return true;
  }).sort((a, b) => (b.rating?.value ?? 0) - (a.rating?.value ?? 0) || a.rankings[0].rank - b.rankings[0].rank), [g, f]);
  const sel = 'rounded-full border border-line bg-surface px-3 py-2 text-sm font-semibold';

  return (
    <div className="space-y-8">
      <header className="relative -mx-4 -mt-2 overflow-hidden bg-plum px-4 pb-8 pt-12 text-paper md:-mx-8 md:rounded-t-2xl md:px-8">
        <span className="absolute -right-16 -top-20 size-72 rounded-full bg-lime/90" aria-hidden />
        <span className="absolute -bottom-24 right-40 size-56 rounded-full bg-lilac/30" aria-hidden />
        <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-lime">Guia de entretenimento</p>
        <h1 className="relative font-display text-5xl font-extrabold tracking-tight sm:text-7xl">Cinema e Séries</h1>
        <p className="relative mt-2 max-w-lg text-paper/85">Estreias, rankings separados por plataforma, premiações, onde assistir e a sua lista. Só dados oficiais e públicos.</p>
        <div className="relative mt-3"><UpdatedAt /></div>
      </header>

      <nav className="no-scrollbar sticky top-14 z-20 -mx-4 flex gap-2 overflow-x-auto bg-bg/90 px-4 py-2 backdrop-blur md:top-0" aria-label="Seções de Cinema e Séries">
        {SECTIONS.map((s) => <button key={s.id} onClick={() => setSec(s.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${sec === s.id ? 'bg-ink text-bg' : 'bg-surface-2 text-muted hover:text-ink'}`}>{s.label}{s.id === 'lista' && habits.watchlist.length ? ` (${habits.watchlist.length})` : ''}</button>)}
      </nav>

      {guide.error && <Unavailable message="O guia de cinema ainda não foi gerado. Ele é atualizado de hora em hora." />}

      {sec === 'estreias' && (
        <div className="space-y-8">
          {weekPremieres.length ? (
            <Shelf title="Estreou no streaming nos últimos 7 dias" subtitle={g?.calendarNote}>{weekPremieres.map((c) => <CalendarCard key={`${c.tvmazeId}-${c.season}`} c={c} />)}</Shelf>
          ) : g && <Unavailable compact message="Nenhuma estreia de série nas plataformas monitoradas nos últimos 7 dias." />}
          <NewsShelf title="Estreias nos cinemas e lançamentos" subtitle="Notícias dos veículos. Não existe API gratuita da programação dos cinemas brasileiros." filter={(i) => /estreia|estrei|lançamento|lanca|chega aos cinemas|nos cinemas|em cartaz/i.test(i.title)} />
        </div>
      )}

      {sec === 'bombando' && <MovieCharts data={movies.data} />}

      {sec === 'noticias' && <NewsShelf title="Notícias e bastidores" filter={(i) => !AWARDS.test(i.title)} />}

      {sec === 'premiacoes' && <NewsShelf title="Premiações" subtitle="Oscar, Globo de Ouro, Emmy, festivais e indicações" filter={(i) => AWARDS.test(i.title)} />}

      {sec === 'hoje' && (
        <section className="space-y-4">
          <SectionHeader title="O que assistir hoje" subtitle="Recomendações entre os títulos em alta agora. Escolha o seu clima." />
          <div className="flex flex-wrap gap-2">
            {Object.entries(MOODS).map(([k, m]) => <button key={k} onClick={() => setF({ ...f, mood: f.mood === k ? '' : k })} className={`rounded-full px-4 py-2 text-sm font-bold ${f.mood === k ? 'bg-lime text-plum' : 'bg-surface-2'}`}>{m.label}</button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <select className={sel} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} aria-label="Filmes ou séries"><option value="">Filmes e séries</option><option value="filme">Só filmes</option><option value="serie">Só séries</option></select>
            <select className={sel} value={f.genre} onChange={(e) => setF({ ...f, genre: e.target.value })} aria-label="Gênero"><option value="">Todos os gêneros</option>{allGenres.map((x) => <option key={x}>{x}</option>)}</select>
            <select className={sel} value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })} aria-label="Plataforma"><option value="">Todas as plataformas</option>{platforms.map((x) => <option key={x}>{x}</option>)}</select>
            <select className={sel} value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} aria-label="Duração"><option value="">Qualquer duração</option><option value="curto">Até 45 min</option><option value="medio">45 min a 2 h</option><option value="longo">Mais de 2 h</option></select>
            <select className={sel} value={f.rating} onChange={(e) => setF({ ...f, rating: e.target.value })} aria-label="Avaliação"><option value="">Qualquer avaliação</option><option value="6">Nota 6+</option><option value="7">Nota 7+</option><option value="8">Nota 8+</option></select>
          </div>
          <p className="text-xs text-muted">Gênero, duração e nota só existem para parte dos títulos: a Netflix não publica esses dados no Top 10, e só séries têm nota (TVmaze). Títulos sem o dado ficam fora do filtro correspondente.</p>
          {recs.length ? <div className="grid gap-3 lg:grid-cols-2">{recs.slice(0, 20).map((t) => <TitleCard key={t.key} t={t} onTrailer={setTrailer} />)}</div> : <Unavailable compact message="Nenhum título com esses filtros. Tente afrouxar algum." />}
        </section>
      )}

      {sec === 'proximos' && (
        <section className="space-y-6">
          <SectionHeader title="Calendário de lançamentos" subtitle={g?.calendarNote} />
          {byDate.length ? byDate.map(([d, items]) => (
            <div key={d}>
              <p className="mb-2 flex items-center gap-2 font-display text-lg font-extrabold capitalize"><CalendarDays className="size-5 text-coral" /> {day(d)}</p>
              <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4">{items.map((c) => <CalendarCard key={`${c.tvmazeId}-${c.season}`} c={c} />)}</div>
            </div>
          )) : <Unavailable compact message="Nenhuma estreia futura anunciada no TVmaze para as plataformas monitoradas." />}
          <p className="text-xs text-muted">Fonte: <a className="underline" href="https://www.tvmaze.com" target="_blank" rel="noopener noreferrer">TVmaze</a> (dados sob licença CC BY-SA). Estreias de filmes nos cinemas não entram: não há fonte gratuita e autorizada.</p>
        </section>
      )}

      {sec === 'onde' && g && (
        <section className="space-y-6">
          <SectionHeader title="Onde assistir" subtitle="O que está em alta, por plataforma" />
          {platforms.map((p) => (
            <div key={p}>
              <p className="mb-2 flex items-center gap-2 font-display text-xl font-extrabold"><Tv className="size-5" /> {p}</p>
              <div className="grid gap-3 lg:grid-cols-2">{g.titles.filter((t) => t.platform === p).slice(0, 6).map((t) => <TitleCard key={t.key} t={t} onTrailer={setTrailer} />)}</div>
            </div>
          ))}
          <ul className="list-disc space-y-1 pl-5 text-xs text-muted">{g.limits.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>
      )}

      {sec === 'lista' && (
        <section className="space-y-4">
          <SectionHeader title="Minha lista" subtitle="Salva só neste aparelho. Para séries, mostramos o próximo episódio anunciado." />
          {habits.watchlist.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {habits.watchlist.map((w) => (
                <div key={w.key} className="flex gap-3 rounded-2xl bg-surface p-3 ring-1 ring-line">
                  <div className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">{w.poster && <img src={w.poster} alt="" className="size-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{w.title}</p>
                    <p className="text-xs text-muted">{w.type === 'serie' ? 'Série' : 'Filme'}{w.platform ? ` · ${w.platform}` : ''}</p>
                    <NextEpisode w={w} />
                    <button onClick={() => toggleWatch(w)} className="mt-1 text-xs font-semibold text-muted hover:text-ink">Remover</button>
                  </div>
                </div>
              ))}
            </div>
          ) : <Unavailable compact message="Sua lista está vazia. Toque em Salvar em qualquer título." />}
        </section>
      )}

      {trailer?.trailer && <Trailer src={trailer.trailer} title={trailer.title} onClose={() => setTrailer(undefined)} />}
    </div>
  );
}
