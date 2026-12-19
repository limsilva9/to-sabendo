// Fonte única de verdade das categorias — usada pelo app e pelo coletor.
export type Scope = 'br' | 'mundo';

export interface Category {
  slug: string;
  name: string;
  group: 'info' | 'cultura' | 'internet';
  /** cor de destaque (hex) usada nos cards */
  color: string;
  /** palavras-chave (sem acento, minúsculas) que fazem uma notícia entrar nesta categoria */
  keywords?: string[];
}

export const CATEGORIES: Category[] = [
  { slug: 'economia', name: 'Economia', group: 'info', color: '#F5B700', keywords: ['inflacao', 'ipca', 'selic', 'pib', 'copom', 'banco central', 'juros', 'dolar'] },
  { slug: 'investimentos', name: 'Investimentos', group: 'info', color: '#22C55E', keywords: ['ibovespa', 'bolsa de valores', 'acoes', 'dividendos', 'tesouro direto', 'renda fixa', 'fundos imobiliarios', 'bitcoin', 'criptomoeda', 'cdb'] },
  { slug: 'tecnologia-ia', name: 'Tecnologia e IA', group: 'info', color: '#38BDF8', keywords: ['inteligencia artificial', ' ia ', 'chatgpt', 'openai', 'gemini', 'claude', 'anthropic', 'nvidia', 'big tech', 'smartphone', 'iphone', 'android'] },
  { slug: 'brasil', name: 'Brasil', group: 'info', color: '#10B981' },
  { slug: 'mundo', name: 'Mundo', group: 'info', color: '#6366F1' },
  { slug: 'politica', name: 'Política', group: 'info', color: '#EF4444', keywords: ['congresso', 'senado', 'camara dos deputados', 'stf', 'planalto', 'eleicoes', 'ministro', 'deputado', 'senador'] },
  { slug: 'carreira', name: 'Carreira e Trabalho', group: 'info', color: '#F97316', keywords: ['concurso', 'emprego', 'vagas', 'salario minimo', 'mercado de trabalho', 'home office', 'clt', 'demissoes', 'carreira'] },
  { slug: 'negocios', name: 'Negócios', group: 'info', color: '#A3A3A3', keywords: ['startup', 'empresa anuncia', 'fusao', 'aquisicao', 'varejo', 'faturamento', 'empreendedor'] },
  { slug: 'saude', name: 'Saúde e Bem-estar', group: 'info', color: '#F472B6', keywords: ['saude', 'vacina', 'doenca', 'sus', 'bem-estar', 'sono', 'ansiedade', 'dieta'] },
  { slug: 'ciencia-espaco', name: 'Ciência e Espaço', group: 'info', color: '#8B5CF6', keywords: ['nasa', 'cientistas', 'pesquisadores', 'estudo', 'telescopio', 'planeta', 'asteroide', 'espacial'] },
  { slug: 'meio-ambiente', name: 'Meio Ambiente', group: 'info', color: '#84CC16', keywords: ['desmatamento', 'clima', 'aquecimento global', 'amazonia', 'queimadas', 'cop', 'emissoes', 'sustentabilidade'] },
  { slug: 'cultura', name: 'Cultura e Curiosidades', group: 'cultura', color: '#FB7185', keywords: ['curiosidade', 'exposicao', 'museu', 'livro', 'literatura', 'teatro'] },
  { slug: 'celebridades', name: 'Celebridades e Fofocas', group: 'cultura', color: '#E879F9', keywords: ['famosa', 'famoso', 'atriz', 'ator', 'cantora', 'namoro', 'casamento', 'separacao'] },
  { slug: 'influenciadores', name: 'Influenciadores', group: 'internet', color: '#C084FC', keywords: ['influenciador', 'influenciadora', 'influencer', 'youtuber', 'tiktoker', 'streamer', 'criador de conteudo'] },
  { slug: 'reality-shows', name: 'Reality Shows', group: 'cultura', color: '#FACC15', keywords: ['bbb', 'big brother', 'a fazenda', 'reality', 'estrela da casa', 'paredao', 'ilhados', 'casamento as cegas'] },
  { slug: 'cinema-series', name: 'Cinema e Séries', group: 'cultura', color: '#F43F5E', keywords: ['filme', 'serie', 'netflix', 'streaming', 'bilheteria', 'trailer', 'estreia', 'temporada', 'oscar', 'hbo', 'disney+', 'prime video'] },
  { slug: 'musica', name: 'Música e Festivais', group: 'cultura', color: '#14B8A6', keywords: ['album', 'single', 'show', 'turne', 'festival', 'lollapalooza', 'rock in rio', 'the town', 'grammy', 'clipe'] },
  { slug: 'esportes', name: 'Esportes', group: 'info', color: '#0EA5E9', keywords: ['futebol', 'brasileirao', 'libertadores', 'selecao', 'copa do mundo', 'nba', 'formula 1', 'f1', 'olimpiadas', 'volei', 'tenis'] },
  { slug: 'moda-beleza', name: 'Moda e Beleza', group: 'cultura', color: '#FDA4AF', keywords: ['moda', 'beleza', 'maquiagem', 'skincare', 'look', 'desfile', 'tendencia de moda', 'cabelo'] },
  { slug: 'lifestyle-viagens', name: 'Lifestyle e Viagens', group: 'cultura', color: '#2DD4BF', keywords: ['viagem', 'turismo', 'destino', 'hotel', 'ferias', 'gastronomia', 'receita', 'decoracao'] },
  { slug: 'trending-topics', name: 'Trending Topics', group: 'internet', color: '#FF5A36' },
  { slug: 'trends', name: 'Trends do Momento', group: 'internet', color: '#FF7A45', keywords: ['trend', 'trends', 'trend do tiktok', 'desafio viral', 'dancinha', 'viralizou no tiktok', 'bombando nas redes'] },
  { slug: 'memes', name: 'Memes do Momento', group: 'internet', color: '#FFD166', keywords: ['meme', 'memes', 'viralizou', 'viraliza', 'piada'] },
  { slug: 'polemicas', name: 'Polêmicas da Internet', group: 'internet', color: '#FF4D6D', keywords: ['polemica', 'polemicas', 'internautas', 'web reage', 'detona', 'alfineta', 'treta', 'criticas nas redes', 'repercute nas redes', 'revolta nas redes', 'haters'] },
  { slug: 'produtos-virais', name: 'Produtos Virais', group: 'internet', color: '#06D6A0', keywords: ['produto viral', 'viral no tiktok', 'febre nas redes', 'esgotou', 'esgotado', 'mais vendido', 'tiktok shop', 'achadinhos'] },
  { slug: 'girias', name: 'Gírias e Expressões', group: 'internet', color: '#7C5CFF', keywords: ['giria', 'girias', 'expressao', 'o que significa', 'significado de', 'palavra do ano', 'dicionario'] },
];

export const CATEGORY_BY_SLUG: Record<string, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

export const DEFAULT_INTERESTS = ['brasil', 'mundo', 'economia', 'tecnologia-ia', 'cinema-series', 'memes'];
