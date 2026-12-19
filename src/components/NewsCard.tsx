import { Bookmark, BookmarkCheck, ExternalLink, Headphones, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { usePlayer } from '../context/PlayerContext';
import { timeAgo, formatDateTime } from '../lib/format';
import { CATEGORY_BY_SLUG } from '../shared/categories';
import type { NewsItem } from '../shared/types';
import { Previewable } from './Preview';

export function categoryColor(item: NewsItem) {
  return CATEGORY_BY_SLUG[item.categories[0]]?.color ?? '#FF5A36';
}

export function Thumb({ item, className = '' }: { item: NewsItem; className?: string }) {
  const [failed, setFailed] = useState(false);
  const color = categoryColor(item);
  if (!item.image || failed) {
    return (
      <div className={`@container relative overflow-hidden ${className}`} style={{ background: `linear-gradient(140deg, ${color} 0%, ${color}cc 45%, #1b1530 100%)` }} aria-hidden>
        <div className="absolute -right-8 -top-10 size-40 rounded-full bg-white/15 blur-sm" />
        <div className="absolute -bottom-12 -left-6 size-32 rounded-full bg-black/20" />
        <span className="absolute right-3 top-2 hidden font-display text-5xl font-extrabold leading-none text-white/25 @[11rem]:block">“</span>
        <span className="absolute inset-0 grid place-items-center font-display text-4xl font-extrabold text-white/90 @[11rem]:hidden">{(CATEGORY_BY_SLUG[item.categories[0]]?.name ?? item.source).charAt(0)}</span>
        <div className="absolute inset-x-3 top-3 hidden pr-8 @[11rem]:block">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">{CATEGORY_BY_SLUG[item.categories[0]]?.name ?? 'Notícia'}</p>
          <p className="mt-1 line-clamp-2 font-display text-2xl font-extrabold leading-tight text-white">{item.source}</p>
        </div>
      </div>
    );
  }
  return (
    <img
      src={item.image}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function CategoryTag({ slug }: { slug: string }) {
  const c = CATEGORY_BY_SLUG[slug];
  if (!c) return null;
  return (
    <Link to={`/categoria/${slug}`} className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: c.color }}>
      <span className="size-1.5 rounded-full" style={{ background: c.color }} />
      {c.name}
    </Link>
  );
}

const KIND_LABEL: Record<string, string> = { opiniao: 'Opinião', analise: 'Análise', rumor: 'Rumor · não confirmado', educativo: 'Explicativo', servico: 'Serviço' };

export function KindBadge({ item }: { item: NewsItem }) {
  const l = item.kind && KIND_LABEL[item.kind];
  if (!l) return null;
  const tone = item.kind === 'rumor' ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300' : item.kind === 'opiniao' || item.kind === 'analise' ? 'bg-violet-400/20 text-violet-700 dark:text-violet-300' : 'bg-surface-2 text-muted';
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tone}`}>{l}</span>;
}

export function SourceLine({ item }: { item: NewsItem }) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted">
      <KindBadge item={item} />
      <span className="font-semibold text-ink/80">{item.source}</span>
      <span aria-hidden>·</span>
      <time dateTime={item.publishedAt} title={formatDateTime(item.publishedAt)}>{timeAgo(item.publishedAt)}</time>
      {item.via && <span title={`Encontrada via ${item.via}`}>· via {item.via}</span>}
      {item.alsoIn?.length ? <span title={item.alsoIn.map((a) => a.source).join(', ')}>· +{item.alsoIn.length} fonte{item.alsoIn.length > 1 ? 's' : ''}</span> : null}
    </p>
  );
}

export function Actions({ item, size = 'md' }: { item: NewsItem; size?: 'sm' | 'md' }) {
  const { isFavorite, toggleFavorite } = useApp();
  const player = usePlayer();
  const fav = isFavorite(item.id);
  const btn = `grid place-items-center rounded-full transition hover:bg-surface-2 ${size === 'sm' ? 'size-8' : 'size-9'}`;
  const ic = size === 'sm' ? 'size-4' : 'size-[18px]';
  const share = async () => {
    const data = { title: item.title, text: `${item.title} — via ${item.source}`, url: item.url };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(item.url); alert('Link copiado!'); }
    } catch { /* usuário cancelou */ }
  };
  return (
    <div className="flex items-center gap-0.5 text-muted">
      {player.supported && (
        <button className={btn} onClick={() => player.playOne(item)} aria-label="Ouvir esta notícia" title="Ouvir">
          <Headphones className={ic} />
        </button>
      )}
      <button className={`${btn} ${fav ? 'text-coral' : ''}`} onClick={() => toggleFavorite(item)} aria-pressed={fav} aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'} title="Favoritar">
        {fav ? <BookmarkCheck className={ic} /> : <Bookmark className={ic} />}
      </button>
      <button className={btn} onClick={share} aria-label="Compartilhar" title="Compartilhar">
        <Share2 className={ic} />
      </button>
      <a className={btn} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir no site ${item.source}`} title={`Ler no ${item.source}`}>
        <ExternalLink className={ic} />
      </a>
    </div>
  );
}

