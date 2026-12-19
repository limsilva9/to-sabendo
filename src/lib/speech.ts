/** Wrapper da Web Speech API (síntese de voz nativa do navegador — gratuita e local). */
export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

export function getVoices(lang?: string): SpeechSynthesisVoice[] {
  if (!speechSupported) return [];
  const all = window.speechSynthesis.getVoices();
  return lang ? all.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang.toLowerCase())) : all;
}

export function onVoicesChanged(cb: () => void): () => void {
  if (!speechSupported) return () => {};
  window.speechSynthesis.addEventListener('voiceschanged', cb);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', cb);
}

/** Navegadores cortam falas longas (~15 s no Chrome): dividimos em frases curtas. */
export function chunkText(text: string, max = 180): string[] {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
  const out: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + s).length > max && cur) { out.push(cur.trim()); cur = ''; }
    if (s.length > max) {
      for (const part of s.split(/,\s*/)) {
        if ((cur + part).length > max && cur) { out.push(cur.trim()); cur = ''; }
        cur += part + ', ';
      }
      cur = cur.replace(/,\s*$/, ' ');
    } else cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function pickVoice(lang: 'pt' | 'en', preferredURI?: string): SpeechSynthesisVoice | undefined {
  const voices = getVoices();
  if (lang === 'pt') {
    const pref = voices.find((v) => v.voiceURI === preferredURI);
    if (pref) return pref;
    return voices.find((v) => /pt[-_]BR/i.test(v.lang)) ?? voices.find((v) => /^pt/i.test(v.lang));
  }
  return voices.find((v) => /en[-_]US/i.test(v.lang)) ?? voices.find((v) => /^en/i.test(v.lang));
}
