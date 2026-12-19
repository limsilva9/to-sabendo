/**
 * Processamento de linguagem tradicional, 100% local e gratuito (sem IA generativa, sem tokens):
 * - classificador Naive Bayes multinomial treinado a cada execução com as notícias cuja editoria é conhecida;
 * - tipo de conteúdo por marcadores;
 * - entidades por dicionário + nomes próprios do título;
 * - agrupamento de matérias sobre o mesmo acontecimento.
 */
import type { NewsItem } from '../../src/shared/types';
import type { Kind } from './editoria';
import { FAMOUS } from './relevance';
import { normalize } from './text';

const STOP = new Set('a o as os de da do das dos e em no na nos nas um uma uns umas para por com sem que se ao aos sua seu suas seus mais menos como sobre apos entre ate diz afirma veja saiba ser foi sao esta este essa esse isso ja nao sim tem ter pelo pela pelos pelas ou mas quando onde quem qual seus suas lhe ele ela eles elas voce hoje ontem nesta neste dia ano anos vai vao sera pode podem apos durante contra desde muito muita'.split(' '));

export function tokens(text: string): string[] {
  return normalize(text).split(' ').filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
}

function features(title: string, summary: string): string[] {
  const t = tokens(title);
  const bigrams = t.slice(1).map((w, i) => `${t[i]}_${w}`);
  return [...t, ...t, ...bigrams, ...tokens(summary).slice(0, 40)];
}

/** Naive Bayes multinomial com suavização de Laplace */
export class NaiveBayes {
  private counts = new Map<string, Map<string, number>>();
  private totals = new Map<string, number>();
  private docs = new Map<string, number>();
  private vocab = new Set<string>();
  private n = 0;

  train(title: string, summary: string, label: string) {
    const f = features(title, summary);
    if (!this.counts.has(label)) this.counts.set(label, new Map());
    const m = this.counts.get(label)!;
    for (const w of f) {
      m.set(w, (m.get(w) ?? 0) + 1);
      this.vocab.add(w);
    }
    this.totals.set(label, (this.totals.get(label) ?? 0) + f.length);
    this.docs.set(label, (this.docs.get(label) ?? 0) + 1);
    this.n++;
  }

  get size() { return this.n; }
  get labels() { return [...this.docs.keys()]; }

  /** probabilidades normalizadas por classe */
  predict(title: string, summary: string): Record<string, number> {
    const f = features(title, summary);
    const V = this.vocab.size || 1;
    const logs: [string, number][] = [];
    for (const [label, m] of this.counts) {
      // classes com poucos exemplos não opinam
      if ((this.docs.get(label) ?? 0) < 8) continue;
      let lp = Math.log((this.docs.get(label)! + 1) / (this.n + this.counts.size));
      const tot = this.totals.get(label)!;
      for (const w of f) if (this.vocab.has(w)) lp += Math.log(((m.get(w) ?? 0) + 1) / (tot + V));
      logs.push([label, lp]);
    }
    if (!logs.length) return {};
    const max = Math.max(...logs.map((x) => x[1]));
    const exp = logs.map(([l, v]) => [l, Math.exp(v - max)] as const);
    const sum = exp.reduce((s, [, v]) => s + v, 0);
    return Object.fromEntries(exp.map(([l, v]) => [l, v / sum]));
  }
}

/** Tipo de conteúdo pelos marcadores do título/resumo (a editoria da URL tem prioridade) */
export function detectKind(title: string, summary: string, fromUrl?: Kind): Kind {
  if (fromUrl) return fromUrl;
  const t = normalize(title);
  const s = normalize(summary).slice(0, 200);
  if (/^(opiniao|artigo|editorial|coluna|carta)\b/.test(t) || /\b(opiniao|editorial)\s*[:|]/.test(t)) return 'opiniao';
  if (/^(analise|critica)\b|\banalise\s*[:|]|\bcritica\s*[|:]/.test(t)) return 'analise';
  if (/\b(rumor|rumores|boato|especula\w*|suposto|suposta|supostamente|teria|teriam|estaria|estariam|segundo fontes|diz site|afirma jornal|nos bastidores)\b/.test(t)) return 'rumor';
  if (/^(entenda|o que e|o que sao|como funciona|saiba como|saiba o que|por que|qual a diferenca|tire duvidas|guia|o que significa|quem e|quem foi)\b/.test(t)) return 'educativo';
  if (/\b(resumo da semana|resumo de|proximo capitulo|capitulo de hoje|resultado|confira|veja como|horario|como assistir|onde assistir|calendario|prazo|inscricoes|passo a passo|programacao|previsao)\b/.test(t) && !/\bdiz\b/.test(s)) return 'servico';
  return 'reportagem';
}

