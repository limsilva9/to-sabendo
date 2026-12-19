import type { Scope } from '../../src/shared/categories';

export interface FeedSource {
  id: string;
  name: string;
  url: string;
  homepage: string;
  scope: Scope;
  /** categorias atribuídas a todo item do feed */
  categories: string[];
  /** limite de itens lidos por execução */
  max?: number;
  /** idioma do conteúdo (apenas informativo) */
  lang?: 'pt' | 'en';
  /** agregador (Google Notícias): o título traz " - Fonte" e a fonte real vem em <source> */
  aggregator?: boolean;
}

// Todos os feeds abaixo foram testados em 18/12/2026 (HTTP 200 e itens do dia).
// Rode `npm run verify-sources` para testar novamente.
export const FEEDS: FeedSource[] = [
  // Gerais / Brasil
  { id: 'g1', name: 'g1', url: 'https://g1.globo.com/rss/g1/', homepage: 'https://g1.globo.com', scope: 'br', categories: ['brasil'] },
  { id: 'agencia-brasil', name: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br', scope: 'br', categories: ['brasil'] },
  { id: 'folha', name: 'Folha de S.Paulo', url: 'https://feeds.folha.uol.com.br/emcimadahora/rss091.xml', homepage: 'https://www.folha.uol.com.br', scope: 'br', categories: ['brasil'] },
  { id: 'bbc-brasil', name: 'BBC News Brasil', url: 'https://feeds.bbci.co.uk/portuguese/rss.xml', homepage: 'https://www.bbc.com/portuguese', scope: 'br', categories: ['brasil'] },
  { id: 'cnn-brasil', name: 'CNN Brasil', url: 'https://www.cnnbrasil.com.br/feed/', homepage: 'https://www.cnnbrasil.com.br', scope: 'br', categories: ['brasil'] },
  { id: 'estadao', name: 'Estadão', url: 'https://www.estadao.com.br/arc/outboundfeeds/feeds/rss/sections/brasil/', homepage: 'https://www.estadao.com.br', scope: 'br', categories: ['brasil'] },
  { id: 'nexo', name: 'Nexo Jornal', url: 'https://www.nexojornal.com.br/rss.xml', homepage: 'https://www.nexojornal.com.br', scope: 'br', categories: ['brasil'] },

  // Política
  { id: 'g1-politica', name: 'g1 Política', url: 'https://g1.globo.com/rss/g1/politica/', homepage: 'https://g1.globo.com/politica/', scope: 'br', categories: ['politica', 'brasil'] },
  { id: 'folha-poder', name: 'Folha Poder', url: 'https://feeds.folha.uol.com.br/poder/rss091.xml', homepage: 'https://www1.folha.uol.com.br/poder/', scope: 'br', categories: ['politica', 'brasil'] },
  { id: 'agencia-brasil-politica', name: 'Agência Brasil Política', url: 'https://agenciabrasil.ebc.com.br/rss/politica/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br/politica', scope: 'br', categories: ['politica', 'brasil'] },
  { id: 'poder360', name: 'Poder360', url: 'https://www.poder360.com.br/feed/', homepage: 'https://www.poder360.com.br', scope: 'br', categories: ['politica', 'brasil'] },

  // Mundo
  { id: 'g1-mundo', name: 'g1 Mundo', url: 'https://g1.globo.com/rss/g1/mundo/', homepage: 'https://g1.globo.com/mundo/', scope: 'mundo', categories: ['mundo'] },
  { id: 'folha-mundo', name: 'Folha Mundo', url: 'https://feeds.folha.uol.com.br/mundo/rss091.xml', homepage: 'https://www1.folha.uol.com.br/mundo/', scope: 'mundo', categories: ['mundo'] },
  { id: 'agencia-brasil-internacional', name: 'Agência Brasil Internacional', url: 'https://agenciabrasil.ebc.com.br/rss/internacional/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br/internacional', scope: 'mundo', categories: ['mundo'] },

  // Economia / Investimentos / Negócios / Carreira
  { id: 'g1-economia', name: 'g1 Economia', url: 'https://g1.globo.com/rss/g1/economia/', homepage: 'https://g1.globo.com/economia/', scope: 'br', categories: ['economia'] },
  { id: 'folha-mercado', name: 'Folha Mercado', url: 'https://feeds.folha.uol.com.br/mercado/rss091.xml', homepage: 'https://www1.folha.uol.com.br/mercado/', scope: 'br', categories: ['economia'] },
  { id: 'agencia-brasil-economia', name: 'Agência Brasil Economia', url: 'https://agenciabrasil.ebc.com.br/rss/economia/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br/economia', scope: 'br', categories: ['economia'] },
  { id: 'infomoney', name: 'InfoMoney', url: 'https://www.infomoney.com.br/feed/', homepage: 'https://www.infomoney.com.br', scope: 'br', categories: ['investimentos', 'economia'] },
  { id: 'moneytimes', name: 'Money Times', url: 'https://www.moneytimes.com.br/feed/', homepage: 'https://www.moneytimes.com.br', scope: 'br', categories: ['investimentos'] },
  { id: 'exame', name: 'Exame', url: 'https://exame.com/feed/', homepage: 'https://exame.com', scope: 'br', categories: ['negocios'] },
  { id: 'g1-negocios', name: 'g1 Negócios', url: 'https://g1.globo.com/rss/g1/economia/negocios/', homepage: 'https://g1.globo.com/economia/negocios/', scope: 'br', categories: ['negocios'] },
  { id: 'meio-mensagem', name: 'Meio & Mensagem', url: 'https://www.meioemensagem.com.br/feed', homepage: 'https://www.meioemensagem.com.br', scope: 'br', categories: ['negocios'] },
  { id: 'consumidor-moderno', name: 'Consumidor Moderno', url: 'https://consumidormoderno.com.br/feed/', homepage: 'https://consumidormoderno.com.br', scope: 'br', categories: ['negocios'] },

  // Tecnologia e IA
  { id: 'g1-tecnologia', name: 'g1 Tecnologia', url: 'https://g1.globo.com/rss/g1/tecnologia/', homepage: 'https://g1.globo.com/tecnologia/', scope: 'br', categories: ['tecnologia-ia'] },
  { id: 'tecnoblog', name: 'Tecnoblog', url: 'https://tecnoblog.net/feed/', homepage: 'https://tecnoblog.net', scope: 'br', categories: ['tecnologia-ia'], max: 30 },
  { id: 'canaltech', name: 'Canaltech', url: 'https://canaltech.com.br/rss/', homepage: 'https://canaltech.com.br', scope: 'br', categories: ['tecnologia-ia'], max: 30 },
  { id: 'olhar-digital', name: 'Olhar Digital', url: 'https://olhardigital.com.br/feed/', homepage: 'https://olhardigital.com.br', scope: 'br', categories: ['tecnologia-ia'] },
  { id: 'folha-tec', name: 'Folha Tec', url: 'https://feeds.folha.uol.com.br/tec/rss091.xml', homepage: 'https://www1.folha.uol.com.br/tec/', scope: 'br', categories: ['tecnologia-ia'] },

  // Saúde, Ciência, Meio ambiente
  { id: 'g1-saude', name: 'g1 Saúde', url: 'https://g1.globo.com/rss/g1/saude/', homepage: 'https://g1.globo.com/saude/', scope: 'br', categories: ['saude'] },
  { id: 'folha-equilibrio', name: 'Folha Equilíbrio e Saúde', url: 'https://feeds.folha.uol.com.br/equilibrioesaude/rss091.xml', homepage: 'https://www1.folha.uol.com.br/equilibrioesaude/', scope: 'br', categories: ['saude'] },
  { id: 'agencia-brasil-saude', name: 'Agência Brasil Saúde', url: 'https://agenciabrasil.ebc.com.br/rss/saude/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br/saude', scope: 'br', categories: ['saude'] },
  { id: 'drauzio', name: 'Drauzio Varella', url: 'https://drauziovarella.uol.com.br/feed/', homepage: 'https://drauziovarella.uol.com.br', scope: 'br', categories: ['saude'] },
  { id: 'boa-forma', name: 'Boa Forma', url: 'https://boaforma.abril.com.br/feed/', homepage: 'https://boaforma.abril.com.br', scope: 'br', categories: ['saude'] },
  { id: 'g1-ciencia', name: 'g1 Ciência', url: 'https://g1.globo.com/rss/g1/ciencia/', homepage: 'https://g1.globo.com/ciencia/', scope: 'br', categories: ['ciencia-espaco'] },
  { id: 'folha-ciencia', name: 'Folha Ciência', url: 'https://feeds.folha.uol.com.br/ciencia/rss091.xml', homepage: 'https://www1.folha.uol.com.br/ciencia/', scope: 'br', categories: ['ciencia-espaco'] },
  { id: 'pesquisa-fapesp', name: 'Revista Pesquisa FAPESP', url: 'https://revistapesquisa.fapesp.br/feed/', homepage: 'https://revistapesquisa.fapesp.br', scope: 'br', categories: ['ciencia-espaco'] },
  { id: 'folha-ambiente', name: 'Folha Ambiente', url: 'https://feeds.folha.uol.com.br/ambiente/rss091.xml', homepage: 'https://www1.folha.uol.com.br/ambiente/', scope: 'br', categories: ['meio-ambiente'] },
  { id: 'agencia-brasil-ambiente', name: 'Agência Brasil Meio Ambiente', url: 'https://agenciabrasil.ebc.com.br/rss/meio-ambiente/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br/meio-ambiente', scope: 'br', categories: ['meio-ambiente'] },
  { id: 'oeco', name: '((o))eco', url: 'https://oeco.org.br/feed/', homepage: 'https://oeco.org.br', scope: 'br', categories: ['meio-ambiente'] },

  // Cultura, curiosidades, entretenimento
  { id: 'superinteressante', name: 'Superinteressante', url: 'https://super.abril.com.br/feed/', homepage: 'https://super.abril.com.br', scope: 'br', categories: ['cultura'], max: 30 },
  { id: 'folha-ilustrada', name: 'Folha Ilustrada', url: 'https://feeds.folha.uol.com.br/ilustrada/rss091.xml', homepage: 'https://www1.folha.uol.com.br/ilustrada/', scope: 'br', categories: ['cultura'] },
  { id: 'agencia-brasil-cultura', name: 'Agência Brasil Cultura', url: 'https://agenciabrasil.ebc.com.br/rss/cultura/feed.xml', homepage: 'https://agenciabrasil.ebc.com.br/cultura', scope: 'br', categories: ['cultura'] },
  { id: 'g1-pop-arte', name: 'g1 Pop & Arte', url: 'https://g1.globo.com/rss/g1/pop-arte/', homepage: 'https://g1.globo.com/pop-arte/', scope: 'br', categories: ['cultura'] },
  { id: 'catraca-livre', name: 'Catraca Livre', url: 'https://catracalivre.com.br/feed/', homepage: 'https://catracalivre.com.br', scope: 'br', categories: ['lifestyle-viagens'] },
  { id: 'hugo-gloss', name: 'Hugo Gloss', url: 'https://hugogloss.uol.com.br/feed/', homepage: 'https://hugogloss.uol.com.br', scope: 'br', categories: ['celebridades'] },
  { id: 'quem', name: 'Quem', url: 'https://revistaquem.globo.com/rss/quem/', homepage: 'https://revistaquem.globo.com', scope: 'br', categories: ['celebridades'], max: 30 },
  { id: 'metropoles', name: 'Metrópoles', url: 'https://www.metropoles.com/feed', homepage: 'https://www.metropoles.com', scope: 'br', categories: ['brasil'] },
  { id: 'gshow', name: 'gshow', url: 'https://gshow.globo.com/rss/gshow/', homepage: 'https://gshow.globo.com', scope: 'br', categories: ['celebridades'], max: 40 },
  { id: 'noticias-da-tv', name: 'Notícias da TV', url: 'https://noticiasdatv.uol.com.br/feed', homepage: 'https://noticiasdatv.uol.com.br', scope: 'br', categories: ['celebridades'] },
  { id: 'capricho', name: 'Capricho', url: 'https://capricho.abril.com.br/feed/', homepage: 'https://capricho.abril.com.br', scope: 'br', categories: ['celebridades'] },
  { id: 'cinema-rapadura', name: 'Cinema com Rapadura', url: 'https://cinemacomrapadura.com.br/feed/', homepage: 'https://cinemacomrapadura.com.br', scope: 'br', categories: ['cinema-series'], max: 30 },
  { id: 'pipoca-moderna', name: 'Pipoca Moderna', url: 'https://pipocamoderna.com.br/feed/', homepage: 'https://pipocamoderna.com.br', scope: 'br', categories: ['cinema-series'] },
  { id: 'observatorio-cinema', name: 'Observatório do Cinema', url: 'https://observatoriodocinema.com.br/feed/', homepage: 'https://observatoriodocinema.com.br', scope: 'br', categories: ['cinema-series'] },
  { id: 'popline', name: 'POPline', url: 'https://portalpopline.com.br/feed/', homepage: 'https://portalpopline.com.br', scope: 'br', categories: ['musica'] },
  { id: 'tmdqa', name: 'Tenho Mais Discos Que Amigos!', url: 'https://www.tenhomaisdiscosqueamigos.com/feed/', homepage: 'https://www.tenhomaisdiscosqueamigos.com', scope: 'br', categories: ['musica'] },
  { id: 'rolling-stone-br', name: 'Rolling Stone Brasil', url: 'https://rollingstone.com.br/feed/', homepage: 'https://rollingstone.com.br', scope: 'br', categories: ['musica'] },

  // Esportes
  { id: 'ge', name: 'ge', url: 'https://ge.globo.com/rss/ge/', homepage: 'https://ge.globo.com', scope: 'br', categories: ['esportes'], max: 40 },
  { id: 'folha-esporte', name: 'Folha Esporte', url: 'https://feeds.folha.uol.com.br/esporte/rss091.xml', homepage: 'https://www1.folha.uol.com.br/esporte/', scope: 'br', categories: ['esportes'] },
  { id: 'espn-br', name: 'ESPN Brasil', url: 'https://www.espn.com.br/rss/', homepage: 'https://www.espn.com.br', scope: 'br', categories: ['esportes'] },

  // Moda, beleza, lifestyle, viagens
  { id: 'elle', name: 'Elle Brasil', url: 'https://elle.com.br/feed', homepage: 'https://elle.com.br', scope: 'br', categories: ['moda-beleza'] },
  { id: 'claudia', name: 'Claudia', url: 'https://claudia.abril.com.br/feed/', homepage: 'https://claudia.abril.com.br', scope: 'br', categories: ['moda-beleza', 'lifestyle-viagens'] },
  { id: 'viagem-turismo', name: 'Viagem e Turismo', url: 'https://viagemeturismo.abril.com.br/feed/', homepage: 'https://viagemeturismo.abril.com.br', scope: 'br', categories: ['lifestyle-viagens'] },
  { id: 'g1-turismo', name: 'g1 Turismo e Viagem', url: 'https://g1.globo.com/rss/g1/turismo-e-viagem/', homepage: 'https://g1.globo.com/turismo-e-viagem/', scope: 'br', categories: ['lifestyle-viagens'] },
  { id: 'folha-turismo', name: 'Folha Turismo', url: 'https://feeds.folha.uol.com.br/turismo/rss091.xml', homepage: 'https://www1.folha.uol.com.br/turismo/', scope: 'br', categories: ['lifestyle-viagens'] },

  // Mais fontes em português
  { id: 'galileu', name: 'Revista Galileu', url: 'https://revistagalileu.globo.com/rss/galileu/', homepage: 'https://revistagalileu.globo.com', scope: 'br', categories: ['ciencia-espaco'], max: 25 },
  { id: 'terra-diversao', name: 'Terra Diversão', url: 'https://www.terra.com.br/diversao/rss.xml', homepage: 'https://www.terra.com.br/diversao/', scope: 'br', categories: ['celebridades'] },
  { id: 'leo-dias', name: 'Metrópoles · Leo Dias', url: 'https://www.metropoles.com/colunas/leo-dias/feed', homepage: 'https://www.metropoles.com/colunas/leo-dias', scope: 'br', categories: ['celebridades'] },
  { id: 'ofuxico', name: 'OFuxico', url: 'https://ofuxico.com.br/feed/', homepage: 'https://ofuxico.com.br', scope: 'br', categories: ['celebridades'] },
  { id: 'contigo', name: 'Contigo', url: 'https://contigo.com.br/feed', homepage: 'https://contigo.com.br', scope: 'br', categories: ['celebridades'] },
  { id: 'splash-uol', name: 'Splash UOL', url: 'https://rss.uol.com.br/feed/entretenimento.xml', homepage: 'https://www.uol.com.br/splash/', scope: 'br', categories: ['celebridades'] },
  { id: 'tv-foco', name: 'TV Foco', url: 'https://tvfoco.uai.com.br/feed/', homepage: 'https://tvfoco.uai.com.br', scope: 'br', categories: ['celebridades'] },

  // Google Notícias (RSS público, em português): destaques e buscas pelos assuntos do momento.
  // O link leva à matéria do veículo original, creditado no app.
  { id: 'gn-destaques', name: 'Google Notícias · Destaques', aggregator: true, url: 'https://news.google.com/rss?hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com/?hl=pt-BR&gl=BR&ceid=BR:pt-419', scope: 'br', categories: ['brasil'], max: 30 },
  { id: 'gn-estreias', name: 'Google Notícias · Estreias', aggregator: true, url: 'https://news.google.com/rss/search?q=(estreia%20OR%20estreias)%20(cinema%20OR%20cinemas%20OR%20%22nos%20cinemas%22)%20when%3A7d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['cinema-series'], max: 25 },
  { id: 'gn-streaming', name: 'Google Notícias · Lançamentos streaming', aggregator: true, url: 'https://news.google.com/rss/search?q=(Netflix%20OR%20%22Prime%20Video%22%20OR%20%22HBO%20Max%22%20OR%20%22Disney%2B%22%20OR%20Globoplay)%20(estreia%20OR%20lan%C3%A7amento%20OR%20%22nova%20temporada%22%20OR%20%22top%2010%22)%20when%3A7d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['cinema-series'], max: 25 },
  { id: 'gn-entretenimento', name: 'Google Notícias · Entretenimento', aggregator: true, url: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['celebridades'], max: 30 },
  { id: 'gn-bbb', name: 'Google Notícias · BBB', aggregator: true, url: 'https://news.google.com/rss/search?q=%22BBB%22+OR+%22Big+Brother+Brasil%22+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['reality-shows'], max: 20 },
  { id: 'gn-realities', name: 'Google Notícias · Realities', aggregator: true, url: 'https://news.google.com/rss/search?q=%22A+Fazenda%22+OR+%22reality+show%22+OR+%22Estrela+da+Casa%22+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['reality-shows'], max: 15 },
  { id: 'gn-viral', name: 'Google Notícias · Viralizou', aggregator: true, url: 'https://news.google.com/rss/search?q=viralizou+OR+viraliza+OR+%22nas+redes+sociais%22+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['trends'], max: 20 },
  { id: 'gn-tiktok', name: 'Google Notícias · TikTok', aggregator: true, url: 'https://news.google.com/rss/search?q=TikTok+trend+OR+%22trend+do+TikTok%22+OR+dancinha+when%3A3d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['trends'], max: 15 },
  { id: 'gn-memes', name: 'Google Notícias · Memes', aggregator: true, url: 'https://news.google.com/rss/search?q=meme+OR+memes+when%3A3d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['memes'], max: 20 },
  { id: 'gn-tt', name: 'Google Notícias · Mais comentados', aggregator: true, url: 'https://news.google.com/rss/search?q=%22assunto+mais+comentado%22+OR+%22trending+topics%22+OR+%22topo+dos+assuntos%22+OR+%22web+reage%22+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['trending-topics'], max: 20 },
  { id: 'gn-musica', name: 'Google Notícias · Música', aggregator: true, url: 'https://news.google.com/rss/search?q=%22m%C3%BAsica+nova%22+OR+%22novo+single%22+OR+%22lan%C3%A7a+clipe%22+OR+%22nova+m%C3%BAsica%22+OR+hit+OR+%22mais+ouvida%22+when%3A3d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['musica'], max: 20 },
  { id: 'gn-polemicas', name: 'Google Notícias · Polêmicas', aggregator: true, url: 'https://news.google.com/rss/search?q=pol%C3%AAmica+internautas+OR+%22web+reage%22+OR+%22critica+nas+redes%22+OR+detona+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['polemicas'], max: 15 },
  { id: 'gn-influenciadores', name: 'Google Notícias · Influenciadores', aggregator: true, url: 'https://news.google.com/rss/search?q=influenciadora+OR+influenciador+OR+tiktoker+OR+youtuber+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['influenciadores'], max: 15 },
  { id: 'gn-produtos', name: 'Google Notícias · Produtos virais', aggregator: true, url: 'https://news.google.com/rss/search?q=%22viral+no+TikTok%22+OR+%22produto+viral%22+OR+%22febre+nas+redes%22+OR+esgotou+OR+achadinhos+when%3A7d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['produtos-virais'], max: 15 },
  { id: 'gn-girias', name: 'Google Notícias · Gírias', aggregator: true, url: 'https://news.google.com/rss/search?q=g%C3%ADria+OR+%22o+que+significa%22+OR+%22express%C3%A3o+viral%22+OR+%22palavra+do+ano%22+when%3A7d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['girias'], max: 15 },
  { id: 'gn-series', name: 'Google Notícias · Séries e filmes', aggregator: true, url: 'https://news.google.com/rss/search?q=Netflix+OR+%22s%C3%A9rie%22+OR+estreia+filme+OR+%22Prime+Video%22+OR+%22Disney%2B%22+when%3A2d&hl=pt-BR&gl=BR&ceid=BR:pt-419', homepage: 'https://news.google.com', scope: 'br', categories: ['cinema-series'], max: 15 },
];
