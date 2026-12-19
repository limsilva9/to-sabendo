/**
 * "Sua Dose Diária": edição matinal (a partir das 6h) e giro noturno (a partir das 19h), horário de Brasília.
 * Montada SEM IA: escolhe os acontecimentos por sinais objetivos (cobertura, buscas em alta, recência),
 * distribui pelas seções e preenche os blocos só com dados verificáveis:
 *  - "O que aconteceu?" = descrição publicada pela fonte;
 *  - contexto/por que importa/e eu com isso = biblioteca de repertório revisada (src/shared/repertorio.ts);
 *  - repercussão = nº de veículos, matérias do mesmo acontecimento, buscas em alta.
 * Quando não há dado suficiente, o bloco é omitido e a limitação é informada.
 */
import type { Edition, EditionItem, EditionQuiz, Market, NewsItem, Trends } from '../../src/shared/types';
import { conceptsIn, REPERTORIO, type Concept } from '../../src/shared/repertorio';
import { normalize } from './text';

const TZ = 'America/Sao_Paulo';
export const brNow = () => {
  const d = new Date();
  const date = d.toLocaleDateString('en-CA', { timeZone: TZ });
  const hour = Number(d.toLocaleString('en-US', { timeZone: TZ, hour: '2-digit', hour12: false })) % 24;
  return { date, hour };
};
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const ddmm = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit' });

type SectionId = 'dormia' | 'brasil' | 'mundo' | 'grana' | 'futuro' | 'fofoca' | 'internet' | 'play' | 'render';
export const SECTIONS: Record<SectionId, { title: string; cats: string[] }> = {
  dormia: { title: 'Enquanto você dormia', cats: [] },
  brasil: { title: 'Enquanto isso, no Brasil', cats: ['politica', 'brasil', 'saude', 'carreira', 'esportes'] },
  mundo: { title: 'O mundo não para', cats: ['mundo'] },
  grana: { title: 'De olho na grana', cats: ['economia', 'investimentos', 'negocios'] },
  futuro: { title: 'Direto do futuro', cats: ['tecnologia-ia', 'ciencia-espaco', 'meio-ambiente'] },
  fofoca: { title: 'A fofoca é a seguinte', cats: ['celebridades', 'reality-shows', 'influenciadores'] },
  internet: { title: 'A internet surtou', cats: ['memes', 'trends', 'polemicas', 'girias', 'produtos-virais', 'trending-topics'] },
  play: { title: 'Bora de play', cats: ['cinema-series', 'musica'] },
  render: { title: 'Pra render assunto', cats: [] },
};
const GOSSIP = new Set(['celebridades', 'reality-shows', 'influenciadores', 'polemicas', 'memes', 'trends']);
const SERIOUS = new Set(['politica', 'brasil', 'mundo', 'economia', 'investimentos', 'negocios', 'saude', 'tecnologia-ia', 'ciencia-espaco', 'meio-ambiente']);

function words(s?: string) { return s ? s.split(/\s+/).filter(Boolean).length : 0; }

function score(i: NewsItem, trendTerms: string[], now: number) {
  const t = ` ${normalize(i.title)} `;
  const hours = (now - Date.parse(i.publishedAt)) / 3600_000;
  let s = (i.alsoIn?.length ?? 0) * 3 + ((i.eventSize ?? 1) - 1) * 2;
  if (trendTerms.some((x) => t.includes(` ${x} `))) s += 4;
  if (i.image) s += 1;
  if (i.summary && !i.partial) s += 1;
  if (i.kind === 'rumor') s -= 2;
  return s / (1 + hours / 10);
}

