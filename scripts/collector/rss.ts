import { XMLParser } from 'fast-xml-parser';
import { decodeEntities, stripHtml, truncate } from './text';

export interface RawItem {
  title: string;
  url: string;
  summary: string;
  image?: string;
  publishedAt?: string;
  /** nome do veículo quando o feed é um agregador (<source>) */
  sourceName?: string;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  cdataPropName: '#cdata',
  processEntities: true,
  htmlEntities: true,
  parseTagValue: false,
  trimValues: true,
});

const arr = <T>(v: T | T[] | undefined): T[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

function text(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if ('#cdata' in o) return text(o['#cdata']);
    if ('#text' in o) return text(o['#text']);
  }
  return '';
}

function attr(v: unknown, name: string): string | undefined {
  for (const x of arr(v as unknown[])) {
    if (x && typeof x === 'object' && `@_${name}` in (x as object)) return String((x as Record<string, unknown>)[`@_${name}`]);
  }
  return undefined;
}

function firstImgSrc(html: string): string | undefined {
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m?.[1];
}

function cleanUrl(u?: string): string | undefined {
  if (!u) return undefined;
  let s = decodeEntities(u.trim());
  // redir.folha.com.br/redir/.../*https://www1.folha.uol.com.br/... → link direto
  const star = s.indexOf('/*http');
  if (star > 0 && /redir\./.test(s.slice(0, star))) s = s.slice(star + 2);
  return /^https?:\/\//i.test(s) ? s.replace(/^http:\/\//i, 'https://') : undefined;
}

function toIso(d: string): string | undefined {
  if (!d) return undefined;
  const t = Date.parse(d.trim());
  if (Number.isNaN(t)) return undefined;
  // descarta datas no futuro distante (erro da fonte)
  if (t > Date.now() + 60 * 60 * 1000) return new Date().toISOString();
  return new Date(t).toISOString();
}

/** Alguns feeds repetem o título duas vezes ("Título X Título X") — mantém só a primeira. */
function fixRepeatedTitle(t: string): string {
  if (t.length < 40) return t;
  const probe = t.slice(0, 30);
  const second = t.indexOf(probe, 20);
  return second > 0 ? t.slice(0, second).trim() : t;
}

function cleanSummary(s: string, title: string): string {
  const v = s
    .replace(/\s*(O post|The post)\s.+?(apareceu primeiro em|appeared first on)\s.+$/i, '')
    .replace(/\s*(Leia mais|Continue lendo|Read more)\.?…?$/i, '')
    .trim();
  if (!v || /^(null|undefined)$/i.test(v)) return '';
  if (v === title) return '';
  return v.startsWith(title) ? v.slice(title.length).trim() : v;
}

export function parseFeed(xml: string): RawItem[] {
  const doc = parser.parse(xml);
  const out: RawItem[] = [];

  // RSS 2.0 / 0.91 / RDF
  const channel = doc?.rss?.channel ?? doc?.['rdf:RDF']?.channel;
  const rssItems = arr(doc?.rss?.channel?.item ?? doc?.['rdf:RDF']?.item ?? channel?.item);
  for (const it of rssItems as Record<string, unknown>[]) {
    const rawDesc = text(it['content:encoded']) || text(it.description);
    const title = fixRepeatedTitle(stripHtml(text(it.title)));
    const url = cleanUrl(text(it.link) || text(it.guid));
    if (!title || !url) continue;
    const image =
      cleanUrl(attr(it['media:content'], 'url')) ||
      cleanUrl(attr(it['media:thumbnail'], 'url')) ||
      cleanUrl(attr(arr(it['media:group'] as unknown[]).flatMap((g) => arr((g as Record<string, unknown>)?.['media:content'] as unknown[])), 'url')) ||
      (String(attr(it.enclosure, 'type') ?? 'image').startsWith('image') ? cleanUrl(attr(it.enclosure, 'url')) : undefined) ||
      cleanUrl(firstImgSrc(text(it.description))) ||
      cleanUrl(firstImgSrc(text(it['content:encoded'])));
    // usa a descrição curta quando existir; o conteúdo completo só como fallback, sempre truncado
    const summary = truncate(cleanSummary(stripHtml(text(it.description) || text(it['atom:subtitle']) || rawDesc), title)) ||
      truncate(cleanSummary(stripHtml(text(it['atom:subtitle'])), title));
    out.push({ title, url, summary, image, publishedAt: toIso(text(it.pubDate) || text(it['dc:date'])), sourceName: stripHtml(text(it.source)) || undefined });
  }

  // Atom
  const entries = arr(doc?.feed?.entry);
  for (const e of entries as Record<string, unknown>[]) {
    const links = arr(e.link as unknown[]) as Record<string, string>[];
    const alt = links.find((l) => !l['@_rel'] || l['@_rel'] === 'alternate') ?? links[0];
    const url = cleanUrl(alt?.['@_href'] ?? text(e.link));
    const title = stripHtml(text(e.title));
    if (!title || !url) continue;
    const html = text(e.summary) || text(e.content);
    out.push({
      title,
      url,
      summary: truncate(stripHtml(html)),
      image: cleanUrl(attr(e['media:thumbnail'], 'url')) || cleanUrl(firstImgSrc(text(e.content))),
      publishedAt: toIso(text(e.published) || text(e.updated)),
    });
  }
  return out;
}

export { parser as xmlParser, text as xmlText, arr as xmlArr, attr as xmlAttr };
