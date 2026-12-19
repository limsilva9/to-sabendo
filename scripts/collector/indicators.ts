import type { Indicator } from '../../src/shared/types';
import { fetchJson } from './http';

type Integration = { ok: boolean; message: string; updatedAt?: string };

/** Séries do Sistema Gerenciador de Séries Temporais (SGS) do Banco Central — API pública e gratuita. */
const SGS = [
  { id: 'selic', code: 432, label: 'Meta Selic', unit: '% a.a.' },
  { id: 'cdi', code: 4389, label: 'CDI', unit: '% a.a.' },
  { id: 'ipca12m', code: 13522, label: 'IPCA 12 meses', unit: '%' },
];

function brToIso(d: string) {
  const [dd, mm, yyyy] = d.split('/');
  return `${yyyy}-${mm}-${dd}`;
}

export async function collectIndicators(): Promise<{ indicators: Indicator[]; integrations: Record<string, Integration> }> {
  const indicators: Indicator[] = [];
  const integrations: Record<string, Integration> = {};
  const now = new Date().toISOString();

  // Câmbio e cripto — AwesomeAPI (gratuita, sem chave)
  try {
    type Q = { bid: string; pctChange: string; create_date: string; name: string };
    const data = await fetchJson<Record<string, Q>>('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-BRL');
    const map: [string, string, string][] = [
      ['USDBRL', 'dolar', 'Dólar'],
      ['EURBRL', 'euro', 'Euro'],
      ['BTCBRL', 'bitcoin', 'Bitcoin'],
    ];
    for (const [key, id, label] of map) {
      const q = data[key];
      if (!q) continue;
      indicators.push({
        id, label, value: Number(q.bid), unit: 'R$', change: Number(q.pctChange),
        refDate: q.create_date.replace(' ', 'T') + '-03:00',
        source: 'AwesomeAPI', sourceUrl: 'https://docs.awesomeapi.com.br/api-de-moedas',
      });
    }
    integrations.cambio = { ok: true, message: 'Cotações via AwesomeAPI', updatedAt: now };
  } catch (e) {
    integrations.cambio = { ok: false, message: `Cotações indisponíveis no momento (${(e as Error).message})` };
  }

  // Banco Central
  let bcbOk = 0;
  for (const s of SGS) {
    try {
      const rows = await fetchJson<{ data: string; valor: string }[]>(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${s.code}/dados/ultimos/1?formato=json`);
      const r = rows.at(-1);
      if (!r) throw new Error('série vazia');
      indicators.push({
        id: s.id, label: s.label, value: Number(r.valor), unit: s.unit,
        // a meta Selic é publicada com validade futura (até a próxima reunião do Copom): usamos hoje como referência
        refDate: brToIso(r.data) > new Date().toISOString().slice(0, 10) ? new Date().toISOString().slice(0, 10) : brToIso(r.data),
        source: 'Banco Central do Brasil (SGS)', sourceUrl: `https://www3.bcb.gov.br/sgspub/consultarvalores/telaCvsSelecionarSeries.paint?codigoSerie=${s.code}`,
      });
      bcbOk++;
    } catch {
      /* registrado abaixo */
    }
  }
  integrations.bcb = bcbOk === SGS.length
    ? { ok: true, message: 'Indicadores via API pública do Banco Central', updatedAt: now }
    : { ok: bcbOk > 0, message: `Banco Central: ${bcbOk}/${SGS.length} séries obtidas nesta atualização` };

  integrations.ibovespa = { ok: false, message: 'O índice Ibovespa em si não tem fonte oficial gratuita e sem chave. O painel mostra o BOVA11, ETF que acompanha o índice, com dados oficiais da B3.' };
  return { indicators, integrations };
}