function buildItem(i: NewsItem, section: SectionId, all: NewsItem[], trendTerms: string[]): EditionItem {
  const cat = i.primary ?? i.categories[0];
  const concept = conceptsIn(`${i.title} ${i.summary ?? ''}`, normalize, cat)[0];
  const related = i.eventId ? all.filter((x) => x.eventId === i.eventId && x.id !== i.id).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)) : [];
  const outlets = new Set([i.source, ...(i.alsoIn ?? []).map((a) => a.source), ...related.map((r) => r.source)]);
  const inTrends = trendTerms.find((x) => ` ${normalize(i.title)} `.includes(` ${x} `));
  const base: EditionItem = {
    id: i.id, section, sectionTitle: SECTIONS[section].title, title: i.title, url: i.url, source: i.source, via: i.via,
    publishedAt: i.publishedAt, image: i.image, category: cat, kind: i.kind ?? 'reportagem',
    outlets: outlets.size,
    related: related.slice(0, 3).map((r) => ({ title: r.title, url: r.url, source: r.source })),
    oQueAconteceu: i.summary || undefined,
    partial: i.partial,
    readMinutes: 0,
  };
  if (!i.summary) base.limitation = `${i.source} não publicou uma descrição desta matéria. Leia o texto completo na fonte.`;

  if (GOSSIP.has(cat)) {
    const first = [i, ...related].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt))[0];
    const people = (i.entities ?? []).filter((e) => e.type === 'pessoa' || e.type === 'nome').map((e) => e.label);
    const why: string[] = [];
    if (outlets.size > 1) why.push(`Noticiado por ${outlets.size} veículos`);
    if (inTrends) why.push(`"${inTrends}" está entre as buscas em alta no Google`);
    if (i.categories.includes('trending-topics')) why.push('aparece nos assuntos mais comentados que monitoramos');
    base.fofoca = {
      qual: i.summary || undefined,
      comoComecou: `A primeira matéria que encontramos foi publicada por ${first.source}, às ${hhmm(first.publishedAt)} de ${ddmm(first.publishedAt)}.`,
      quem: people.length ? people.slice(0, 4) : undefined,
      porQueViralizou: why.length ? why.join('; ') + '.' : undefined,
      confirmado: i.kind === 'rumor'
        ? 'Ainda NÃO confirmado: a matéria usa termos como "teria", "suposto" ou "segundo fontes".'
        : outlets.size > 1
          ? `Publicado por ${outlets.size} veículos diferentes. Os detalhes estão nas matérias originais.`
          : `Publicado por ${i.source}. Não encontramos outros veículos confirmando até agora.`,
    };
  } else if (concept) {
    base.concept = concept.id;
    base.contexto = concept.oQueE;
    base.porQueImporta = concept.porQueImporta;
    base.eEuComIsso = concept.eEuComIsso;
    base.praRenderAssunto = concept.curiosidade;
  } else if (!base.limitation && !related.length) {
    base.limitation = 'Não temos contexto revisado sobre este assunto. Por isso mostramos só a descrição publicada pela fonte.';
  }
  const text = [base.title, base.oQueAconteceu, base.contexto, base.porQueImporta, base.eEuComIsso, base.praRenderAssunto,
    base.fofoca?.comoComecou, base.fofoca?.porQueViralizou, base.fofoca?.confirmado].map(words).reduce((a, b) => a + b, 0);
  base.readMinutes = Math.max(0.4, Math.round((text / 200) * 10) / 10); // ~200 palavras/min
  return base;
}

function quiz(items: EditionItem[], concepts: Concept[], market: Market | undefined, trends: Trends | undefined): EditionQuiz[] {
  const out: EditionQuiz[] = [];
  for (const c of concepts.slice(0, 3)) out.push({ ...c.quiz, fonte: `Repertório tô sabendo · ${c.termo}` });
  const g = market?.ok ? market.gainers.slice(0, 3) : [];
  if (g.length === 3 && market?.refDate) {
    const order = [g[1], g[0], g[2]];
    out.push({
      pergunta: `Entre as ações com volume relevante, qual teve a MAIOR alta no pregão de ${market.refDate.split('-').reverse().join('/')}?`,
      opcoes: order.map((q) => `${q.t} (${q.n})`) as [string, string, string], resposta: 1,
      explicacao: `${g[0].t} subiu ${g[0].ch?.toFixed(2).replace('.', ',')}%, segundo o arquivo oficial de cotações da B3.`, fonte: 'B3 · COTAHIST',
    });
  }
  const m = (trends?.music?.ok ? trends.music.items.slice(0, 3) : []).map((x) => ({ ...x, name: x.name.replace(/\s*\((feat|ao vivo)[^)]*\)/gi, '').trim(), artist: x.artist.split(/,|&| e (?=[A-Z])/)[0].trim() }));
  if (m.length === 3) {
    out.push({
      pergunta: 'Qual música está em 1º lugar no Apple Music Brasil agora?',
      opcoes: [`${m[2].name} — ${m[2].artist}`, `${m[1].name} — ${m[1].artist}`, `${m[0].name} — ${m[0].artist}`], resposta: 2,
      explicacao: `"${m[0].name}", de ${m[0].artist}, lidera a parada oficial do Apple Music no Brasil.`, fonte: 'Apple Music · Top músicas Brasil',
    });
  }
  void items;
  return out.slice(0, 5);
}

