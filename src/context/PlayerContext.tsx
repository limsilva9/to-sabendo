import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { NewsItem } from '../shared/types';
import { chunkText, pickVoice, speechSupported } from '../lib/speech';
import { useApp } from './AppContext';

interface PlayerState {
  supported: boolean;
  queue: NewsItem[];
  index: number;
  playing: boolean;
  /** mensagem quando o navegador não conseguiu reproduzir a voz */
  error?: string;
  current?: NewsItem;
  playQueue: (items: NewsItem[], start?: number) => void;
  playOne: (item: NewsItem) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
  jump: (i: number) => void;
}

const Ctx = createContext<PlayerState | null>(null);

function scriptFor(item: NewsItem): string {
  if (item.audioScript) return item.audioScript;
  const intro = item.lang === 'en' ? `From ${item.source}.` : `Do ${item.source}.`;
  return `${intro} ${item.title}. ${item.summary ?? ''}`.replace(/…$/, '.');
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { prefs } = useApp();
  const [queue, setQueue] = useState<NewsItem[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string>();
  const session = useRef(0); // invalida callbacks de falas antigas
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const speakItem = useCallback((items: NewsItem[], i: number) => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const item = items[i];
    if (!item) { setPlaying(false); return; }
    const my = ++session.current;
    const chunks = chunkText(scriptFor(item));
    const voice = pickVoice(item.lang, prefsRef.current.voiceURI);
    let n = 0;
    const speakNext = () => {
      if (my !== session.current) return;
      if (n >= chunks.length) {
        // próxima notícia da fila
        if (i + 1 < items.length) { setIndex(i + 1); speakItem(items, i + 1); }
        else setPlaying(false);
        return;
      }
      const u = new SpeechSynthesisUtterance(chunks[n++]);
      u.lang = item.lang === 'en' ? 'en-US' : 'pt-BR';
      if (voice) u.voice = voice;
      u.rate = prefsRef.current.rate;
      let started = false;
      const fail = (why: string) => {
        if (my !== session.current) return;
        session.current++;
        setPlaying(false);
        setError(why);
      };
      u.onstart = () => { started = true; };
      // Alguns navegadores encerram a fala sem tocar nada (sem voz instalada, áudio bloqueado):
      // nesse caso paramos e avisamos, em vez de "pular" a fila inteira em silêncio.
      u.onend = () => (started ? speakNext() : fail('O navegador não conseguiu reproduzir a voz. Verifique o volume, se há uma voz em português instalada no aparelho, ou tente outro navegador.'));
      u.onerror = (e) => {
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        fail(e.error === 'not-allowed' ? 'O navegador bloqueou o áudio. Toque em play novamente para liberar.' : `Falha na síntese de voz (${e.error}).`);
      };
      synth.speak(u);
    };
    setError(undefined);
    setPlaying(true);
    speakNext();
  }, []);

  const playQueue = useCallback((items: NewsItem[], start = 0) => {
    if (!items.length) return;
    setQueue(items);
    setIndex(start);
    speakItem(items, start);
  }, [speakItem]);

  const playOne = useCallback((item: NewsItem) => playQueue([item], 0), [playQueue]);

  // Pausar = interromper; retomar = recomeçar a notícia atual
  // (pause()/resume() da Web Speech API é instável no Android e no iOS).
  const stop = useCallback(() => { session.current++; if (speechSupported) window.speechSynthesis.cancel(); setPlaying(false); }, []);
  const toggle = useCallback(() => { if (playing) stop(); else speakItem(queue, index); }, [playing, stop, speakItem, queue, index]);
  const jump = useCallback((i: number) => { if (i < 0 || i >= queue.length) return; setIndex(i); speakItem(queue, i); }, [queue, speakItem]);
  const next = useCallback(() => jump(index + 1), [jump, index]);
  const prev = useCallback(() => jump(Math.max(0, index - 1)), [jump, index]);

  useEffect(() => () => { if (speechSupported) window.speechSynthesis.cancel(); }, []);

  // Controles na tela de bloqueio / fones (quando o navegador suporta)
  useEffect(() => {
    const ms = navigator.mediaSession;
    const cur = queue[index];
    if (!ms || !cur) return;
    ms.metadata = new MediaMetadata({ title: cur.title, artist: cur.source, album: 'Tô sabendo' });
    ms.setActionHandler('play', () => toggle());
    ms.setActionHandler('pause', () => stop());
    ms.setActionHandler('nexttrack', () => next());
    ms.setActionHandler('previoustrack', () => prev());
  }, [queue, index, toggle, stop, next, prev]);

  const value = useMemo<PlayerState>(() => ({
    supported: speechSupported, queue, index, playing, error, current: queue[index],
    playQueue, playOne, toggle, next, prev, stop, jump,
  }), [queue, index, playing, error, playQueue, playOne, toggle, next, prev, stop, jump]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlayer() {
  const c = useContext(Ctx);
  if (!c) throw new Error('usePlayer fora do PlayerProvider');
  return c;
}
