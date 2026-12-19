// Testa todas as fontes configuradas e imprime status, nº de itens e data mais recente.
import { FEEDS } from './feeds';
import { politeFetch } from './http';
import { parseFeed } from './rss';

const rows = await Promise.all(FEEDS.map(async (f) => {
  try {
    const r = await politeFetch(f.url);
    const items = r.status === 200 ? parseFeed(r.text) : [];
    const newest = items.map((i) => i.publishedAt).filter(Boolean).sort().at(-1) ?? '-';
    return { ok: r.status === 200 && items.length > 0, line: `${r.status}\t${items.length}\t${newest.slice(0, 16)}\t${f.name}` };
  } catch (e) {
    return { ok: false, line: `ERR\t0\t-\t${f.name} (${(e as Error).message})` };
  }
}));
for (const r of rows) console.log((r.ok ? '✔ ' : '✖ ') + r.line);
console.log(`\n${rows.filter((r) => r.ok).length}/${rows.length} fontes OK`);
