/**
 * Imagem de capa para notícias cujo feed não traz foto.
 * Lê a tag pública og:image (ou twitter:image) da página da própria matéria, a mesma
 * imagem que redes sociais usam ao compartilhar o link. Cada URL é consultada uma única vez:
 * o resultado fica em cache, e há limite de páginas por execução.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { NewsItem } from '../../src/shared/types';
import { politeFetch } from './http';
import { decodeEntities } from './text';

const CACHE = '.cache/og-meta.json';
type Meta = { img?: string; desc?: string } | null;
const MAX_PER_RUN = 150;

let cache: Record<string, Meta> = {};
try { if (existsSync(CACHE)) cache = JSON.parse(readFileSync(CACHE, 'utf8')); } catch { cache = {}; }

function extractDesc(html: string): string | undefined {
  const head = html.slice(0, 300_000);
  const m = head.match(/<meta[^>]+(?:property|name)=["'](?:og:description|description)["'][^>]+content=["']([^"']{30,})["']/i) ?? head.match(/<meta[^>]+content=["']([^"']{30,})["'][^>]+(?:property|name)=["'](?:og:description|description)["']/i);
  return m ? decodeEntities(m[1]).replace(/\s+/g, ' ').trim().slice(0, 300) : undefined;
}

function extract(html: string, pageUrl: string): string | undefined {
  const head = html.slice(0, 300_000);
  const patterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
  ];
  for (const p of patterns) {
    const m = head.match(p);
    if (!m) continue;
    try {
      const u = new URL(decodeEntities(m[1].trim()), pageUrl);
      if (!/^https?:$/.test(u.protocol)) continue;
      // ignora logotipos/imagens genéricas do site
      if (/logo|default|placeholder|share-default|fallback/i.test(u.pathname)) continue;
      u.protocol = 'https:';
      return u.toString();
    } catch { /* URL inválida */ }
  }
  return undefined;
}

export async function enrichImages(items: NewsItem[]): Promise<{ found: number; tried: number }> {
  const todo = items.filter((i) => (!i.image || !i.summary) && !i.via && !(i.url in cache)).slice(0, MAX_PER_RUN);
  let found = 0;
  await Promise.all(
    todo.map(async (i) => {
      try {
        const r = await politeFetch(i.url, { accept: 'text/html' });
        cache[i.url] = r.status === 200 ? { img: extract(r.text, i.url), desc: extractDesc(r.text) } : null;
      } catch {
        cache[i.url] = null;
      }
      if (cache[i.url]?.img) found++;
    }),
  );
  for (const i of items) {
    const m = cache[i.url];
    if (!m) continue;
    if (!i.image && m.img) i.image = m.img;
    if (!i.summary && m.desc && m.desc.toLowerCase() !== i.title.toLowerCase()) i.summary = m.desc;
  }
  // mantém o cache enxuto (só URLs ainda presentes)
  const keep = new Set(items.map((i) => i.url));
  cache = Object.fromEntries(Object.entries(cache).filter(([u]) => keep.has(u)));
  mkdirSync('.cache', { recursive: true });
  writeFileSync(CACHE, JSON.stringify(cache));
  return { found, tried: todo.length };
}