// ---------- Entidades ----------
export type EntityType = 'pessoa' | 'empresa' | 'pais' | 'instituicao' | 'nome';
const ENT: [string, EntityType, string][] = []; // [normalizado, tipo, rótulo]
const add = (type: EntityType, list: string) => list.split('|').forEach((label) => ENT.push([normalize(label), type, label]));
add('pessoa', 'Lula|Bolsonaro|Michelle Bolsonaro|Eduardo Bolsonaro|Flávio Bolsonaro|Tarcísio|Haddad|Alexandre de Moraes|Gilmar Mendes|Flávio Dino|Hugo Motta|Davi Alcolumbre|Boulos|Ciro Gomes|Simone Tebet|Marina Silva|Gabriel Galípolo|Trump|Biden|Putin|Zelensky|Xi Jinping|Netanyahu|Milei|Maduro|Macron|Elon Musk|Mark Zuckerberg|Sam Altman|Jensen Huang|Tim Cook|Sundar Pichai|Jeff Bezos|Bill Gates|Papa Leão XIV|Ancelotti|Neymar|Vini Jr|Virginia Fonseca|Anitta|Ludmilla|Ana Castela|Luísa Sonza|Gusttavo Lima|Deolane|Taylor Swift|Shakira|Justin Bieber|Pedro Sampaio|Tadeu Schmidt|Boninho|Nelson Rubens|Richarlison');
add('empresa', 'Petrobras|Vale|Itaú|Bradesco|Banco do Brasil|Caixa|Nubank|Santander|BTG|XP|Magazine Luiza|Americanas|Ambev|JBS|Embraer|Eletrobras|WEG|Natura|Gol|Latam|Azul|iFood|Mercado Livre|Shopee|Shein|Amazon|Apple|Google|Alphabet|Microsoft|Meta|OpenAI|Anthropic|Nvidia|Tesla|SpaceX|Netflix|Disney|Globo|Record|SBT|RedeTV|Band|TikTok|Instagram|WhatsApp|YouTube|Spotify|Samsung|Xiaomi|Intel|AMD|Uber|99|Starlink|Boeing|Toyota|BYD|GM|Fiat|Volkswagen');
add('pais', 'Brasil|Estados Unidos|EUA|China|Rússia|Ucrânia|Israel|Irã|Gaza|Palestina|Argentina|Venezuela|México|Canadá|Reino Unido|França|Alemanha|Itália|Espanha|Portugal|Japão|Coreia do Sul|Coreia do Norte|Índia|Arábia Saudita|Turquia|Síria|Líbano|Colômbia|Chile|Peru|Uruguai|Paraguai|Bolívia|Cuba|Taiwan|Austrália|África do Sul|Egito|Iêmen');
add('instituicao', 'STF|STJ|TSE|TCU|PF|Polícia Federal|Congresso|Senado|Câmara|Planalto|Banco Central|BC|Copom|Receita Federal|Ministério da Fazenda|INSS|Anvisa|IBGE|ONU|OTAN|Otan|FMI|OMS|Fed|BCE|União Europeia|G20|BRICS|COP30|Fifa|CBF|NASA|Ibovespa|B3');
const FAMOUS_SET = new Set(FAMOUS);
ENT.sort((a, b) => b[0].length - a[0].length);

const NOT_NAME = new Set('O A Os As Um Uma E Em No Na De Do Da Com Para Por Como Quem Qual Quando Onde Por que Veja Saiba Entenda Confira Novo Nova Após Depois Ainda Mais Menos Primeiro Primeira Governo Presidente Ministro Ministra Justiça Polícia Brasil Mundo Hoje Ontem Natal Ano Novo Dia Semana Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro Segunda Terça Quarta Quinta Sexta Sábado Domingo BBB'.split(' '));

