import { CATEGORIES } from '../../src/shared/categories';
import { normalize } from './text';

const RULES = CATEGORIES.filter((c) => c.keywords?.length).map((c) => ({
  slug: c.slug,
  soft: c.group !== 'info',
  // palavras inteiras, comparadas com o título normalizado e acolchoado com espaços
  keys: c.keywords!.map((k) => ` ${normalize(k)} `),
}));

const HARD = new Set(['economia', 'investimentos', 'negocios', 'politica', 'mundo']);

/**
 * Categorias = as do feed + as detectadas por palavra-chave NO TÍTULO
 * (o título é mais preciso que o resumo e evita falsos positivos).
 * Classificação 100% determinística, sem IA.
 */
export function classify(title: string, feedCategories: string[]): string[] {
  const t = ` ${normalize(title)} `;
  const found = new Set(feedCategories);
  // feeds de notícia "dura" não recebem categorias de entretenimento/internet por palavra-chave
  // (evita, p.ex., "à Fazenda" do Ministério da Fazenda virar reality show)
  const hardNews = feedCategories.some((c) => HARD.has(c));
  for (const r of RULES) {
    if (r.soft && hardNews) continue;
    if (r.keys.some((k) => t.includes(k))) found.add(r.slug);
  }
  return [...found];
}
