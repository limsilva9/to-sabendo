import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

export interface Slide {
  id: string;
  /** cor de fundo base do slide */
  color: string;
  kicker: string;
  content: ReactNode;
  /** crédito da fonte — obrigatório em todo slide */
  footer: ReactNode;
}

const DURATION = 7000;

/**
 * Carrossel informativo em formato de "stories": slides de leitura rápida,
 * com números e manchetes reais, cada um com a fonte no rodapé.
 */
export function StoryDeck({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => go(1), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, n]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!n) return null;
  const s = slides[Math.min(i, n - 1)];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Resumo do momento"
      className="relative isolate overflow-hidden rounded-3xl text-white shadow-2xl"
      style={{ background: `radial-gradient(120% 120% at 0% 0%, ${s.color} 0%, ${s.color}cc 35%, #14121f 100%)` }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
      tabIndex={0}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-black/20 blur-3xl" />

      {/* barras de progresso */}
      <div className="absolute inset-x-4 top-3 z-10 flex gap-1">
        {slides.map((sl, k) => (
          <button key={sl.id} onClick={() => setI(k)} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25" aria-label={`Ir para o slide ${k + 1}`}>
            <span
              key={k === i ? `${i}-${paused}` : undefined}
              className={`block h-full bg-white ${k < i ? 'w-full' : k === i ? (paused ? 'w-1/2' : 'animate-progress w-full') : 'w-0'}`}
              style={k === i && !paused ? { animationDuration: `${DURATION}ms` } : undefined}
            />
          </button>
        ))}
      </div>

      <div className="relative flex min-h-[300px] flex-col p-6 pt-9 sm:min-h-[320px] sm:p-8 sm:pt-10" aria-live="polite">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-white/75">{s.kicker}</p>
        <div className="flex-1">{s.content}</div>
        <div className="mt-5 flex items-center justify-between gap-3 text-xs text-white/70">
          <div className="min-w-0">{s.footer}</div>
          <div className="flex shrink-0 items-center gap-1">
            <button onClick={() => setPaused((p) => !p)} className="grid size-8 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label={paused ? 'Continuar' : 'Pausar'}>
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
            <button onClick={() => go(-1)} className="grid size-8 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Slide anterior"><ChevronLeft className="size-4" /></button>
            <button onClick={() => go(1)} className="grid size-8 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Próximo slide"><ChevronRight className="size-4" /></button>
            <span className="ml-1 tabular-nums">{i + 1}/{n}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
