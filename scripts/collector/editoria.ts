/**
 * Editoria original do veículo, lida da URL (ex.: cnnbrasil.com.br/pop/celebridades/… → Celebridades).
 * É o sinal mais confiável de tema e de tipo de conteúdo (opinião, coluna, análise).
 */
export type Kind = 'reportagem' | 'opiniao' | 'analise' | 'rumor' | 'educativo' | 'servico';

const SECTION: Record<string, string> = {};
const put = (cat: string, keys: string) => keys.split(' ').forEach((k) => (SECTION[k] = cat));
put('politica', 'politica poder poder-governo poder-justica poder-congresso poder-partidos-politicos poder-eleicoes eleicoes eleicoes-2026 brasilia governo justica');
put('economia', 'economia mercado financas seu-dinheiro agronegocio agro macroeconomia impostos imposto-de-renda previdencia minhas-financas dinheiro');
put('investimentos', 'investimentos mercados onde-investir cripto criptomoedas bitcoin acoes renda-fixa fundos-imobiliarios fiis bolsa');
put('negocios', 'negocios business empresas empreendedorismo varejo startups');
put('mundo', 'mundo internacional world america-latina europa estados-unidos oriente-medio asia africa guerra-na-ucrania');
put('tecnologia-ia', 'tecnologia tech inovacao apps games celular celulares inteligencia-artificial ia internet seguranca-digital gadgets software hardware mobile');
put('ciencia-espaco', 'ciencia espaco astronomia ciencia-e-saude-ciencia');
put('saude', 'saude bem-estar equilibrio medicina alimentacao saude-mental');
put('meio-ambiente', 'meio-ambiente sustentabilidade ambiente clima natureza');
put('esportes', 'esporte esportes futebol formula-1 f1 nba tenis volei basquete mma ufc olimpiadas futebol-internacional');
put('celebridades', 'famosos celebridades gente quem-noticias buzz fofoca leo-dias celebridade');
put('cinema-series', 'cinema series filmes streaming novelas tv-e-novelas televisao critica criticas');
put('musica', 'musica music shows festivais');
put('reality-shows', 'realities reality-show bbb big-brother-brasil a-fazenda bbb27 bbb-27');
put('lifestyle-viagens', 'viagem turismo gastronomia receitas receita casa casa-e-decoracao decoracao comida lifestyle estilo-de-vida pets comportamento');
put('moda-beleza', 'moda beleza estilo');
put('carreira', 'carreira emprego empregos concursos trabalho');
put('cultura', 'cultura arte livros literatura ilustrada ilustrissima teatro exposicoes');

const KIND: Record<string, Kind> = {};
'opiniao opinion artigos artigo editoriais editorial cartas'.split(' ').forEach((k) => (KIND[k] = 'opiniao'));
'analise analises'.split(' ').forEach((k) => (KIND[k] = 'analise'));
'explica explicador entenda guia guias'.split(' ').forEach((k) => (KIND[k] = 'educativo'));

/** Seções regionais (noticiário local) */
const LOCAL_HOSTS = /g1\.globo\.com\/[a-z]{2}\/[a-z-]+\//;
const REGIONAL_SECTIONS = new Set(['distrito-federal', 'sao-paulo', 'minas-gerais', 'rio-de-janeiro', 'parana', 'bahia', 'goias', 'pernambuco', 'ceara', 'cidades', 'cotidiano-local', 'regiao']);

export function unwrapUrl(u: string): string {
  const star = u.indexOf('/*http');
  return star > 0 ? u.slice(star + 2) : u;
}

export function editoria(rawUrl: string): { cat?: string; kind?: Kind; local?: boolean; sections: string[] } {
  const url = unwrapUrl(rawUrl);
  let segs: string[] = [];
  try {
    segs = new URL(url).pathname.split('/').filter((s) => s && !/^\d+$/.test(s) && s.length < 40).slice(0, 4).map((s) => s.toLowerCase());
  } catch {
    return { sections: [] };
  }
  let cat: string | undefined;
  let kind: Kind | undefined;
  // do mais específico (2º, 3º nível) para o mais geral
  for (const s of [...segs.slice(0, 3)].reverse()) {
    if (!cat && SECTION[s]) cat = SECTION[s];
    if (!kind && KIND[s]) kind = KIND[s];
  }
  // colunas/blogs: opinião nos jornais; nos sites de entretenimento são notas de reportagem
  if (!kind && segs.slice(0, 2).some((s) => /^(colunas?|colunistas|blogs?)$/.test(s)) && !/metropoles|splash|noticiasdatv|hugogloss|revistaquem|gshow|terra\.com|ofuxico|contigo|tvfoco/.test(url)) kind = 'opiniao';
  const local = LOCAL_HOSTS.test(url) || segs.slice(0, 2).some((s) => REGIONAL_SECTIONS.has(s));
  return { cat, kind, local, sections: segs.slice(0, 3) };
}