/** monta uma edição nova a partir das notícias atuais */
export function buildEdition(kind: 'manha' | 'noite', all: NewsItem[], trends: Trends | undefined, market: Market | undefined, previousIds: Set<string>, date = brNow().date): Edition {
  const now = Date.now();
  const windowH = kind === 'manha' ? 20 : 14;
  const trendTerms = (trends?.googleTrends.items ?? []).map((t) => normalize(t.title)).filter((t) => t.length >= 4);
  const pool = all
    .filter((i) => now - Date.parse(i.publishedAt) < windowH * 3600_000)
    .filter((i) => !['opiniao', 'servico'].includes(i.kind ?? '') && !previousIds.has(i.id) && i.title.length > 25)
    .map((i) => ({ i, s: score(i, trendTerms, now) }))
    .sort((a, b) => b.s - a.s);
  const usedEvents = new Set<string>();
  const used = new Set<string>();
  const take = (pred: (i: NewsItem) => boolean, n: number) => {
    const res: NewsItem[] = [];
    for (const { i } of pool) {
      if (res.length >= n) break;
      if (used.has(i.id) || (i.eventId && usedEvents.has(i.eventId)) || !pred(i)) continue;
      res.push(i); used.add(i.id); if (i.eventId) usedEvents.add(i.eventId);
    }
    return res;
  };
  const inCats = (cats: string[]) => (i: NewsItem) => cats.includes(i.primary ?? i.categories[0]);
  const plan: [SectionId, number][] = kind === 'manha'
    ? [['dormia', 2], ['brasil', 2], ['mundo', 1], ['grana', 2], ['futuro', 1], ['fofoca', 1], ['internet', 1], ['play', 1]]
    : [['brasil', 1], ['mundo', 1], ['grana', 1], ['futuro', 1], ['fofoca', 1], ['play', 1]];
  const picked: [SectionId, NewsItem][] = [];
  for (const [sec, n] of plan) {
    let pred: (i: NewsItem) => boolean;
    if (sec === 'dormia') {
      // publicado entre 21h e 6h (Brasília), assunto essencial
      pred = (i) => { const h = Number(new Date(i.publishedAt).toLocaleString('en-US', { timeZone: TZ, hour: '2-digit', hour12: false })) % 24; return (h >= 21 || h < 6) && SERIOUS.has(i.primary ?? i.categories[0]); };
    } else pred = inCats(SECTIONS[sec].cats);
    for (const i of take(pred, n)) picked.push([sec, i]);
  }
  let items = picked.map(([sec, i]) => buildItem(i, sec, all, trendTerms));
  // limite de 10 minutos (manhã) / 5 (noite), contando o bloco "pra render assunto"
  const limit = kind === 'manha' ? 9 : 4.5;
  while (items.reduce((s, x) => s + x.readMinutes, 0) > limit && items.length > (kind === 'manha' ? 8 : 4)) {
    // tira o item menos coberto das seções com mais de um
    const counts = new Map<string, number>(); items.forEach((x) => counts.set(x.section, (counts.get(x.section) ?? 0) + 1));
    const idx = items.map((x, k) => [x, k] as const).filter(([x]) => (counts.get(x.section) ?? 0) > 1).sort((a, b) => a[0].outlets - b[0].outlets)[0]?.[1] ?? items.length - 1;
    items.splice(idx, 1);
  }
  // conceito do dia: o mais ligado às notícias de hoje; se nenhum, gira pela biblioteca
  const linked = items.map((x) => x.concept).filter(Boolean) as string[];
  const dayIndex = Math.floor(Date.parse(date) / 86400_000);
  const free = REPERTORIO.filter((c) => !linked.includes(c.id));
  const concept = free[(dayIndex * 2 + (kind === 'noite' ? 1 : 0)) % free.length];
  const conceptsForQuiz = [...linked.map((id) => REPERTORIO.find((c) => c.id === id)!), concept].filter((c, k, arr) => c && arr.indexOf(c) === k);
  const total = Math.round((items.reduce((s, x) => s + x.readMinutes, 0) + 0.7) * 10) / 10;
  return {
    id: `${date}-${kind}`, kind, date,
    title: kind === 'manha' ? 'Sua Dose Diária' : 'Giro da noite',
    generatedAt: new Date().toISOString(),
    totalMinutes: total,
    items,
    render: { conceptId: concept.id, termo: concept.termo, oQueE: concept.oQueE, porQueImporta: concept.porQueImporta, curiosidade: concept.curiosidade },
    quiz: quiz(items, conceptsForQuiz, market, trends),
    note: items.length < (kind === 'manha' ? 8 : 4) ? 'Poucas notícias relevantes no período. A edição saiu menor que o normal.' : undefined,
  };
}
