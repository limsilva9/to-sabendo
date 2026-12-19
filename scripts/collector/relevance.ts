/**
 * Relevância sem IA: regras transparentes por palavras-chave.
 * 1) Ocorrências policiais comuns (feminicídio, homicídio, acidente local...) só entram
 *    quando envolvem gente famosa ou viraram caso nacional (vários veículos noticiando).
 * 2) Fofoca/celebridades ganha prioridade quando cita famosos conhecidos.
 */
import type { NewsItem } from '../../src/shared/types';
import { normalize as normalizeText } from './text';
import { editoria } from './editoria';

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
const ROUTINE_CRIME = /\b(feminicidio|homicidio|latrocinio|estupr\w*|abuso sexual|esfaquead[oa]|a facadas|facada|baleado|baleada|a tiros|tiroteio|disparos|assassin\w*|matou|morta|morto|mortos|mortas|morre|morrem|morreu|morte de|corpo de|corpo e encontrado|cadaver|agride|agrediu|agredida|agressao|agressor|violencia domestica|espancad\w*|preso|presa|presos|prisao|prende|prendem|detido|detida|policia|policial|policiais|pm|delegado|delegacia|operacao policial|suspeit\w*|investigad\w*|investigacao|crime|crimes|criminos\w*|bandido\w*|assalto|assaltante\w*|roubo|furto|trafico|traficante\w*|drogas|apreensao|apreendid\w*|sequestr\w*|desaparecid\w*|acidente|capota|colisao|atropel\w*|afogad\w*|incendio|tragedia|vitima|vitimas|ferido|feridos|condenad\w*|reu|denunciad\w*|golpista\w*|estelionat\w*)\b/;

/** Matérias de dados/políticas públicas sobre o tema continuam valendo */
const POLICY = /\b(lei|projeto de lei|stf|stj|pesquisa|levantamento|dados|indice|taxa|registram|registra queda|recorde|anuario|estatistica|ranking)\b/;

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

/** Conteúdo sem valor jornalístico para o app: loterias, horóscopo, ofertas e listas de compras, podcasts. */
const JUNK = /\b(loteria\w*|mega-sena|mega da virada|quina|lotofacil|lotomania|timemania|dupla sena|dia de sorte|super sete|\+milionaria|resultado do concurso|concurso \d{3,}|horoscopo|signo\w*|previsao para os signos|tarot|simpatia\w*|cupom|cupons|desconto\w*|menor preco|em ate 10x|oferta\w*|promocao|black friday|cashback|melhor \w+( \w+)? (em|de) 20\d\d|\d+ modelos|vale a pena comprar|rapaduracast|podcast|ao vivo:|assista ao vivo|veja o video|video:|previsao do tempo|como fica o tempo|tempo hoje|clima hoje)\b/;

/** Quem fala com autoridade política/nacional: casos que envolvem essas figuras não são "ocorrência local". */
const NATIONAL_FIGURES = /\b(ex-presidente|presidente da republica|ministr[oa]|deputad[oa]|senador[a]?|governador[a]?|bolsonaro|lula|stf|pf|policia federal|congresso|banco|empresa|executivo|ceo|bilionario)\b/;

/** g1 regional: g1.globo.com/<uf>/<regiao>/... é noticiário local */
const LOCAL_URL = /g1\.globo\.com\/[a-z]{2}\/[a-z-]+\//;

/** Via Google Notícias, só veículos nacionais ou especializados conhecidos (evita sites locais e de baixa qualidade). */
const TRUSTED_AGG = /^(g1|ge|gshow|globo|o globo|extra|valor|valor econ\w*|folha|folha de s\.paulo|estadao|estad[aã]o|uol|splash|terra|r7|band|bandnews|sbt news|cnn brasil|metropoles|metr[oó]poles|exame|infomoney|money times|veja|epoca|isto[eé]|cartacapital|poder360|correio braziliense|estado de minas|o tempo|zero hora|gzh|gaucha|nexo|bbc|bbc news brasil|dw|rfi|euronews|agencia brasil|jovem pan|cnn|forbes|forbes brasil|bloomberg linea|neofeed|seu dinheiro|e-investidor|bp money|quem|contigo|ofuxico|hugo gloss|purepeople|noticias da tv|not[ií]cias da tv|natelinha|tv foco|observatorio da tv|popline|rolling stone|rolling stone brasil|omelete|adorocinema|cinepop|pipoca moderna|cinema com rapadura|tecmundo|tecnoblog|canaltech|olhar digital|mundo conectado|tudocelular|the enemy|ign brasil|meio & mensagem|b9|capricho|marie claire|vogue|glamour|elle|claudia|caras|ana maria|revista monet|galileu|superinteressante|nat geo|national geographic brasil|terra diversao|ego|f5|leo dias)$/i;

export function relevanceFilter(items: NewsItem[], fame: (t: string) => number) {
  let droppedCrime = 0, droppedSocial = 0, droppedJunk = 0, droppedLocal = 0;
  const kept = items.filter((i) => {
    if (i.via && NOT_NEWS.test(i.source.trim())) { droppedSocial++; return false; }
    if (i.via && !TRUSTED_AGG.test(normalizeText(i.source).replace(/\s+/g, ' ').trim()) && !TRUSTED_AGG.test(i.source.trim())) { droppedLocal++; return false; }
    const t = normalizeText(i.title);
    if (JUNK.test(t)) { droppedJunk++; return false; }
    const famous = fame(i.title) > 0;
    if ((LOCAL_URL.test(i.url) || editoria(i.url).local) && !famous && (i.alsoIn?.length ?? 0) < 3) { droppedLocal++; return false; }
    if (ROUTINE_CRIME.test(t)) {
      const national = famous || FAME_WORDS.test(t) || NATIONAL_FIGURES.test(t);
      const bigCase = (i.alsoIn?.length ?? 0) >= 3;
      if (!national && !bigCase && !POLICY.test(t)) { droppedCrime++; return false; }
    }
    return true;
  });
  return { kept, droppedCrime, droppedSocial, droppedJunk, droppedLocal };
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
