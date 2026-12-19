// entidades HTML: as básicas + todo o bloco Latin-1 (á, ç, ê, ã…), gerado pelo código do caractere
const LATIN1 = 'nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml'.split(' ');
const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
  sbquo: '‚', bdquo: '„', bull: '•', trade: '™', euro: '€', oelig: 'œ', OElig: 'Œ', scaron: 'š', Scaron: 'Š', thinsp: ' ', ensp: ' ', emsp: ' ', zwnj: '', zwj: '', lrm: '', rlm: '',
  ...Object.fromEntries(LATIN1.map((n, i) => [n, String.fromCharCode(160 + i)])),
};

export function decodeEntities(s: string): string {
  // duas passadas: alguns feeds mandam o texto codificado duas vezes (&amp;eacute;)
  return decodeOnce(decodeOnce(s));
}

function decodeOnce(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? ENTITIES[n.toLowerCase()] ?? m);
}

export function stripHtml(s: string): string {
  return decodeEntities(
    s
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<figcaption[\s\S]*?<\/figcaption>/gi, ' ')
      // intertítulos e blocos viram fim de frase, para não colar "84 anosA atriz"
      .replace(/<\/(h[1-6]|p|li|div|blockquote|strong|b)>\s*(?=<|[A-ZÁ-Ú])/gi, '. ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resumo curto (não reproduz a matéria inteira — o link leva à fonte).
 * Corta sempre em FIM DE FRASE. Se o feed mandou o texto já cortado e não há frase completa,
 * devolve o trecho marcado com "…" (o app indica "resumo parcial").
 */
export function truncate(s: string, max = 320): string {
  let v = s.replace(/\s*(\[…\]|\[\.\.\.\]|\(…\)|\.\.\.|…)\s*$/, '…').replace(/\.\s*\./g, '.').trim();
  // intertítulo colado: "Morte aos 84 anosA atriz" → "Morte aos 84 anos. A atriz"
  v = v.replace(/([a-zà-ú0-9]{2})(A|O|As|Os|E|Em|No|Na|Nos|Nas|Um|Uma|De|Do|Da|Com|Para|Segundo|Nesta|Neste|Após|Depois)(?=\s)/g, (m, a, b) => `${a}. ${b}`);
  const sentences = v.match(/[^.!?…]+[.!?]+["”’)]?(\s|$)/g) ?? [];
  let out = '';
  for (const sent of sentences) {
    if ((out + sent).length > max) break;
    out += sent;
  }
  out = out.trim();
  if (out.length >= 60) return out;
  if (v.length <= max && !v.endsWith('…')) return v;
  const cut = v.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).replace(/[\s,.;:–-]+$/, '') + '…';
}

/** minúsculas, sem acentos, só letras/números/espaços */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP = new Set('a o as os de da do das dos e em no na nos nas um uma uns umas para por com sem que se ao aos sua seu suas seus mais menos como sobre apos entre ate the of and to in on for is are with after from by at an its diz afirma veja saiba'.split(' '));

export function titleTokens(title: string): Set<string> {
  return new Set(normalize(title).split(' ').filter((w) => w.length > 2 && !STOP.has(w)));
}

export function canonicalUrl(u: string): string {
  // links de redirecionamento (ex.: redir.folha.com.br/.../*https://...) → endereço final
  const star = u.indexOf('/*http');
  if (star > 0) u = u.slice(star + 2);
  try {
    const url = new URL(u);
    url.hash = '';
    for (const k of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_|ref$|cmpid|origin)/i.test(k)) url.searchParams.delete(k);
    }
    url.hostname = url.hostname.replace(/^www\./, '').replace(/^admin\./, '');
    return (url.origin + url.pathname.replace(/\/+$/, '') + (url.search || '')).toLowerCase();
  } catch {
    return u.trim().toLowerCase();
  }
}

export function hashId(s: string): string {
  // FNV-1a 32 bits ×2 — id curto e estável
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822507);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

/** data YYYY-MM-DD no fuso de Brasília */
export function brDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}