export function extractEntities(title: string, summary = ''): { label: string; type: EntityType }[] {
  const t = ` ${normalize(title)} ${normalize(summary).slice(0, 300)} `;
  const out: { label: string; type: EntityType }[] = [];
  const seen = new Set<string>();
  for (const [n, type, label] of ENT) {
    if (n.length < 2 || seen.has(label)) continue;
    if (t.includes(` ${n} `)) {
      // evita "Vale" (verbo) e "BC"/"Gol" ambíguos: só no título e com maiúscula
      if (['vale', 'gol', 'azul', 'caixa', 'band', 'meta', 'record', 'bc', '99', 'brasil'].includes(n) && !new RegExp(`\\b${label}\\b`).test(title)) continue;
      out.push({ label, type });
      seen.add(label);
    }
  }
  for (const f of FAMOUS_SET) {
    if (f.length > 4 && t.includes(` ${f} `) && !out.some((e) => normalize(e.label) === f)) {
      out.push({ label: f.replace(/\b\w/g, (c) => c.toUpperCase()), type: 'pessoa' });
    }
  }
  // nomes próprios do título: sequência de 2+ palavras capitalizadas fora do começo da frase
  const words = title.replace(/[“”"'‘’:;,.!?()|]/g, ' ').split(/\s+/).filter(Boolean);
  for (let i = 1; i < words.length; i++) {
    if (!/^[A-ZÁ-Ú][a-zà-ú]+$/.test(words[i]) || NOT_NAME.has(words[i])) continue;
    let j = i;
    const seq = [words[i]];
    while (j + 1 < words.length && (/^[A-ZÁ-Ú][a-zà-ú]+$/.test(words[j + 1]) || (/^(de|da|do|dos|das)$/.test(words[j + 1]) && /^[A-ZÁ-Ú]/.test(words[j + 2] ?? '')))) {
      seq.push(words[++j]);
    }
    if (seq.length >= 2) {
      const label = seq.join(' ');
      if (!out.some((e) => normalize(label).includes(normalize(e.label)) || normalize(e.label).includes(normalize(label)))) out.push({ label, type: 'nome' });
    }
    i = j;
  }
  return out.slice(0, 8);
}

// ---------- Acontecimentos ----------
/**
 * Agrupa matérias diferentes sobre o mesmo fato (até 36 h de distância):
 * mesma entidade relevante + vocabulário parecido, ou vocabulário muito parecido.
 */
export function groupEvents(items: NewsItem[]): number {
  const parent = new Map<string, string>();
  const find = (x: string): string => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x)!)), parent.get(x)!));
  const sorted = [...items].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  // entidades onipresentes (Lula, Trump, Brasil…) não indicam "mesmo fato"
  const freq = new Map<string, number>();
  for (const i of items) for (const e of i.entities ?? []) { const k = normalize(e.label); freq.set(k, (freq.get(k) ?? 0) + 1); }
  const common = (k: string) => (freq.get(k) ?? 0) > Math.max(6, items.length * 0.02);
  const data = sorted.map((i) => {
    const ents = (i.entities ?? []).filter((e) => e.type !== 'pais' && e.type !== 'instituicao').map((e) => normalize(e.label));
    const entWords = new Set(ents.flatMap((e) => e.split(' ')));
    return {
      i,
      t: Date.parse(i.publishedAt),
      // vocabulário SEM os nomes: o que aconteceu, não quem
      tok: new Set(tokens(i.title).filter((w) => !entWords.has(w))),
      ent: new Set(ents.filter((e) => !common(e))),
    };
  });
  for (const d of data) parent.set(d.i.id, d.i.id);
  for (let a = 0; a < data.length; a++) {
    for (let b = a + 1; b < data.length; b++) {
      if (data[b].t - data[a].t > 36 * 3600_000) break;
      const A = data[a], B = data[b];
      let inter = 0;
      for (const w of A.tok) if (B.tok.has(w)) inter++;
      const overlap = inter / Math.max(1, Math.min(A.tok.size, B.tok.size));
      let sharedEnt = 0;
      for (const e of A.ent) if (B.ent.has(e)) sharedEnt++;
      if ((sharedEnt >= 1 && overlap >= 0.4 && inter >= 2) || (overlap >= 0.55 && inter >= 4)) {
        parent.set(find(B.i.id), find(A.i.id));
      }
    }
  }
  const size = new Map<string, number>();
  for (const d of data) { const r = find(d.i.id); size.set(r, (size.get(r) ?? 0) + 1); }
  let groups = 0;
  for (const d of data) {
    const r = find(d.i.id);
    const n = size.get(r)!;
    if (n > 1) { d.i.eventId = r; d.i.eventSize = n; } else { delete d.i.eventId; delete d.i.eventSize; }
  }
  for (const [, n] of size) if (n > 1) groups++;
  return groups;
}
