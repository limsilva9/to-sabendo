import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { SectionHeader } from './ui';

/** Carrossel horizontal no estilo "prateleira" */
export function Shelf({ title, subtitle, to, children, action }: { title: string; subtitle?: string; to?: string; children: ReactNode; action?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  return (
    <section className="group/shelf relative">
      <SectionHeader title={title} subtitle={subtitle} to={to} action={action} />
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 sm:gap-4 md:-mx-8 md:scroll-px-8 md:px-8">
        {children}
      </div>
      <button onClick={() => scroll(-1)} aria-label="Anterior" className="absolute left-0 top-1/2 hidden size-10 -translate-x-1/2 place-items-center rounded-full bg-surface shadow-xl opacity-0 transition group-hover/shelf:opacity-100 md:grid">
        <ChevronLeft className="size-5" />
      </button>
      <button onClick={() => scroll(1)} aria-label="Próximo" className="absolute right-0 top-1/2 hidden size-10 translate-x-1/2 place-items-center rounded-full bg-surface shadow-xl opacity-0 transition group-hover/shelf:opacity-100 md:grid">
        <ChevronRight className="size-5" />
      </button>
    </section>
  );
}
