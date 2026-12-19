import type { Scope } from './categories';

export type ContentKind = 'reportagem' | 'opiniao' | 'analise' | 'rumor' | 'educativo' | 'servico';

export interface NewsItem {
  /** categoria principal (também é categories[0]) */
  primary?: string;
  kind?: ContentKind;
  entities?: { label: string; type: 'pessoa' | 'empresa' | 'pais' | 'instituicao' | 'nome' }[];
  /** matérias sobre o mesmo acontecimento compartilham o eventId */
  eventId?: string;
  eventSize?: number;
  /** o feed entregou a descrição cortada */
  partial?: boolean;
  id: string;
  title: string;
  summary: string;
  url: string;
  image?: string;
  source: string;
  sourceId: string;
  /** ISO 8601 */
  publishedAt: string;
  categories: string[];
  scope: Scope;
  lang: 'pt' | 'en';
  /** agregador por onde a notícia foi encontrada (ex.: Google Notícias) */
  via?: string;
  /** pontuação de relevância (só em hot.json) */
  score?: number;
  /** outras fontes que publicaram a mesma notícia (deduplicação) */
  alsoIn?: { source: string; url: string }[];
  /** texto de áudio pronto (edição diária: inclui contexto) */
  audioScript?: string;
}

export interface SourceStatus {
  id: string;
  name: string;
  url: string;
  homepage: string;
  ok: boolean;
  items: number;
  lastSuccess?: string;
  error?: string;
}

export interface Meta {
  generatedAt: string;
  totalItems: number;
  categories: Record<string, number>;
  sources: SourceStatus[];
  integrations: Record<string, { ok: boolean; message: string; updatedAt?: string }>;
}

export interface Indicator {
  id: string;
  label: string;
  value: number;
  unit: string;
  /** variação percentual, quando a fonte fornece */
  change?: number;
  /** data de referência informada pela fonte */
  refDate: string;
  source: string;
  sourceUrl: string;
}

export interface TrendItem {
  title: string;
  traffic?: string;
  url?: string;
  related?: { title: string; url: string; source: string }[];
  publishedAt?: string;
}

export interface MusicItem {
  rank: number;
  name: string;
  artist: string;
  url: string;
  artwork?: string;
  releaseDate?: string;
}

export interface Trends {
  generatedAt: string;
  googleTrends: { ok: boolean; message?: string; items: TrendItem[] };
  wikipedia: { ok: boolean; message?: string; date?: string; items: { title: string; views: number; url: string }[] };
  music: { ok: boolean; message?: string; updated?: string; items: MusicItem[] };
}

export interface MovieItem {
  id: number;
  title: string;
  overview: string;
  poster?: string;
  backdrop?: string;
  releaseDate?: string;
  rating?: number;
  type: 'movie' | 'tv';
  url: string;
}

export interface ChartItem {
  rank: number;
  title: string;
  subtitle?: string;
  weeks?: number;
  image?: string;
  url?: string;
  summary?: string;
}

export interface Chart {
  ok: boolean;
  message?: string;
  updated?: string;
  source: string;
  sourceUrl: string;
  items: ChartItem[];
}

export interface Movies {
  generatedAt: string;
  ok: boolean;
  message?: string;
  netflixFetchedAt?: string;
  netflixFilms?: Chart;
  netflixTV?: Chart;
  appleMovies?: Chart;
  nowPlaying: MovieItem[];
  upcoming: MovieItem[];
  trending: MovieItem[];
}

/** Cotação compacta (chaves curtas para o arquivo ficar leve) */
export interface Quote {
  t: string; // ticker
  n: string; // nome resumido
  k: 'acao' | 'fii' | 'etf';
  c: number; // fechamento
  o: number; h: number; l: number; // abertura, máxima, mínima
  v: number; // volume financeiro (R$)
  tr: number; // nº de negócios
  ch?: number; // variação % sobre o pregão anterior
}

export interface Market {
  generatedAt: string;
  ok: boolean;
  message?: string;
  source: string;
  sourceUrl: string;
  refDate?: string;
  prevDate?: string;
  summary?: { stocksVolume: number; fiisVolume: number; up: number; down: number; unchanged: number };
  stocks: Quote[];
  fiis: Quote[];
  etfs: Quote[];
  gainers: Quote[];
  losers: Quote[];
  mostTraded: Quote[];
  fiisMostTraded: Quote[];
  all: Quote[];
}

// ---------- Sua Dose Diária ----------
export interface EditionItem {
  id: string; section: string; sectionTitle: string;
  title: string; url: string; source: string; via?: string; publishedAt: string; image?: string;
  category: string; kind: ContentKind;
  /** nº de veículos que noticiaram o acontecimento */
  outlets: number;
  related: { title: string; url: string; source: string }[];
  oQueAconteceu?: string; partial?: boolean;
  concept?: string; contexto?: string; porQueImporta?: string; eEuComIsso?: string; praRenderAssunto?: string;
  fofoca?: { qual?: string; comoComecou?: string; quem?: string[]; porQueViralizou?: string; confirmado?: string };
  /** quando não há dados suficientes, o motivo é informado */
  limitation?: string;
  readMinutes: number;
}
export interface EditionQuiz { pergunta: string; opcoes: [string, string, string]; resposta: 0 | 1 | 2; explicacao: string; fonte: string }
export interface Edition {
  id: string; kind: 'manha' | 'noite'; date: string; title: string; generatedAt: string; totalMinutes: number;
  items: EditionItem[];
  render: { conceptId: string; termo: string; oQueE: string; porQueImporta: string; curiosidade: string };
  quiz: EditionQuiz[];
  note?: string;
}
export interface EditionIndex { editions: { id: string; kind: 'manha' | 'noite'; date: string; title: string; items: number; totalMinutes: number }[] }

// ---------- Guia de Cinema e Séries ----------
export interface GuideTitle {
  key: string; title: string; originalTitle?: string; type: 'filme' | 'serie';
  year?: number; genres: string[]; runtime?: number; synopsis?: string; poster?: string; trailer?: string; ageRating?: string;
  rating?: { value: number; scale: number; source: string };
  platform?: string; access?: 'assinatura' | 'aluguel ou compra'; url: string; sourceUrl?: string;
  tvmazeId?: number; status?: string; season?: string;
  rankings: { source: string; metric: 'audiência' | 'popularidade' | 'vendas e aluguéis'; rank: number; weeks?: number; period?: string }[];
}
export interface CalendarEntry { date: string; title: string; season: number; platform: string; tvmazeId: number; poster?: string; genres: string[]; language?: string; url: string; newShow: boolean; rating?: number }
export interface Guide { generatedAt: string; titles: GuideTitle[]; calendar: CalendarEntry[]; calendarFetchedAt?: string; calendarNote: string; notes: string[]; limits: string[] }
