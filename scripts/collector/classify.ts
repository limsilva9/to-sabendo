/**
 * Classificação ESTRITA por tema, sem IA.
 *
 * Uma notícia só entra num tema quando o assunto aparece no texto:
 *   palavra-chave no título = 2 pontos · no resumo = 1 ponto · feed dedicado ao tema = 1 ponto.
 * Precisa de 2 pontos. Ou seja: o feed sozinho não basta ("loteria" publicada por um site de
 * tecnologia não vira Tecnologia). Cada tema também tem termos que o excluem ("Série B" não é série).
 * Brasil e Mundo são abrangência geográfica e vêm do feed.
 */
import { CATEGORIES } from '../../src/shared/categories';
import { normalize } from './text';

type Rule = { inc: string[]; exc?: string[] };

const SPORTS = ['futebol', 'campeonato', 'brasileirao', 'libertadores', 'sul-americana', 'serie a', 'serie b', 'serie c', 'serie d', 'clube', 'tecnico', 'zagueiro', 'atacante', 'gol', 'gols', 'cbf', 'fifa', 'nba', 'jogo', 'jogos', 'partida', 'rodada'];

/** Termos por tema (sem acento, minúsculas). `*` no fim = qualquer terminação. */
const TOPICS: Record<string, Rule> = {
  economia: {
    inc: ['economia', 'economic*', 'inflac*', 'ipca', 'igp-m', 'selic', 'pib', 'copom', 'banco central', 'bc', 'juros', 'dolar', 'cambio', 'haddad', 'ministerio da fazenda', 'tesouro nacional', 'divida publica', 'arcabouco', 'orcamento', 'deficit', 'superavit', 'imposto*', 'tribut*', 'receita federal', 'imposto de renda', 'cbs', 'ibs', 'iof', 'recessao', 'desemprego', 'caged', 'salario minimo', 'credito', 'endividamento', 'inadimplencia', 'pix', 'fed', 'bce', 'petroleo', 'commodit*', 'exportac*', 'importac*', 'tarifa*', 'tarifac*', 'balanca comercial', 'combustive*', 'gasolina', 'diesel', 'conta de luz', 'consumidor*', 'varejo', 'industria', 'agronegocio', 'safra', 'fmi', 'bndes', 'febraban', 'bancos', 'banco do brasil', 'caixa economica', 'inss', 'aposentadoria do inss', 'aposentados', 'previdencia', 'bolsa familia', 'fgts', '13o salario', 'decimo terceiro', 'mercado financeiro', 'preco', 'precos', 'custo de vida', 'aluguel', 'financiamento', 'banco*', 'lucro', 'prejuizo', 'investimento*'],
    exc: ['a fazenda', 'reality', ...SPORTS],
  },
  investimentos: {
    inc: ['ibovespa', 'bolsa de valores', 'bolsa', 'b3', 'acoes', 'dividend*', 'jcp', 'proventos', 'tesouro direto', 'renda fixa', 'renda variavel', 'cdb', 'lci', 'lca', 'fii', 'fiis', 'fundos imobiliarios', 'fundo imobiliario', 'etf', 'etfs', 'bitcoin', 'cripto*', 'ethereum', 'investidor*', 'investimento*', 'carteira recomendada', 'rentabilidade', 'poupanca', 'ipo', 'small caps', 'wall street', 'nasdaq', 's p 500', 'dow jones', 'corretora*', 'valuation', 'recompra de acoes'],
    exc: ['a fazenda', ...SPORTS],
  },
  'tecnologia-ia': {
    exc: SPORTS,
    inc: ['inteligencia artificial', 'ia', 'ias', 'chatgpt', 'openai', 'gemini', 'claude', 'anthropic', 'copilot', 'llm', 'chatbot*', 'deepseek', 'grok', 'xai', 'nvidia', 'chip', 'chips', 'semicondutor*', 'data center*', 'big tech*', 'apple', 'iphone', 'ipad', 'macbook', 'google', 'android', 'samsung', 'galaxy', 'microsoft', 'windows', 'whatsapp', 'zuckerberg', 'meta ai', 'hbo max', 'instagram', 'tiktok', 'youtube', 'spotify', 'elon musk', 'tesla', 'aplicativo*', 'app', 'apps', 'smartphone*', 'celular*', 'software', 'hacker*', 'ciberataque*', 'ciberseguranca', 'vazamento de dados', 'dados vazados', '5g', 'robo', 'robos', 'robotica', 'automacao', 'quantic*', 'algoritmo*', 'videogame*', 'game', 'games', 'playstation', 'ps5', 'ps6', 'xbox', 'nintendo', 'console*', 'tecnologia*', 'tech', 'startup*', 'deepfake*', 'realidade virtual', 'oculos inteligente*', 'carro eletrico', 'carros eletricos'],
  },
  'cinema-series': {
    inc: ['filme', 'filmes', 'cinema*', 'serie', 'series', 'minisserie', 'netflix', 'hbo', 'disney+', 'prime video', 'globoplay', 'apple tv', 'paramount+', 'streaming', 'bilheteria', 'trailer', 'teaser', 'estreia*', 'estrear', 'temporada', 'oscar', 'globo de ouro', 'emmy', 'cannes', 'sundance', 'diretor', 'diretora', 'roteir*', 'elenco', 'marvel', 'dc studios', 'pixar', 'dreamworks', 'animacao', 'novela', 'novelas', 'remake', 'sequencia', 'franquia', 'spin-off', 'protagonista', 'longa-metragem', 'documentario', 'sitcom', 'k-drama', 'dorama*', 'anime'],
    exc: [...SPORTS, 'serie de', 'uma serie', 'loteria', 'publicidade', 'campanha publicitaria', 'e-commerce'],
  },
  politica: {
    inc: ['congresso', 'senado', 'camara dos deputados', 'stf', 'stj', 'tse', 'planalto', 'eleic*', 'ministro', 'ministra', 'deputado*', 'senador*', 'lula', 'bolsonaro', 'governo federal', 'partido*', 'pec', 'projeto de lei', 'cpi', 'impeachment', 'presidente da republica', 'governador*', 'prefeito*', 'vereador*', 'trump', 'casa branca', 'alcolumbre', 'motta', 'moraes', 'gilmar mendes', 'dino', 'tarcisio', 'michelle', 'boulos'],
    exc: ['a fazenda', 'bbb'],
  },
  carreira: { inc: ['concurso*', 'emprego*', 'vagas', 'salario*', 'mercado de trabalho', 'home office', 'trabalho remoto', 'clt', 'demiss*', 'layoff*', 'carreira*', 'curriculo', 'linkedin', 'estagio', 'trainee', 'entrevista de emprego', 'profissoes', 'profissao', 'escala 6x1', 'jornada de trabalho', 'trabalhadores'] },
  negocios: { inc: ['startup*', 'empresa*', 'fusao', 'aquisicao', 'compra de', 'varejo', 'faturamento', 'empreendedor*', 'ceo', 'presidente executivo', 'conselho de administracao', 'marca', 'marcas', 'franquia*', 'fabrica', 'investimento de r', 'expansao', 'recuperacao judicial', 'falencia', 'lojas', 'mercado'], exc: SPORTS },
  saude: { inc: ['saude', 'vacina*', 'doenca*', 'sus', 'bem-estar', 'sono', 'ansiedade', 'depressao', 'dieta', 'cancer', 'diabetes', 'hospital*', 'medic*', 'tratamento', 'anvisa', 'virus', 'dengue', 'gripe', 'covid', 'exercicio*', 'alimentacao', 'obesidade', 'ozempic', 'mounjaro', 'saude mental', 'remedio*', 'cirurgia'] },
  'ciencia-espaco': { inc: ['nasa', 'cientista*', 'pesquisador*', 'estudo', 'telescopio', 'planeta*', 'asteroide*', 'espac*', 'astronom*', 'galaxia', 'universo', 'lua', 'marte', 'spacex', 'foguete*', 'satelite*', 'descoberta', 'fossil', 'fosseis', 'dinossauro*', 'genetic*', 'dna', 'fisica', 'quimica', 'arqueolog*'] },
  'meio-ambiente': { inc: ['desmatamento', 'clima', 'climatic*', 'aquecimento global', 'amazonia', 'queimada*', 'cop30', 'cop31', 'emissoes', 'sustentab*', 'meio ambiente', 'ambiental', 'seca', 'enchente*', 'onda de calor', 'el nino', 'la nina', 'poluicao', 'reciclagem', 'energia solar', 'energia renovavel', 'biodiversidade', 'oceano*', 'animais', 'especie*'] },
  celebridades: { inc: ['famosa', 'famoso', 'famosos', 'atriz', 'ator', 'cantora', 'cantor', 'namoro', 'namorad*', 'casamento', 'separacao', 'divorcio', 'gravida', 'gravidez', 'filho', 'filha', 'ex-marido', 'ex-mulher', 'apresentador*', 'celebridade*', 'fofoca*', 'affair', 'romance', 'mansao', 'aniversario'] },
  influenciadores: { inc: ['influenciador*', 'influencer*', 'youtuber*', 'tiktoker*', 'streamer*', 'criador de conteudo', 'criadora de conteudo', 'seguidores', 'publi'] },
  'reality-shows': { inc: ['bbb', 'bbb27', 'bbb 27', 'big brother', 'a fazenda', 'reality*', 'estrela da casa', 'paredao', 'ilhados', 'casamento as cegas', 'masterchef', 'the voice', 'brother', 'sister', 'peao', 'peoa', 'eliminad*', 'confinamento', 'de ferias com o ex', 'power couple', 'ilha record'] },
  musica: { inc: ['album', 'single', 'show', 'shows', 'turne', 'festival', 'lollapalooza', 'rock in rio', 'the town', 'grammy', 'clipe', 'musica*', 'cancao', 'hit', 'spotify', 'cantor*', 'banda', 'funk', 'sertanejo', 'pagode', 'rap', 'trap', 'pop', 'mc', 'dj', 'feat', 'lancamento musical', 'playlist', 'parada*', 'billboard'], exc: ['show de horrores', ...SPORTS] },
  esportes: { inc: ['futebol', 'brasileirao', 'libertadores', 'selecao', 'copa do mundo', 'nba', 'formula 1', 'f1', 'olimpiada*', 'volei', 'tenis', 'basquete', 'ufc', 'mma', 'atletico', 'flamengo', 'palmeiras', 'corinthians', 'sao paulo fc', 'santos', 'vasco', 'botafogo', 'fluminense', 'gremio', 'internacional', 'cruzeiro', 'neymar', 'vini jr', 'ancelotti', 'cbf', 'fifa', 'serie a', 'serie b', 'campeonato*', 'jogador*', 'tecnico', 'gol', 'gols', 'tecnico', 'skate', 'surfe', 'premier league', 'champions', 'rebaixad*', 'luta', 'lutador*', 'fight', 'triatlo', 'ciclismo', 'maratona', 'medina', 'esporte*', 'copa'] },
  'moda-beleza': { inc: ['moda', 'beleza', 'maquiagem', 'skincare', 'look', 'looks', 'desfile', 'tendencia de moda', 'cabelo', 'unhas', 'perfume*', 'estilista', 'grife', 'roupa*', 'vestido', 'semana de moda', 'met gala', 'cosmetic*'] },
  'lifestyle-viagens': { inc: ['aprenda', 'passo a passo', 'como fazer', 'dicas', 'habitos', 'verao', 'viagem', 'viagens', 'turismo', 'turista*', 'destino*', 'hotel', 'hoteis', 'ferias', 'gastronomia', 'receita*', 'restaurante*', 'decoracao', 'pet', 'pets', 'cachorro*', 'gato', 'gatos', 'praia*', 'cruzeiro*', 'roteiro de viagem', 'passagens aereas', 'aeroporto', 'voos', 'bem viver', 'estilo de vida', 'chef'], exc: SPORTS },
  trends: { inc: ['trend', 'trends', 'trend do tiktok', 'desafio viral', 'dancinha', 'viralizou no tiktok', 'bombando nas redes', 'tendencia nas redes', 'challenge', 'virou trend'] },
  memes: { inc: ['meme', 'memes', 'viralizou', 'viraliza', 'viralizar', 'piada', 'zoeira', 'web nao perdoa', 'internautas brincam'] },
  polemicas: { inc: ['polemica', 'polemicas', 'internautas', 'web reage', 'detona', 'alfineta', 'treta', 'criticas nas redes', 'repercute nas redes', 'revolta nas redes', 'haters', 'cancelad*', 'cancelamento', 'climao', 'rebate', 'dispara contra', 'expoe'] },
  'produtos-virais': { inc: ['produto viral', 'viral no tiktok', 'febre nas redes', 'esgotou', 'esgotado', 'esgotam', 'mais vendido', 'tiktok shop', 'achadinho*', 'virou febre', 'sucesso de vendas', 'fila'] },
  cultura: { inc: ['curiosidade*', 'exposicao', 'museu*', 'livro*', 'literatura', 'teatro', 'arte', 'artista*', 'historia', 'patrimonio', 'cultura', 'cultural', 'tradicao', 'natal', 'ano novo', 'reveillon', 'carnaval', 'festa*', 'voce sabia', 'por que'] },
  girias: { inc: ['giria', 'girias', 'expressao', 'o que significa', 'significado de', 'palavra do ano', 'dicionario', 'que quer dizer', 'termo viral', 'novo termo'] },
};

