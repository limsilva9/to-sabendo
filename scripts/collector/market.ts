/**
 * Painel B3 com o arquivo OFICIAL e gratuito de cotações da B3 (COTAHIST diário).
 * Os dados são de fechamento do pregão, publicados pela B3 no fim do dia.
 * O arquivo é baixado uma vez por pregão, já que ele não muda depois de publicado.
 * Layout: https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/mercado-a-vista/series-historicas/
 */
import { unzipSync } from 'fflate';
import type { Market, Quote } from '../../src/shared/types';
import { USER_AGENT } from './http';

const URL_FOR = (d: string) => `https://bvmf.bmfbovespa.com.br/InstDados/SerHist/COTAHIST_D${d}.ZIP`;

export const WATCH_STOCKS = ['PETR4', 'VALE3', 'ITUB4', 'BBDC4', 'BBAS3', 'B3SA3', 'ABEV3', 'WEGE3', 'ITSA4', 'BPAC11', 'ELET3', 'PRIO3', 'SUZB3', 'RENT3', 'MGLU3', 'EMBJ3', 'RADL3', 'VIVT3', 'SBSP3', 'GGBR4'];
export const WATCH_FIIS = ['MXRF11', 'HGLG11', 'KNRI11', 'XPML11', 'VISC11', 'BTLG11', 'KNCR11', 'CPTS11', 'IRDM11', 'XPLG11', 'HGRU11', 'TGAR11', 'RECR11', 'VGHF11', 'HFOF11', 'KNIP11'];
export const WATCH_ETFS = ['BOVA11', 'IVVB11', 'SMAL11', 'HASH11', 'DIVO11', 'GOLD11'];

interface Row { ticker: string; name: string; kind: 'acao' | 'fii' | 'etf'; open: number; high: number; low: number; close: number; trades: number; volume: number }

const num = (s: string) => Number(s) / 100;

function ymd(d: Date) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  return p.replace(/-/g, ''); // AAAAMMDD
}
const toFileDate = (y: string) => y.slice(6, 8) + y.slice(4, 6) + y.slice(0, 4); // DDMMAAAA

async function download(fileDate: string): Promise<Map<string, Row> | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 30000);
  try {
    const r = await fetch(URL_FOR(fileDate), { headers: { 'user-agent': USER_AGENT }, signal: ctrl.signal });
    if (!r.ok) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf[0] !== 0x50 || buf[1] !== 0x4b) return null; // não é ZIP (página de erro)
    const files = unzipSync(buf);
    const txt = new TextDecoder('latin1').decode(Object.values(files)[0]);
    const rows = new Map<string, Row>();
    for (const l of txt.split(/\r?\n/)) {
      if (!l.startsWith('01') || l.slice(24, 27) !== '010') continue; // só mercado à vista
      const bdi = l.slice(10, 12);
      const kind = bdi === '02' ? 'acao' : bdi === '12' ? 'fii' : bdi === '14' ? 'etf' : null;
      if (!kind) continue;
      const ticker = l.slice(12, 24).trim();
      rows.set(ticker, {
        ticker, kind,
        name: l.slice(27, 39).trim().replace(/^FII\s+/, ''),
        open: num(l.slice(56, 69)), high: num(l.slice(69, 82)), low: num(l.slice(82, 95)), close: num(l.slice(108, 121)),
        trades: Number(l.slice(147, 152)), volume: num(l.slice(170, 188)),
      });
    }
    return rows.size ? rows : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Procura o pregão mais recente publicado (até 10 dias para trás) e o anterior, para calcular a variação. */
export async function collectMarket(previous?: Market): Promise<Market> {
  const base: Market = { generatedAt: new Date().toISOString(), ok: false, source: 'B3 — arquivo oficial de cotações históricas (COTAHIST)', sourceUrl: 'https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/mercado-a-vista/cotacoes-historicas/', stocks: [], fiis: [], etfs: [], all: [], gainers: [], losers: [], mostTraded: [], fiisMostTraded: [] };
  const days: string[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(Date.now() - i * 86400000);
    const wd = new Date(d.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })).getDay();
    if (wd !== 0 && wd !== 6) days.push(ymd(d));
  }
  let latest: { date: string; rows: Map<string, Row> } | null = null;
  let prev: { date: string; rows: Map<string, Row> } | null = null;
  for (const d of days) {
    // pregão já processado: reaproveita o painel anterior sem baixar nada
    if (!latest && previous?.ok && previous.refDate === `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`) {
      return { ...previous, generatedAt: new Date().toISOString() };
    }
    const rows = await download(toFileDate(d));
    if (!rows) continue;
    if (!latest) latest = { date: d, rows };
    else { prev = { date: d, rows }; break; }
  }
  if (!latest) return { ...base, message: 'Não foi possível baixar o arquivo de cotações da B3 nesta atualização.' };

  const iso = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
  const quotes: Quote[] = [...latest.rows.values()].map((r) => {
    const p = prev?.rows.get(r.ticker);
    return {
      t: r.ticker, n: r.name, k: r.kind, c: r.close, o: r.open, h: r.high, l: r.low, v: Math.round(r.volume), tr: r.trades,
      ch: p && p.close > 0 ? Math.round(((r.close / p.close - 1) * 100) * 100) / 100 : undefined,
    };
  });
  const by = new Map(quotes.map((q) => [q.t, q]));
  const pick = (list: string[]) => list.map((t) => by.get(t)).filter((q): q is Quote => !!q);
  const stocks = quotes.filter((q) => q.k === 'acao');
  const liquid = stocks.filter((q) => q.v >= 20_000_000 && q.ch !== undefined);
  const up = stocks.filter((q) => (q.ch ?? 0) > 0).length;
  const down = stocks.filter((q) => (q.ch ?? 0) < 0).length;
  return {
    ...base,
    ok: true,
    refDate: iso(latest.date),
    prevDate: prev ? iso(prev.date) : undefined,
    summary: {
      stocksVolume: Math.round(stocks.reduce((s, q) => s + q.v, 0)),
      fiisVolume: Math.round(quotes.filter((q) => q.k === 'fii').reduce((s, q) => s + q.v, 0)),
      up, down, unchanged: stocks.length - up - down,
    },
    stocks: pick(WATCH_STOCKS),
    fiis: pick(WATCH_FIIS),
    etfs: pick(WATCH_ETFS),
    gainers: [...liquid].sort((a, b) => b.ch! - a.ch!).slice(0, 10),
    losers: [...liquid].sort((a, b) => a.ch! - b.ch!).slice(0, 10),
    mostTraded: [...stocks].sort((a, b) => b.v - a.v).slice(0, 10),
    fiisMostTraded: quotes.filter((q) => q.k === 'fii').sort((a, b) => b.v - a.v).slice(0, 10),
    all: quotes.filter((q) => q.v > 0).sort((a, b) => a.t.localeCompare(b.t)),
  };
}
