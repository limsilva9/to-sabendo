import { Headphones, Play, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { usePlayer } from '../context/PlayerContext';
import { loadJson } from '../lib/data';
import { getVoices, onVoicesChanged } from '../lib/speech';
import { CATEGORIES } from '../shared/categories';
import type { NewsItem } from '../shared/types';
import { NewsRow } from '../components/NewsCard';
import { ScopeTabs, SectionHeader, Unavailable } from '../components/ui';

export function VoiceSettings() {
  const { prefs, setPrefs } = useApp();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getVoices('pt'));
  useEffect(() => onVoicesChanged(() => setVoices(getVoices('pt'))), []);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="text-sm font-semibold">Voz</span>
        <select value={prefs.voiceURI ?? ''} onChange={(e) => setPrefs({ voiceURI: e.target.value || undefined })} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5">
          <option value="">Automática (português)</option>
          {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
        </select>
        {voices.length === 0 && <span className="mt-1 block text-xs text-muted">Nenhuma voz em português encontrada neste aparelho. O navegador usará a voz padrão.</span>}
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Velocidade: {prefs.rate.toFixed(2).replace('.', ',')}×</span>
        <input type="range" min={0.6} max={1.8} step={0.05} value={prefs.rate} onChange={(e) => setPrefs({ rate: Number(e.target.value) })} className="mt-3 w-full accent-coral" />
      </label>
    </div>
  );
}

export default function Listen() {
  const { prefs, setPrefs } = useApp();
  const player = usePlayer();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string>();

  const toggleCat = (slug: string) =>
    setPrefs({ listenCategories: prefs.listenCategories.includes(slug) ? prefs.listenCategories.filter((s) => s !== slug) : [...prefs.listenCategories, slug] });

  const start = async () => {
    setLoading(true); setErr(undefined);
    try {
      const lists = await Promise.all(prefs.listenCategories.map((s) => loadJson<NewsItem[]>(`categories/${s}.json`).catch(() => [] as NewsItem[])));
      const seen = new Set<string>();
      // intercala as categorias para variar o "programa"
      const queue: NewsItem[] = [];
      const filtered = lists.map((l) => l.filter((i) => prefs.scope === 'all' || i.scope === prefs.scope));
      for (let k = 0; queue.length < prefs.listenCount && filtered.some((l) => l[k]); k++) {
        for (const l of filtered) {
          const it = l[k];
          if (it && !seen.has(it.id) && queue.length < prefs.listenCount) { seen.add(it.id); queue.push(it); }
        }
      }
      if (!queue.length) setErr('Nenhuma notícia encontrada para as categorias escolhidas.');
      else player.playQueue(queue);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-3xl p-6 text-white sm:p-8" style={{ background: 'linear-gradient(135deg,#7C5CFF,#FF3D7F 60%,#FF5A36)' }}>
        <Headphones className="absolute -right-6 -top-6 size-40 text-white/10" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Modo áudio</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Ouça as notícias</h1>
        <p className="mt-2 max-w-lg text-white/85">Monte seu boletim: escolha as categorias e a gente lê as manchetes e resumos com a voz do seu aparelho. Grátis e sem internet extra.</p>
      </header>

      {!player.supported && <Unavailable title="Áudio indisponível neste navegador" message="Seu navegador não oferece a Web Speech API (síntese de voz). Tente Chrome, Edge ou Safari atualizados." />}

      <section>
        <SectionHeader title="Categorias do boletim" subtitle={`${prefs.listenCategories.length} selecionada(s)`} />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.slug !== 'trending-topics').map((c) => {
            const on = prefs.listenCategories.includes(c.slug);
            return (
              <button key={c.slug} onClick={() => toggleCat(c.slug)} aria-pressed={on} className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${on ? 'text-white' : 'bg-surface hover:bg-surface-2'}`} style={on ? { background: c.color } : undefined}>
                {c.name}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 rounded-3xl bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <ScopeTabs />
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">Quantidade:</span>
            {[5, 10, 20, 30].map((n) => (
              <button key={n} onClick={() => setPrefs({ listenCount: n })} className={`rounded-full px-3 py-1 font-semibold ${prefs.listenCount === n ? 'bg-ink text-bg' : 'bg-surface-2'}`}>{n}</button>
            ))}
          </div>
        </div>
        <VoiceSettings />
        <button onClick={start} disabled={!player.supported || loading || !prefs.listenCategories.length} className="brand-gradient inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-lg font-bold text-white shadow-lg shadow-coral/30 transition hover:scale-[1.01] disabled:opacity-40">
          <Play className="size-5" fill="currentColor" /> {loading ? 'Montando boletim…' : 'Começar a ouvir'}
        </button>
        {err && <Unavailable compact message={err} />}
        <p className="flex items-center gap-1.5 text-xs text-muted"><Volume2 className="size-3.5" /> A leitura usa o título e o resumo publicados pela fonte. Para a matéria completa, abra o link original.</p>
      </section>

      {player.queue.length > 0 && (
        <section>
          <SectionHeader title="Na fila" subtitle={`${player.queue.length} notícias`} />
          <ol className="space-y-1">
            {player.queue.map((i, k) => (
              <li key={i.id} onDoubleClick={() => player.jump(k)}>
                <NewsRow item={i} active={k === player.index} />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
