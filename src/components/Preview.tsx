import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { NewsItem } from '../shared/types';
import { Actions, CategoryTag, SourceLine, Thumb } from './NewsCard';

/**
 * Resumo curto e direto a partir do texto que a própria fonte publicou (sem IA, sem inventar):
 * as primeiras frases do resumo, até ~230 caracteres.
 */
export function briefSummary(item: NewsItem): string | null {
  const s = (item.summary ?? '').replace(/\s+/g, ' ').trim();
  if (s.length < 30) return null;
  const sentences = s.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [s];
  let out = '';
  for (const sent of sentences) {
    if ((out + sent).length > 230 && out) break;
    out += sent;
  }
  out = out.trim();
  if (out.length > 240) out = out.slice(0, 237).replace(/\s+\S*$/, '') + '…';
  return out;
}

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Ao parar o mouse sobre um card, abre por cima dele uma versão maior com o resumo
 * (estilo catálogo de streaming). Fica num "portal" para não ser cortada pelo carrossel.
 */
export function Previewable({ item, className = '', children }: { item: NewsItem; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const openTimer = useRef<number>(0);
  const closeTimer = useRef<number>(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const open = () => {
    if (!canHover()) return;
    clearTimeout(closeTimer.current);
    openTimer.current = window.setTimeout(() => ref.current && setRect(ref.current.getBoundingClientRect()), 420);
  };
  const close = () => {
    clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => setRect(null), 120);
  };

  useEffect(() => {
    if (!rect) return;
    const hide = () => setRect(null);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => { window.removeEventListener('scroll', hide, true); window.removeEventListener('resize', hide); };
  }, [rect]);

  useEffect(() => () => { clearTimeout(openTimer.current); clearTimeout(closeTimer.current); }, []);

  return (
    <div ref={ref} className={className} onMouseEnter={open} onMouseLeave={close}>
      {children}
      {rect && createPortal(
        <PreviewCard item={item} anchor={rect} onEnter={() => clearTimeout(closeTimer.current)} onLeave={close} />,
        document.body,
      )}
    </div>
  );
}

function PreviewCard({ item, anchor, onEnter, onLeave }: { item: NewsItem; anchor: DOMRect; onEnter: () => void; onLeave: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const width = Math.max(anchor.width * 1.45, 340);
  const [pos, setPos] = useState(() => ({
    left: Math.min(Math.max(anchor.left + anchor.width / 2 - width / 2, 12), window.innerWidth - width - 12),
    top: anchor.top - 28,
  }));

  // garante que a prévia caiba na tela (embaixo e em cima)
  useLayoutEffect(() => {
    const h = box.current?.offsetHeight ?? 0;
    const top = Math.min(Math.max(anchor.top + anchor.height / 2 - h / 2, 12), window.innerHeight - h - 12);
    setPos((p) => ({ ...p, top }));
  }, [anchor]);

  const brief = briefSummary(item);
  return (
    <div
      ref={box}
      role="dialog"
      aria-label={`Prévia: ${item.title}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ left: pos.left, top: pos.top, width }}
      className="animate-preview fixed z-[60] overflow-hidden rounded-2xl bg-surface text-ink shadow-[0_24px_60px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10"
    >
      <a href={item.url} target="_blank" rel="noopener noreferrer" className="relative block aspect-video overflow-hidden">
        <Thumb item={item} className="size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <h3 className="absolute inset-x-4 bottom-3 line-clamp-3 font-display text-lg font-extrabold leading-snug text-white drop-shadow">{item.title}</h3>
      </a>
      <div className="space-y-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <CategoryTag slug={item.categories[0]} />
          {item.alsoIn?.length ? <span className="rounded-full bg-coral/15 px-2 py-0.5 text-[11px] font-bold text-coral">Em {item.alsoIn.length + 1} veículos</span> : null}
        </div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Em resumo</p>
        <p className="text-sm leading-relaxed">
          {brief ?? <span className="text-muted">A fonte não publicou um resumo desta notícia. Abra a matéria para ler o texto completo em {item.source}.</span>}
          {brief && item.partial && <span className="mt-1 block text-xs text-muted">Resumo parcial: o veículo publicou só este trecho.</span>}
          {item.eventSize && item.eventSize > 1 ? <span className="mt-1 block text-xs font-semibold text-coral">+{item.eventSize - 1} matéria(s) sobre o mesmo acontecimento</span> : null}
        </p>
        <SourceLine item={item} />
        <div className="flex items-center justify-between border-t border-line pt-2">
          <div className="-mx-1.5"><Actions item={item} size="sm" /></div>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-bg transition hover:opacity-85">Ler na fonte</a>
        </div>
      </div>
    </div>
  );
}
