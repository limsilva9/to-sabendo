import { Check } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, DEFAULT_INTERESTS } from '../shared/categories';

export function InterestPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (slug: string) => onChange(value.includes(slug) ? value.filter((s) => s !== slug) : [...value, slug]);
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.filter((c) => c.slug !== 'trending-topics').map((c) => {
        const on = value.includes(c.slug);
        return (
          <button
            key={c.slug}
            onClick={() => toggle(c.slug)}
            aria-pressed={on}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${on ? 'border-transparent text-white' : 'border-line bg-surface hover:bg-surface-2'}`}
            style={on ? { background: c.color } : undefined}
          >
            {on && <Check className="size-4" />}
            {c.name}
          </button>
        );
      })}
    </div>
  );
}

export function Onboarding() {
  const { setPrefs } = useApp();
  const [sel, setSel] = useState<string[]>(DEFAULT_INTERESTS);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="ob-title">
      <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-bg p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="brand-gradient mb-5 inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Bem-vindo(a)</div>
        <h1 id="ob-title" className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          Da economia à fofoca, da IA aos <span className="text-brand-gradient">memes do momento</span>.
        </h1>
        <p className="mt-3 text-muted">Escolha o que te interessa e a gente monta o seu feed. Dá para mudar quando quiser em Ajustes.</p>
        <div className="mt-6"><InterestPicker value={sel} onChange={setSel} /></div>
        <div className="sticky bottom-0 -mx-6 mt-6 flex items-center justify-between gap-3 bg-bg px-6 pt-3 sm:-mx-8 sm:px-8">
          <p className="text-sm text-muted">{sel.length} selecionado{sel.length === 1 ? '' : 's'}</p>
          <button
            disabled={!sel.length}
            onClick={() => setPrefs({ interests: sel, onboarded: true })}
            className="brand-gradient rounded-full px-6 py-3 font-bold text-white shadow-lg shadow-coral/30 transition hover:scale-[1.02] disabled:opacity-40"
          >
            Bora, tô dentro
          </button>
        </div>
      </div>
    </div>
  );
}
