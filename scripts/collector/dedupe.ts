import type { NewsItem } from '../../src/shared/types';
import { canonicalUrl, titleTokens } from './text';

const WINDOW_MS = 48 * 60 * 60 * 1000;
const SIMILARITY = 0.6;

/**
 * Mesma notícia? Três critérios, todos sobre palavras relevantes do título:
 * - Jaccard ≥ 0,6 entre veículos diferentes (títulos parecidos);
 * - Jaccard ≥ 0,85 no mesmo veículo (mesma matéria repetida em feeds diferentes);
 * - em até 24 h, 3+ palavras em comum cobrindo metade do título menor
 *   (ex.: "Bradesco escolhe Glüher… saída de Trabuco" × "Trabuco renuncia e Glüher assume… Bradesco").
 */
function sameStory(a: Set<string>, b: Set<string>, sameSource: boolean, hours: number) {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const jac = inter / (a.size + b.size - inter || 1);
  if (sameSource) return jac >= 0.85;
  if (jac >= SIMILARITY) return true;
  return hours <= 24 && inter >= 3 && inter / Math.min(a.size, b.size) >= 0.5;
}

/**
 * Remove duplicadas em duas etapas:
 * 1) URL canônica igual (sem utm_*, www, barra final);
 * 2) títulos muito parecidos (Jaccard ≥ 0,6 sobre palavras relevantes) publicados em até 48 h.
 * O item mais antigo fica; os demais viram "também em", preservando o crédito de cada fonte.
 */
export function dedupe(items: NewsItem[]): { items: NewsItem[]; removed: number } {
  const sorted = [...items].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  const byUrl = new Map<string, NewsItem>();
  const kept: { item: NewsItem; tokens: Set<string>; t: number }[] = [];
  let removed = 0;

  for (const it of sorted) {
    const cu = canonicalUrl(it.url);
    const sameUrl = byUrl.get(cu);
    if (sameUrl) {
      sameUrl.categories = [...new Set([...sameUrl.categories, ...it.categories])];
      removed++;
      continue;
    }
    const tokens = titleTokens(it.title);
    const t = Date.parse(it.publishedAt);
    let dup: (typeof kept)[number] | undefined;
    if (tokens.size >= 4) {
      for (let i = kept.length - 1; i >= 0; i--) {
        const k = kept[i];
        if (t - k.t > WINDOW_MS) break;
        if (sameStory(tokens, k.tokens, k.item.source === it.source, (t - k.t) / 3600_000)) { dup = k; break; }
      }
    }
    if (dup) {
      const base = dup.item;
      // se a versão guardada veio do Google Notícias e esta é do próprio veículo, troca pelo link direto
      if (base.via && !it.via) {
        const old = { source: base.source, url: base.url };
        Object.assign(base, { url: it.url, source: it.source, sourceId: it.sourceId, summary: it.summary || base.summary, image: it.image ?? base.image, via: undefined });
        base.alsoIn = [...(base.alsoIn ?? []), old];
        byUrl.set(canonicalUrl(it.url), base);
        removed++;
        continue;
      }
      base.categories = [...new Set([...base.categories, ...it.categories])];
      base.alsoIn = [...(base.alsoIn ?? []), { source: it.source, url: it.url }]
        .filter((x, i, a) => a.findIndex((y) => y.url === x.url) === i)
        .slice(0, 5);
      if (!base.image && it.image) base.image = it.image;
      byUrl.set(cu, base);
      removed++;
      continue;
    }
    byUrl.set(cu, it);
    kept.push({ item: it, tokens, t });
  }
  return { items: kept.map((k) => k.item), removed };
}
