const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };

export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

export function stripHtml(s: string): string {
  return decodeEntities(
    s
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<figcaption[\s\S]*?<\/figcaption>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/** Resumo curto (não reproduz a matéria inteira — o link leva à fonte). */
export function truncate(s: string, max = 260): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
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