/** Card vertical para carrosséis */
export function NewsTile({ item, size = 'md' }: { item: NewsItem; size?: 'md' | 'lg' }) {
  return (
    <Previewable item={item} className={`shrink-0 snap-start ${size === 'lg' ? 'w-72 sm:w-80' : 'w-60 sm:w-64'}`}>
      <article className="group">
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="block">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-surface ring-1 ring-black/5 transition duration-300 group-hover:ring-coral/60">
            <Thumb item={item} className="size-full transition duration-500 group-hover:scale-105" />
            {item.alsoIn?.length ? <span className="absolute left-2 top-2 rounded bg-coral px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">Em alta</span> : null}
          </div>
          <h3 className="mt-2 line-clamp-2 font-display text-[15px] font-bold leading-snug">{item.title}</h3>
        </a>
        <div className="mt-1"><SourceLine item={item} /></div>
        <div className="-mx-1.5 mt-1 hidden pointer-coarse:block"><Actions item={item} size="sm" /></div>
      </article>
    </Previewable>
  );
}

/** Linha horizontal para listas cronológicas */
export function NewsRow({ item, showCategory = true, active }: { item: NewsItem; showCategory?: boolean; active?: boolean }) {
  return (
    <article className={`flex gap-3 rounded-2xl p-2.5 transition hover:bg-surface sm:gap-4 sm:p-3 ${active ? 'bg-surface ring-1 ring-coral/50' : ''}`}>
      <a href={item.url} target="_blank" rel="noopener noreferrer" className="shrink-0">
        <Thumb item={item} className="size-20 rounded-xl sm:size-24" />
      </a>
      <div className="min-w-0 flex-1">
        {showCategory && <CategoryTag slug={item.categories[0]} />}
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-snug hover:underline sm:text-base">{item.title}</h3>
        </a>
        {item.summary && <p className="mt-0.5 line-clamp-2 hidden text-sm text-muted sm:block">{item.summary}</p>}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
          <SourceLine item={item} />
          <div className="-mr-1.5"><Actions item={item} size="sm" /></div>
        </div>
      </div>
    </article>
  );
}

/** Card numerado para o ranking "Bombando agora" */
export function HotTile({ item, rank }: { item: NewsItem; rank: number }) {
  return (
    <Previewable item={item} className="flex w-72 shrink-0 snap-start sm:w-80">
    <article className="group relative flex w-full flex-col overflow-hidden rounded-2xl bg-surface transition hover:bg-surface-2">
      <div className="relative aspect-[16/10] overflow-hidden">
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="block size-full" aria-label={item.title}>
          <Thumb item={item} className="size-full transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <span className="absolute bottom-1 left-3 font-display text-6xl font-extrabold leading-none text-white/95 drop-shadow-lg">{rank}</span>
        </a>
        <div className="absolute bottom-3 left-16 right-3 rounded-full"><span className="rounded-full bg-black/60 px-2 py-1 backdrop-blur"><CategoryTag slug={item.categories[0]} /></span></div>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <a href={item.url} target="_blank" rel="noopener noreferrer"><h3 className="line-clamp-3 font-display text-[15px] font-bold leading-snug">{item.title}</h3></a>
        <div className="mt-auto pt-2">
          <SourceLine item={item} />
          <div className="-mx-1.5 mt-1"><Actions item={item} size="sm" /></div>
        </div>
      </div>
    </article>
    </Previewable>
  );
}
