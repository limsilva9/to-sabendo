/**
 * Relevância sem IA: regras transparentes por palavras-chave.
 * 1) Ocorrências policiais comuns (feminicídio, homicídio, acidente local...) só entram
 *    quando envolvem gente famosa ou viraram caso nacional (vários veículos noticiando).
 * 2) Fofoca/celebridades ganha prioridade quando cita famosos conhecidos.
 */
import type { NewsItem } from '../../src/shared/types';
import { normalize as normalizeText } from './text';

/** Famosos que costumam pautar as páginas de fofoca. A lista é complementada a cada hora com os termos em alta (Google Trends e Wikipédia). */
export const FAMOUS = [
  'anitta', 'virginia', 'ze felipe', 'neymar', 'bruna marquezine', 'marina ruy barbosa', 'ludmilla', 'luisa sonza', 'pabllo vittar',
  'gusttavo lima', 'wesley safadao', 'ana castela', 'simone mendes', 'maiara', 'maraisa', 'xuxa', 'ivete sangalo', 'claudia leitte',
  'gkay', 'whindersson', 'carlinhos maia', 'juliette', 'gil do vigor', 'tadeu schmidt', 'boninho', 'ana maria braga', 'faustao',
  'luciano huck', 'angelica', 'sabrina sato', 'deolane', 'mc daniel', 'mel maia', 'larissa manoela', 'jade picon', 'davi brito',
  'pedro sampaio', 'lexa', 'mc guime', 'belo', 'gracyanne', 'rafa kalimann', 'boca rosa', 'casimiro', 'felipe neto', 'luccas neto',
  'gabriel medina', 'vini jr', 'vinicius junior', 'ronaldo', 'romario', 'marcos mion', 'eliana', 'patricia abravanel', 'rodrigo faro',
  'gloria pires', 'fatima bernardes', 'william bonner', 'leo dias', 'nelson rubens', 'sonia abrao', 'ratinho', 'datena', 'leonardo',
  'zeze di camargo', 'luan santana', 'joao gomes', 'mari fernandez', 'iza', 'thiaguinho', 'gaby amarantos', 'joelma', 'manu gavassi',
  'bianca andrade', 'viih tube', 'eliezer', 'yasmin brunet', 'andressa urach', 'mc mirella', 'dynho', 'mc ryan', 'oruam', 'ze vaqueiro',
  'jorge e mateus', 'zeca pagodinho', 'richarlison', 'carlos alberto de nobrega', 'henrique e juliano', 'roberto carlos', 'alok', 'matue', 'l7nnon', 'mc cabelinho', 'poze', 'grazi massafera', 'paolla oliveira', 'giovanna ewbank', 'bruno gagliasso', 'tata werneck', 'rafael portugal',
  'taylor swift', 'beyonce', 'shakira', 'rihanna', 'kardashian', 'justin bieber', 'selena gomez', 'lady gaga', 'bad bunny',
  'sabrina carpenter', 'zendaya', 'gisele bundchen', 'cristiano ronaldo', 'messi', 'dua lipa', 'billie eilish', 'diddy', 'kanye',
];

const FAME_WORDS = /\b(ator|atriz|cantor|cantora|influenciador|influenciadora|influencer|apresentador|apresentadora|ex-bbb|bbb|brother|sister|peao|peoa|jogador|jogadora|famos[oa]s?|celebridade|rapper|funkeiro|funkeira|sertanejo|youtuber|tiktoker|humorista|modelo|ex-?(marido|mulher|namorad[oa]) de|filh[oa] de|deputad[oa]|senador|senadora|ministro|ministra|governador|prefeito|presidente)\b/;

/** Ocorrência policial/tragédia "de rotina" */
const ROUTINE_CRIME = /\b(feminicidio|homicidio|latrocinio|estupro|esfaquead[oa]|a facadas|baleado|baleada|morto a tiros|morta a tiros|tiroteio|assassinad[oa]|assassina|matou|mata (a|o|ex|mulher|companheira)|encontrad[oa] mort[oa]|corpo (de|e) encontrado|agride|agrediu|agressao|violencia domestica|preso por|presa por|preso suspeito|suspeito de matar|acidente (entre|com|na|no|deixa)|capota|colisao|atropelad[oa]|afogad[oa]|morre apos|morrem apos|deixa (um )?morto|deixa mortos)\b/;

/** Matérias de dados/políticas públicas sobre o tema continuam valendo */
const POLICY = /\b(lei|projeto de lei|stf|stj|congresso|camara|senado|pesquisa|levantamento|ministerio|dados|indice|taxa|queda|aumento|recorde|aponta|governo)\b/;

/** Fontes que não são veículos jornalísticos (podem aparecer via Google Notícias) */
const NOT_NEWS = /^(facebook|instagram|youtube|tiktok|x|twitter|threads|kwai|linkedin|reddit)(\.com)?$/i;

export function buildFameMatcher(extraTerms: string[]) {
  const dyn = extraTerms.map((t) => normalizeText(t)).filter((t) => t.length >= 5 && t.split(' ').length <= 4);
  const names = [...new Set([...FAMOUS, ...dyn])];
  return (title: string) => {
    const t = ` ${normalizeText(title)} `;
    return names.filter((n) => t.includes(` ${n} `) || t.includes(` ${n}:`) || t.includes(` ${n},`)).length;
  };
}

export function relevanceFilter(items: NewsItem[], fame: (t: string) => number) {
  let droppedCrime = 0, droppedSocial = 0;
  const kept = items.filter((i) => {
    if (i.via && NOT_NEWS.test(i.source.trim())) { droppedSocial++; return false; }
    const t = normalizeText(i.title);
    if (ROUTINE_CRIME.test(t)) {
      const famous = fame(i.title) > 0 || FAME_WORDS.test(t);
      const bigCase = (i.alsoIn?.length ?? 0) >= 2;
      if (!famous && !bigCase && !POLICY.test(t)) { droppedCrime++; return false; }
    }
    return true;
  });
  return { kept, droppedCrime, droppedSocial };
}

/** "Celebridades e Fofocas" fica só com quem é conhecido: sem famoso citado, a notícia sai da categoria (continua no feed geral). */
export function tightenGossip(items: NewsItem[], fame: (t: string) => number) {
  let untagged = 0;
  for (const i of items) {
    if (!i.categories.includes('celebridades')) continue;
    const t = normalizeText(i.title);
    if (fame(i.title) > 0 || FAME_WORDS.test(t) || (i.alsoIn?.length ?? 0) >= 2) continue;
    i.categories = i.categories.filter((c) => c !== 'celebridades');
    if (!i.categories.length) i.categories = ['cultura'];
    untagged++;
  }
  return untagged;
}