// "soft" = entretenimento/internet: não é atribuído por palavra-chave a notícias de feeds de economia/política
const SOFT = new Set(CATEGORIES.filter((c) => c.group !== 'info').map((c) => c.slug));
const HARD = new Set(['economia', 'investimentos', 'negocios', 'politica', 'mundo']);
const GEO = new Set(['brasil', 'mundo', 'trending-topics']);
// temas "de serviço/notícia dura": para quem vem de feed de entretenimento, exigem o termo no título E no resumo
const SERIOUS = new Set(['economia', 'investimentos', 'politica', 'negocios', 'carreira', 'tecnologia-ia', 'ciencia-espaco', 'saude']);
// Brasil/Mundo é o noticiário geral: receitas, fofoca, esporte e afins ficam só nas suas próprias categorias
const NOT_GENERAL = new Set(['lifestyle-viagens', 'moda-beleza', 'celebridades', 'esportes', 'reality-shows', 'musica', 'cinema-series', 'influenciadores', 'trends', 'memes', 'produtos-virais', 'girias']);

function toRegex(words: string[]): RegExp {
  const alts = words.map((w) => {
    const star = w.endsWith('*');
    const base = normalize(star ? w.slice(0, -1) : w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return star ? `${base}[a-z0-9]*` : base;
  });
  return new RegExp(`(?:^|\\s)(?:${alts.join('|')})(?=\\s|$)`);
}

const COMPILED = Object.entries(TOPICS).map(([slug, r]) => ({ slug, inc: toRegex(r.inc), exc: r.exc?.length ? toRegex(r.exc) : null }));
// ticker da B3 no título, ex.: "BBSE3", "PETR4", "MXRF11"
const TICKER = /\b[A-Z]{4}(3|4|5|6|11)\b/;

export function classify(title: string, feedCategories: string[], summary = ''): string[] {
  const t = normalize(title);
  const s = normalize(summary);
  const found = new Set(feedCategories.filter((c) => GEO.has(c)));
  const hardNews = feedCategories.some((c) => HARD.has(c));
  const topical = feedCategories.filter((c) => !GEO.has(c));
  const entertainmentFeed = topical.length > 0 && topical.every((c) => SOFT.has(c));
  const sportsFeed = feedCategories.includes('esportes');
  for (const r of COMPILED) {
    if (r.exc && r.exc.test(t)) continue;
    if (SOFT.has(r.slug) && hardNews && !feedCategories.includes(r.slug)) continue;
    let score = 0;
    if (r.inc.test(t)) score += 2;
    if (s && r.inc.test(s)) score += 1;
    if (feedCategories.includes(r.slug)) score += 1;
    if (r.slug === 'investimentos' && TICKER.test(title)) score += 2;
    if (sportsFeed && r.slug === 'esportes') { found.add('esportes'); continue; }
    if (sportsFeed && ['cinema-series', 'tecnologia-ia', 'musica', 'economia', 'negocios'].includes(r.slug)) continue;
    const need = entertainmentFeed && SERIOUS.has(r.slug) ? 3 : 2;
    if (score >= need) found.add(r.slug);
  }
  if ([...found].some((c) => NOT_GENERAL.has(c)) && ![...found].some((c) => SERIOUS.has(c) || c === 'meio-ambiente')) {
    found.delete('brasil');
    found.delete('mundo');
  }
  return [...found];
}

// =====================================================================
// Classificação v2: editoria + Naive Bayes + palavras + regras de contexto
// =====================================================================
const MUSIC_ACTIVITY = toRegex(['album', 'single', 'clipe', 'show', 'shows', 'turne', 'festival', 'musica*', 'cancao', 'faixa', 'feat', 'parada*', 'billboard', 'grammy', 'lollapalooza', 'rock in rio', 'the town', 'hit', 'lanca', 'lancamento', 'ep', 'spotify', 'streams', 'audiencia musical', 'dj', 'set', 'palco', 'cantar', 'canta', 'cantou', 'gravacao', 'estudio']);
const PERSONAL_LIFE = toRegex(['mae', 'pai', 'filho', 'filha', 'filhos', 'esposa', 'marido', 'namorada', 'namorado', 'casamento', 'divorcio', 'mansao', 'aniversario', 'arvore de natal', 'ferias', 'dormir', 'dorme', 'gravida', 'bebe', 'familia', 'irma', 'irmao', 'romance', 'ex-mulher', 'ex-marido', 'look', 'festa']);
const TECH_STRONG = toRegex(['inteligencia artificial', 'ia', 'chatgpt', 'openai', 'gemini', 'chip', 'chips', 'nvidia', 'app', 'aplicativo*', 'software', 'smartphone*', 'iphone', 'android', 'data center*', 'algoritmo*', 'robo', 'robos', 'tecnologia*', 'startup*', 'ciberataque*', 'hacker*', 'dados', 'plataforma', 'lancamento', 'recurso', 'atualizacao', 'games', 'game', 'console*', 'xbox', 'playstation', 'nintendo']);
const LABOR = toRegex(['emprego*', 'vagas', 'salario*', 'mercado de trabalho', 'clt', 'demiss*', 'layoff*', 'concurso*', 'home office', 'trabalho remoto', 'estagio', 'trainee', 'curriculo', 'linkedin', 'escala 6x1', 'jornada', 'trabalhadores', 'profiss*', 'recrutamento', 'contratac*']);
const HOMAGE = toRegex(['homenagem', 'homenageia', 'homenageado', 'homenageada', 'anos de carreira', 'trajetoria', 'selo', 'premio pelo conjunto', 'legado', 'despedida', 'aposenta dos palcos']);
const HOME_CONTEXT = toRegex(['mansao', 'casa de', 'apartamento', 'sala de cinema', 'cinema em casa', 'cinema particular', 'poltronas', 'm2', 'metros quadrados', 'imovel', 'cobertura']);
const FILM_STRONG = toRegex(['filme', 'filmes', 'serie', 'series', 'estreia*', 'bilheteria', 'trailer', 'elenco', 'diretor', 'diretora', 'temporada', 'oscar', 'netflix', 'streaming', 'novela', 'novelas', 'minisserie', 'documentario', 'roteir*']);
const HOME_TIPS = toRegex(['limpeza', 'limpar', 'faxina', 'mancha*', 'truque*', 'dicas', 'dica', 'receita*', 'cozinha', 'geladeira', 'organizar', 'organizacao da casa', 'passo a passo', 'como fazer', 'aprenda', 'casa limpa', 'banheiro', 'roupa*', 'lavar', 'jardim', 'plantas']);

const HARD_TOPICS = new Set(['politica', 'economia', 'investimentos', 'negocios', 'saude', 'meio-ambiente', 'ciencia-espaco', 'carreira', 'tecnologia-ia']);
const SOFT_TOPICS = new Set(['celebridades', 'reality-shows', 'influenciadores', 'polemicas', 'memes', 'trends', 'produtos-virais', 'girias', 'moda-beleza', 'lifestyle-viagens', 'musica', 'cinema-series', 'cultura', 'esportes']);

export interface Decision { primary: string; secondary?: string; categories: string[]; confidence: number }

export function decide(input: {
  title: string; summary: string; feedCategories: string[]; editoriaCat?: string; nb: Record<string, number>; scope: 'br' | 'mundo'; local?: boolean;
}): Decision {
  const { title, summary, feedCategories, editoriaCat, nb, scope } = input;
  const t = normalize(title);
  const s = normalize(summary);
  const both = `${t} ${s}`;
  const score: Record<string, number> = {};
  const geoFeed = feedCategories.filter((c) => GEO.has(c));
  const topical = feedCategories.filter((c) => !GEO.has(c));
  const entertainmentFeed = topical.length > 0 && topical.every((c) => SOFT.has(c));

  for (const r of COMPILED) {
    if (r.exc && r.exc.test(t)) { score[r.slug] = -99; continue; }
    let v = 0;
    if (r.inc.test(t)) v += 2;
    if (s && r.inc.test(s)) v += 1;
    if (feedCategories.includes(r.slug)) v += 1;
    if (r.slug === 'investimentos' && TICKER.test(title)) v += 2;
    if (entertainmentFeed && SERIOUS.has(r.slug) && v < 3) v = Math.min(v, 1);
    score[r.slug] = v;
  }
  if (editoriaCat && score[editoriaCat] !== -99) score[editoriaCat] = (score[editoriaCat] ?? 0) + 4;
  // o Naive Bayes reforça, mas não cria sozinho um tema sem nenhuma evidência no texto ou na editoria
  for (const [c, p] of Object.entries(nb)) if (p > 0.35 && (score[c] ?? 0) > 0) score[c] += 3 * p;

  // --- regras de contexto ---
  // Música só com atividade musical (vida pessoal de cantora é Celebridades)
  if (editoriaCat !== 'musica' && !MUSIC_ACTIVITY.test(t) && !(MUSIC_ACTIVITY.test(s) && score.musica >= 3)) score.musica = Math.min(score.musica ?? 0, 0.5);
  // Tecnologia: vida pessoal/família de empresário sem assunto técnico não é Tecnologia
  if (PERSONAL_LIFE.test(t) && !TECH_STRONG.test(t.replace(/elon musk|zuckerberg|bill gates|jeff bezos/g, ''))) {
    score['tecnologia-ia'] = Math.min(score['tecnologia-ia'] ?? 0, 0.5);
    score.celebridades = (score.celebridades ?? 0) + 2;
  }
  // Carreira = mercado de trabalho; homenagem a artista não é Carreira
  if (!LABOR.test(both) || HOMAGE.test(t) || entertainmentFeed) score.carreira = Math.min(score.carreira ?? 0, editoriaCat === 'carreira' ? 3 : 0.5);
  if (HOMAGE.test(t)) score.cultura = (score.cultura ?? 0) + 1.5;
  // Cinema/Séries: casa com sala de cinema não é Cinema
  if (HOME_CONTEXT.test(t) && !FILM_STRONG.test(t.replace(/sala de cinema|cinema em casa|cinema particular/g, ''))) {
    score['cinema-series'] = Math.min(score['cinema-series'] ?? 0, 0.5);
    score.celebridades = (score.celebridades ?? 0) + 1;
    score['lifestyle-viagens'] = (score['lifestyle-viagens'] ?? 0) + 1;
  }
  // Dicas de casa/receitas vão para Lifestyle
  if (HOME_TIPS.test(t)) score['lifestyle-viagens'] = (score['lifestyle-viagens'] ?? 0) + 2.5;
  // feed de esporte
  if (feedCategories.includes('esportes')) score.esportes = (score.esportes ?? 0) + 3;

  const ranked = Object.entries(score).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1]);
  const geo = scope === 'mundo' || geoFeed.includes('mundo') || editoriaCat === 'mundo' ? 'mundo' : 'brasil';
  let primary = ranked[0]?.[0];
  const confidence = ranked[0]?.[1] ?? 0;
  // sem tema: feeds especializados ficam no próprio tema; os gerais, em Brasil/Mundo
  if (!primary) primary = topical.find((x) => !HARD_TOPICS.has(x) || !entertainmentFeed) ?? geo;
  let secondary: string | undefined;
  const second = ranked[1];
  // secundária só se for quase tão forte e de natureza compatível
  if (second && second[1] >= 3 && second[1] >= 0.8 * confidence) {
    const mixesSoftHard = (SOFT_TOPICS.has(primary) && HARD_TOPICS.has(second[0])) || (HARD_TOPICS.has(primary) && SOFT_TOPICS.has(second[0]));
    if (!mixesSoftHard || second[1] >= confidence) secondary = second[0];
  }
  const cats = [primary];
  if (secondary && secondary !== primary) cats.push(secondary);
  // Brasil/Mundo = noticiário geral: só para assuntos "duros" (ou sem tema)
  if (primary !== 'brasil' && primary !== 'mundo' && HARD_TOPICS.has(primary) && ranked.length) {
    if (!cats.includes(geo)) cats.push(geo);
  }
  if (feedCategories.includes('trending-topics')) cats.push('trending-topics');
  return { primary, secondary, categories: [...new Set(cats)], confidence: Math.round(confidence * 10) / 10 };
}
