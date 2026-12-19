import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { SectionHeader } from './ui';

/**
 * Carrossel horizontal estilo streaming.
 * - Passar o mouse sobre as setas rola sozinho (acelera aos poucos); clicar avança uma "página".
 * - No celular, é só arrastar.
 */
export function Shelf({ title, subtitle, to, children, action, size = 'md' }: { title: string; subtitle?: string; to?: string; children: ReactNode; action?: ReactNode; size?: 'md' | 'lg' }) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, [update, children]);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    if (ref.current) ref.current.style.scrollSnapType = '';
  };

  const startAuto = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    stop();
    el.style.scrollSnapType = 'none'; // o "encaixe" travaria a rolagem contínua
    const t0 = performance.now();
    const step = (t: number) => {
      const speed = Math.min(3 + (t - t0) / 90, 16); // começa devagar e acelera
      el.scrollLeft += dir * speed;
      const atEnd = dir > 0 ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 : el.scrollLeft <= 0;
      if (atEnd) return stop();
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const page = (dir: number) => {
    stop();
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  };

  const arrow = 'absolute inset-y-0 z-20 hidden w-12 place-items-center text-white opacity-0 transition duration-300 group-hover/shelf:opacity-100 md:grid lg:w-16';
  return (
    <section className="group/shelf relative">
      <SectionHeader title={title} subtitle={subtitle} to={to} action={action} />
      <div className="relative">
        <div
          ref={ref}
          onScroll={update}
          className={`no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto scroll-px-4 px-4 pb-1 md:-mx-8 md:scroll-px-8 md:px-8 ${size === 'lg' ? 'gap-4' : 'gap-3 sm:gap-4'}`}
        >
          {children}
        </div>
        {!edge.start && (
          <button
            onMouseEnter={() => startAuto(-1)}
            onMouseLeave={stop}
            onClick={() => page(-1)}
            aria-label="Anterior"
            className={`${arrow} -left-4 bg-gradient-to-r from-black/70 to-transparent md:-left-8`}
          >
            <ChevronLeft className="size-9 drop-shadow-lg transition hover:scale-125" />
          </button>
        )}
        {!edge.end && (
          <button
            onMouseEnter={() => startAuto(1)}
            onMouseLeave={stop}
            onClick={() => page(1)}
            aria-label="Próximo"
            className={`${arrow} -right-4 bg-gradient-to-l from-black/70 to-transparent md:-right-8`}
          >
            <ChevronRight className="size-9 drop-shadow-lg transition hover:scale-125" />
          </button>
        )}
      </div>
    </section>
  );
}
